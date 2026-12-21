-- Rhythm 001: private per-user Kanban data, workflow history, and atomic WIP checks.
-- Run in your *own* Supabase project's SQL Editor. Never run against another project.
create extension if not exists pgcrypto;

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 70),
  color text not null default '#B09B79',
  created_at timestamptz not null default now(),
  unique (id, user_id)
);

create table if not exists public.preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  wip_limit smallint not null default 3 check (wip_limit between 1 and 10),
  theme text not null default 'system' check (theme in ('system','light','dark')),
  updated_at timestamptz not null default now()
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  title text not null check (char_length(btrim(title)) between 1 and 200),
  description text not null default '',
  stage text not null default 'backlog' check (stage in ('backlog','ready','in_progress','done')),
  priority text not null default 'medium' check (priority in ('high','medium','low')),
  due_date date,
  blocked boolean not null default false,
  block_reason text,
  position bigint not null default 0,
  completed_at timestamptz,
  wip_override boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (not blocked or stage = 'in_progress')
);
create index if not exists tasks_user_stage_idx on public.tasks (user_id, stage);
create index if not exists tasks_user_project_idx on public.tasks (user_id, project_id);

create table if not exists public.task_events (
  id bigint generated always as identity primary key,
  task_id uuid not null references public.tasks(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  event_type text not null check (event_type in ('created','stage_changed','blocked','unblocked','wip_overridden')),
  old_stage text, new_stage text,
  created_at timestamptz not null default now()
);
create index if not exists task_events_user_time_idx on public.task_events (user_id, created_at desc);

-- Per-user database isolation is essential even when application source is public.
alter table public.projects enable row level security;
alter table public.preferences enable row level security;
alter table public.tasks enable row level security;
alter table public.task_events enable row level security;

create policy "projects_owner_select" on public.projects for select to authenticated using (auth.uid() = user_id);
create policy "projects_owner_insert" on public.projects for insert to authenticated with check (auth.uid() = user_id);
create policy "projects_owner_update" on public.projects for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "projects_owner_delete" on public.projects for delete to authenticated using (auth.uid() = user_id);

create policy "preferences_owner_select" on public.preferences for select to authenticated using (auth.uid() = user_id);
create policy "preferences_owner_insert" on public.preferences for insert to authenticated with check (auth.uid() = user_id);
create policy "preferences_owner_update" on public.preferences for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "tasks_owner_select" on public.tasks for select to authenticated using (auth.uid() = user_id);
create policy "tasks_owner_insert" on public.tasks for insert to authenticated with check (auth.uid() = user_id);
create policy "tasks_owner_update" on public.tasks for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "tasks_owner_delete" on public.tasks for delete to authenticated using (auth.uid() = user_id);

create policy "events_owner_select" on public.task_events for select to authenticated using (auth.uid() = user_id);
-- task_events is written only by the SECURITY DEFINER trigger, not directly by clients.

create or replace function public.initialize_rhythm_user() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  insert into public.preferences (user_id) values (new.id) on conflict do nothing;
  return new;
end;
$$;
drop trigger if exists on_rhythm_user_created on auth.users;
create trigger on_rhythm_user_created after insert on auth.users
for each row execute procedure public.initialize_rhythm_user();

create or replace function public.rightrhythm_task_validation() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare limit_value smallint; active_count integer;
begin
  -- Ensure referenced project belongs to same user; RLS alone isn't enough for owner invariants.
  if new.project_id is not null and not exists (
    select 1 from public.projects where id = new.project_id and user_id = new.user_id
  ) then raise exception 'Project does not belong to task owner'; end if;

  -- Serialize all attempts to start work for one user to avoid simultaneous WIP race conditions.
  if new.stage = 'in_progress' and (tg_op = 'INSERT' or old.stage is distinct from 'in_progress') then
    perform pg_advisory_xact_lock(hashtextextended(new.user_id::text, 734981));
    select wip_limit into limit_value from public.preferences where user_id = new.user_id;
    limit_value := coalesce(limit_value, 3);
    select count(*) into active_count from public.tasks where user_id = new.user_id and stage = 'in_progress' and id <> new.id;
    if active_count >= limit_value and not new.wip_override then
      raise exception 'WIP_LIMIT_REACHED';
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;
drop trigger if exists validate_rhythm_task on public.tasks;
create trigger validate_rhythm_task before insert or update on public.tasks
for each row execute function public.rightrhythm_task_validation();

create or replace function public.rightrhythm_task_events() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if tg_op = 'INSERT' then
    insert into public.task_events(task_id,user_id,event_type,new_stage) values(new.id,new.user_id,'created',new.stage);
  else
    if old.stage is distinct from new.stage then
      insert into public.task_events(task_id,user_id,event_type,old_stage,new_stage) values(new.id,new.user_id,'stage_changed',old.stage,new.stage);
    end if;
    if old.blocked is distinct from new.blocked then
      insert into public.task_events(task_id,user_id,event_type) values(new.id,new.user_id,case when new.blocked then 'blocked' else 'unblocked' end);
    end if;
  end if;
  if new.wip_override and new.stage = 'in_progress' and (tg_op = 'INSERT' or old.stage is distinct from 'in_progress') then
    insert into public.task_events(task_id,user_id,event_type,new_stage) values(new.id,new.user_id,'wip_overridden',new.stage);
  end if;
  return new;
end;
$$;
drop trigger if exists record_rhythm_task_event on public.tasks;
create trigger record_rhythm_task_event after insert or update on public.tasks
for each row execute function public.rightrhythm_task_events();

-- We do not grant public/anonymous access to workspace tables.
revoke all on public.projects, public.preferences, public.tasks, public.task_events from anon;
