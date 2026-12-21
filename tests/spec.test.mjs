import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const kanban=readFileSync(new URL('../src/lib/kanban.ts',import.meta.url),'utf8');
const schema=readFileSync(new URL('../supabase/migrations/001_initial.sql',import.meta.url),'utf8');
test('default WIP capacity is three',()=>assert.match(kanban,/DEFAULT_WIP_LIMIT = 3/));
test('RLS is enabled on workspace tables',()=>{for(const t of ['projects','tasks','preferences','task_events'])assert.match(schema,new RegExp(`alter table public\\.${t} enable row level security`,'i'))});
test('Google users own private data',()=>assert.match(schema,/auth\.uid\(\) = user_id/i));
