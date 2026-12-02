import { seedWorkspace } from "../data/seedData";
import type {
  Project,
  TaskItem,
  TaskStatus,
  Workflow,
  WorkflowStage,
  WorkflowType,
  Workspace,
} from "../types/workflow";
import { TASK_STATUSES, WORKFLOW_TYPES } from "../types/workflow";
import { downloadTextFile } from "./text";

export const STORAGE_KEY = "flowspec.workspace.v1";

export function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readStringField(record: Record<string, unknown>, field: string): string {
  const value = record[field];
  if (typeof value !== "string") {
    throw new Error(`Field "${field}" harus berupa teks.`);
  }
  return value;
}

function readStringArray(record: Record<string, unknown>, field: string): string[] {
  const value = record[field];
  if (!Array.isArray(value) || !value.every((entry) => typeof entry === "string")) {
    throw new Error(`Field "${field}" harus berupa daftar teks.`);
  }
  return [...value];
}

function readEnum<T extends string>(
  record: Record<string, unknown>,
  field: string,
  options: readonly T[],
): T {
  const value = record[field];
  const matched = options.find((option) => option === value);
  if (!matched) {
    throw new Error(`Field "${field}" tidak valid.`);
  }
  return matched;
}

function readTask(record: Record<string, unknown>): TaskItem {
  return {
    id: readStringField(record, "id"),
    stageId: readStringField(record, "stageId"),
    title: readStringField(record, "title"),
    description: readStringField(record, "description"),
    targetFiles: readStringArray(record, "targetFiles"),
    acceptanceCriteria: readStringArray(record, "acceptanceCriteria"),
    status: readEnum<TaskStatus>(record, "status", TASK_STATUSES),
    handoffNotes: readStringField(record, "handoffNotes"),
  };
}

function readStage(record: Record<string, unknown>): WorkflowStage {
  const tasksValue = record["tasks"];
  if (!Array.isArray(tasksValue)) {
    throw new Error('Field "tasks" harus berupa daftar task.');
  }
  const order = record["order"];
  if (typeof order !== "number" || !Number.isFinite(order)) {
    throw new Error('Field "order" harus berupa angka.');
  }
  return {
    id: readStringField(record, "id"),
    workflowId: readStringField(record, "workflowId"),
    order,
    name: readStringField(record, "name"),
    agentRole: readStringField(record, "agentRole"),
    tasks: tasksValue.map((task) => {
      if (!isRecord(task)) {
        throw new Error("Setiap task harus berupa objek.");
      }
      return readTask(task);
    }),
  };
}

function readWorkflow(record: Record<string, unknown>): Workflow {
  const stagesValue = record["stages"];
  if (!Array.isArray(stagesValue)) {
    throw new Error('Field "stages" harus berupa daftar tahap.');
  }
  return {
    id: readStringField(record, "id"),
    projectId: readStringField(record, "projectId"),
    title: readStringField(record, "title"),
    type: readEnum<WorkflowType>(record, "type", WORKFLOW_TYPES),
    objective: readStringField(record, "objective"),
    nonGoals: readStringArray(record, "nonGoals"),
    edgeCases: readStringArray(record, "edgeCases"),
    stages: stagesValue.map((stage) => {
      if (!isRecord(stage)) {
        throw new Error("Setiap tahap harus berupa objek.");
      }
      return readStage(stage);
    }),
  };
}

function readProject(record: Record<string, unknown>): Project {
  return {
    id: readStringField(record, "id"),
    name: readStringField(record, "name"),
    description: readStringField(record, "description"),
    techStack: readStringArray(record, "techStack"),
    globalRules: readStringArray(record, "globalRules"),
    repoContext: readStringField(record, "repoContext"),
    updatedAt: readStringField(record, "updatedAt"),
  };
}

export function parseWorkspaceJson(text: string): Workspace {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error("File bukan JSON yang valid.");
  }
  if (!isRecord(raw)) {
    throw new Error("Struktur data workspace tidak dikenali.");
  }
  const projectValue = raw["project"];
  const workflowsValue = raw["workflows"];
  if (!isRecord(projectValue)) {
    throw new Error('Field "project" tidak ditemukan atau bukan objek.');
  }
  if (!Array.isArray(workflowsValue)) {
    throw new Error('Field "workflows" harus berupa daftar workflow.');
  }
  return {
    project: readProject(projectValue),
    workflows: workflowsValue.map((workflow) => {
      if (!isRecord(workflow)) {
        throw new Error("Setiap workflow harus berupa objek.");
      }
      return readWorkflow(workflow);
    }),
  };
}

export function serializeWorkspace(workspace: Workspace): string {
  return JSON.stringify(workspace, null, 2);
}

export function loadWorkspace(): Workspace {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw === null) {
    return structuredClone(seedWorkspace);
  }
  try {
    return parseWorkspaceJson(raw);
  } catch {
    throw new Error("Data tersimpan di browser rusak atau tidak kompatibel.");
  }
}

export function saveWorkspace(workspace: Workspace): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, serializeWorkspace(workspace));
  } catch {
    throw new Error("Gagal menyimpan ke penyimpanan lokal browser.");
  }
}

export function downloadWorkspaceJson(workspace: Workspace): void {
  const slug = workspace.project.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "flowspec";
  downloadTextFile(`flowspec-${slug}.json`, serializeWorkspace(workspace), "application/json");
}

export async function readWorkspaceFile(file: File): Promise<Workspace> {
  const text = await file.text();
  return parseWorkspaceJson(text);
}
