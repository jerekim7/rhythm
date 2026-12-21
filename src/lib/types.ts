export type Stage = "backlog" | "ready" | "in_progress" | "done";
export type Priority = "high" | "medium" | "low";
export type Appearance = "system" | "light" | "dark";
export type Project = { id: string; name: string; color: string; createdAt: string };
export type Task = {
  id: string; title: string; description: string; projectId: string | null;
  stage: Stage; priority: Priority; dueDate: string | null;
  blocked: boolean; blockReason: string; position: number;
  createdAt: string; updatedAt: string; completedAt: string | null;
};
export type Workspace = { projects: Project[]; tasks: Task[]; wipLimit: number; appearance: Appearance };
export const STAGES: { id: Stage; label: string; hint: string }[] = [
  { id: "backlog", label: "Backlog", hint: "Capture what's on your mind" },
  { id: "ready", label: "Ready", hint: "Decided, actionable work" },
  { id: "in_progress", label: "In progress", hint: "Work you're actively doing" },
  { id: "done", label: "Done", hint: "Completed outcomes" }
];
