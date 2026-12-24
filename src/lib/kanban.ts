import type { Task, Workspace, Stage } from "./types";
export const DEFAULT_WIP_LIMIT = 3;
export function activeCount(tasks: Task[]) { return tasks.filter(t => t.stage === "in_progress").length; }
export function requiresWipOverride(tasks: Task[], limit: number, taskId: string, destination: Stage) {
  const task = tasks.find(t => t.id === taskId);
  return !!task && task.stage !== "in_progress" && destination === "in_progress" && activeCount(tasks) >= limit;
}
export function changeTaskStage(tasks: Task[], taskId: string, stage: Stage, override = false, limit = DEFAULT_WIP_LIMIT): Task[] {
  if (requiresWipOverride(tasks, limit, taskId, stage) && !override) throw new Error("WIP_LIMIT_REACHED");
  const at = new Date().toISOString();
  return tasks.map(t => t.id !== taskId || t.stage === stage ? t : {
    ...t, stage, updatedAt: at, blocked: stage === "in_progress" ? t.blocked : false,
    blockReason: stage === "in_progress" ? t.blockReason : "", completedAt: stage === "done" ? at : null,
  });
}
export function validateWipLimit(value: number) { return Number.isInteger(value) && value >= 1 && value <= 10; }
export function filterTasks(tasks: Task[], options: {projectId: string; search: string; priority: string; date: string}, now = new Date()) {
  const local = (d: Date) => [d.getFullYear(), String(d.getMonth()+1).padStart(2,"0"), String(d.getDate()).padStart(2,"0")].join("-");
  const today = local(now); const day = now.getDay();
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((day+6)%7));
  const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate()+6);
  return tasks.filter(t => {
    if (options.projectId !== "all" && t.projectId !== (options.projectId === "unassigned" ? null : options.projectId)) return false;
    if (options.priority !== "all" && t.priority !== options.priority) return false;
    const q = options.search.trim().toLowerCase();
    if (q && !(t.title+" "+t.description).toLowerCase().includes(q)) return false;
    if (options.date === "today" && t.dueDate !== today) return false;
    if (options.date === "week" && (!t.dueDate || t.dueDate < local(monday) || t.dueDate > local(sunday))) return false;
    if (options.date === "overdue" && (!t.dueDate || t.dueDate >= today || t.stage === "done")) return false;
    if (options.date === "undated" && t.dueDate !== null) return false;
    return true;
  });
}
export function makeTask(title: string, projectId: string | null): Task {
  const at = new Date().toISOString();
  return { id: crypto.randomUUID(), title: title.trim(), description: "", projectId,
    stage: "backlog", priority: "medium", dueDate: null, blocked: false, blockReason: "",
    position: Date.now(), createdAt: at, updatedAt: at, completedAt: null };
}
export const EMPTY_WORKSPACE: Workspace = { projects: [], tasks: [], wipLimit: DEFAULT_WIP_LIMIT, appearance: "system" };
