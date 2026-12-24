import type { Stage, Task } from "./types";

export type CompletionPeriod = "today" | "7" | "30" | "all";
export type HistoryPeriod = CompletionPeriod | "week";
export type BoardLayout = "horizontal" | "wrapped";
export type DisplayPreferences = { layout: BoardLayout; completed: CompletionPeriod; guideDismissed: boolean; visited: boolean };
export const DEFAULT_DISPLAY: DisplayPreferences = { layout: "horizontal", completed: "7", guideDismissed: false, visited: false };
export const COMPLETION_OPTIONS = [
  { value: "today", label: "Today" }, { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" }, { value: "all", label: "All completed" },
] as const;

export function localDay(date: Date) {
  return [date.getFullYear(), String(date.getMonth()+1).padStart(2,"0"), String(date.getDate()).padStart(2,"0")].join("-");
}
export function matchesCompletion(task: Task, period: HistoryPeriod, now = new Date()) {
  if (task.stage !== "done" || !task.completedAt) return false;
  const date = new Date(task.completedAt);
  if (!Number.isFinite(date.getTime())) return false;
  if (period === "all") return true;
  const day = localDay(date);
  const start = new Date(now.getFullYear(),now.getMonth(),now.getDate()-(period==="week"?(now.getDay()+6)%7:period==="today"?0:Number(period)-1));
  const end = period==="week" ? new Date(start.getFullYear(),start.getMonth(),start.getDate()+6) : now;
  return day >= localDay(start) && day <= localDay(end);
}
export function boardTasks(tasks: Task[], period: CompletionPeriod, dueToday: boolean, now = new Date()) {
  return tasks.filter(t => dueToday ? t.stage !== "done" && t.dueDate === localDay(now) : t.stage !== "done" || matchesCompletion(t,period,now));
}
export function initialStage(tasks: Task[]): Stage {
  return tasks.some(t=>t.stage==="in_progress")?"in_progress":tasks.some(t=>t.stage==="ready")?"ready":"backlog";
}
export function displayName(metadata: Record<string, unknown> | undefined) {
  const value = metadata?.given_name || metadata?.full_name || metadata?.name;
  if (typeof value !== "string" || value.includes("@")) return "";
  return value.trim().split(/\s+/)[0]?.slice(0,50) ?? "";
}
export function capacityText(active: number, limit: number) {
  const available=limit-active;
  return available>0?`${available} ${available===1?"slot":"slots"} available`:available===0?"At your limit":`${-available} over your limit`;
}
/** Global capacity summary, deliberately independent of project and date filters. */
export function capacitySummary(active: number, limit: number) {
  const work = active === 0 ? "no tasks" : `${active} ${active === 1 ? "task" : "tasks"}`;
  const available = limit - active;
  if (available > 0) return `You have ${work} in progress and ${available} available ${available === 1 ? "slot" : "slots"}.`;
  if (available === 0) return `You have ${work} in progress and are at your limit.`;
  return `You have ${work} in progress, ${-available} over your limit.`;
}
export function parseDisplay(raw: string | null): DisplayPreferences {
  try {
    const v=JSON.parse(raw??"null");
    if (!v || typeof v!=="object") return {...DEFAULT_DISPLAY};
    return {layout:v.layout==="wrapped"?"wrapped":"horizontal",completed:["today","7","30","all"].includes(v.completed)?v.completed:"7",guideDismissed:v.guideDismissed===true,visited:v.visited===true};
  } catch { return {...DEFAULT_DISPLAY}; }
}
