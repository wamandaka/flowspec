export type WorkflowType = "feature" | "bugfix" | "refactor";

export type TaskStatus = "todo" | "in_progress" | "blocked" | "done";

export interface Project {
  id: string;
  name: string;
  description: string;
  techStack: string[];
  globalRules: string[];
  repoContext: string;
  updatedAt: string;
}

export interface TaskItem {
  id: string;
  stageId: string;
  title: string;
  description: string;
  targetFiles: string[];
  acceptanceCriteria: string[];
  status: TaskStatus;
  handoffNotes: string;
}

export interface WorkflowStage {
  id: string;
  workflowId: string;
  order: number;
  name: string;
  agentRole: string;
  tasks: TaskItem[];
}

export interface Workflow {
  id: string;
  projectId: string;
  title: string;
  type: WorkflowType;
  objective: string;
  nonGoals: string[];
  edgeCases: string[];
  stages: WorkflowStage[];
}

export interface Workspace {
  project: Project;
  workflows: Workflow[];
}

export const TASK_STATUSES: readonly TaskStatus[] = ["todo", "in_progress", "blocked", "done"];

export const WORKFLOW_TYPES: readonly WorkflowType[] = ["feature", "bugfix", "refactor"];
