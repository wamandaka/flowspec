import type { TaskStatus, WorkflowType } from "../types/workflow";

export const taskStatusLabels: Record<TaskStatus, string> = {
  todo: "Todo",
  in_progress: "Sedang dikerjakan",
  blocked: "Tertahan",
  done: "Selesai",
};

export const workflowTypeLabels: Record<WorkflowType, string> = {
  feature: "Fitur",
  bugfix: "Perbaikan bug",
  refactor: "Refactor",
};
