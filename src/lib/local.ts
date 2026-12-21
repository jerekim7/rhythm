import type { Workspace } from "./types";
import { EMPTY_WORKSPACE } from "./kanban";
const KEY = "rhythm:demo:v1";
export function loadDemo(): Workspace {
  try { const v = localStorage.getItem(KEY); return v ? { ...EMPTY_WORKSPACE, ...JSON.parse(v) } : EMPTY_WORKSPACE; }
  catch { return EMPTY_WORKSPACE; }
}
export function saveDemo(data: Workspace) { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* quota or restricted storage */ } }
