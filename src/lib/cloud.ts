import { supabase } from "./supabase";
import { EMPTY_WORKSPACE } from "./kanban";
import type { Project, Task, Workspace } from "./types";
const fail = (e: {message:string} | null) => { if (e) throw new Error(e.message); };
export async function loadCloud(): Promise<Workspace> {
  const client = supabase();
  const {data: auth, error: authErr} = await client.auth.getUser(); fail(authErr);
  if (!auth.user) throw new Error("Sign in to continue");
  const [p,t,s] = await Promise.all([
    client.from("projects").select("*").order("created_at"),
    client.from("tasks").select("*").order("position"),
    client.from("preferences").select("wip_limit,theme").eq("user_id",auth.user.id).maybeSingle(),
  ]);
  fail(p.error); fail(t.error); fail(s.error);
  return {
    projects: (p.data ?? []).map((x): Project => ({ id:x.id, name:x.name, color:x.color, createdAt:x.created_at })),
    tasks: (t.data ?? []).map((x): Task => ({ id:x.id, title:x.title, description:x.description ?? "", projectId:x.project_id,
      stage:x.stage, priority:x.priority, dueDate:x.due_date, blocked:x.blocked, blockReason:x.block_reason ?? "",
      position:x.position, createdAt:x.created_at, updatedAt:x.updated_at, completedAt:x.completed_at })),
    wipLimit: s.data?.wip_limit ?? EMPTY_WORKSPACE.wipLimit,
    appearance: s.data?.theme ?? EMPTY_WORKSPACE.appearance,
  };
}
export async function writeProject(project: Project) {
  const client = supabase(); const {data} = await client.auth.getUser(); if(!data.user) throw new Error("Not signed in");
  const {error} = await client.from("projects").upsert({id:project.id,user_id:data.user.id,name:project.name,color:project.color}); fail(error);
}
export async function deleteProject(id: string) { const {error} = await supabase().from("projects").delete().eq("id",id); fail(error); }
export async function writeTask(task: Task, override = false) {
  const client = supabase(); const {data} = await client.auth.getUser(); if(!data.user) throw new Error("Not signed in");
  const {error} = await client.from("tasks").upsert({
    id:task.id,user_id:data.user.id,project_id:task.projectId,title:task.title,description:task.description,
    stage:task.stage,priority:task.priority,due_date:task.dueDate,blocked:task.blocked,
    block_reason:task.blockReason || null,position:task.position,completed_at:task.completedAt,wip_override:override,
  }); fail(error);
}
export async function deleteTask(id: string) { const {error} = await supabase().from("tasks").delete().eq("id",id); fail(error); }
export async function writePreferences(wipLimit: number, theme: Workspace["appearance"]) {
  const client=supabase(); const {data}=await client.auth.getUser(); if(!data.user) throw new Error("Not signed in");
  const {error}=await client.from("preferences").upsert({user_id:data.user.id,wip_limit:wipLimit,theme}); fail(error);
}
