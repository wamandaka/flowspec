import type { TaskItem, Workflow } from "../types/workflow";

export interface WorkflowSummary {
  total: number;
  done: number;
  inProgress: number;
  blocked: number;
  todo: number;
  percent: number;
}

export function summarizeTasks(tasks: TaskItem[]): WorkflowSummary {
  const total = tasks.length;
  const done = tasks.filter((task) => task.status === "done").length;
  const inProgress = tasks.filter((task) => task.status === "in_progress").length;
  const blocked = tasks.filter((task) => task.status === "blocked").length;
  const todo = total - done - inProgress - blocked;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  return { total, done, inProgress, blocked, todo, percent };
}

export function summarizeWorkflow(workflow: Workflow): WorkflowSummary {
  return summarizeTasks(workflow.stages.flatMap((stage) => stage.tasks));
}

export function sortedStages(workflow: Workflow): Workflow["stages"] {
  return [...workflow.stages].sort((a, b) => a.order - b.order);
}
