import { useCallback, useEffect, useMemo, useState } from "react";
import { seedWorkspace } from "../data/seedData";
import type { GeneratedWorkflow } from "../types/ai";
import type {
  Project,
  TaskItem,
  TaskStatus,
  Workflow,
  WorkflowType,
  Workspace,
} from "../types/workflow";
import {
  createId,
  downloadWorkspaceJson,
  loadWorkspace,
  readWorkspaceFile,
  saveWorkspace,
} from "../utils/storage";

export interface ProjectDraft {
  name: string;
  description: string;
  techStack: string[];
  globalRules: string[];
  repoContext: string;
}

export interface WorkflowDraft {
  title: string;
  type: WorkflowType;
  objective: string;
  nonGoals: string[];
  edgeCases: string[];
}

export interface StageDraft {
  name: string;
  agentRole: string;
}

export interface TaskDraft {
  title: string;
  description: string;
  targetFiles: string[];
  acceptanceCriteria: string[];
  status: TaskStatus;
  handoffNotes: string;
}

export interface WorkspaceController {
  workspace: Workspace | null;
  loadError: string | null;
  notice: string | null;
  clearNotice: () => void;
  activeWorkflowId: string | null;
  activeWorkflow: Workflow | null;
  activeTaskId: string | null;
  activeTask: TaskItem | null;
  selectWorkflow: (workflowId: string) => void;
  selectTask: (taskId: string | null) => void;
  saveProject: (draft: ProjectDraft) => void;
  createWorkflow: (draft: WorkflowDraft) => void;
  createWorkflowFromPayload: (payload: GeneratedWorkflow) => void;
  saveWorkflow: (workflowId: string, draft: WorkflowDraft) => void;
  deleteWorkflow: (workflowId: string) => void;
  createStage: (workflowId: string, draft: StageDraft) => void;
  saveStage: (workflowId: string, stageId: string, draft: StageDraft) => void;
  deleteStage: (workflowId: string, stageId: string) => void;
  moveStage: (workflowId: string, stageId: string, direction: -1 | 1) => void;
  createTask: (stageId: string, draft: TaskDraft) => void;
  saveTask: (taskId: string, draft: TaskDraft) => void;
  deleteTask: (taskId: string) => void;
  setTaskStatus: (taskId: string, status: TaskStatus) => void;
  exportJson: () => void;
  importJson: (file: File) => Promise<void>;
  resetToSeed: () => void;
  reload: () => void;
}

function cloneSeed(): Workspace {
  return structuredClone(seedWorkspace);
}

export function useWorkspace(): WorkspaceController {
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [activeWorkflowId, setActiveWorkflowId] = useState<string | null>(null);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);

  const reload = useCallback(() => {
    setLoadError(null);
    setNotice(null);
    try {
      const loaded = loadWorkspace();
      setWorkspace(loaded);
      setActiveWorkflowId(loaded.workflows[0]?.id ?? null);
      setActiveTaskId(null);
    } catch (error) {
      setWorkspace(null);
      setLoadError(error instanceof Error ? error.message : "Gagal memuat data.");
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const mutate = useCallback(
    (recipe: (current: Workspace) => Workspace) => {
      if (!workspace) {
        return;
      }
      const next = recipe(workspace);
      setWorkspace(next);
      try {
        saveWorkspace(next);
      } catch (error) {
        setNotice(error instanceof Error ? error.message : "Gagal menyimpan data.");
      }
    },
    [workspace],
  );

  const activeWorkflow = useMemo(() => {
    if (!workspace) {
      return null;
    }
    return workspace.workflows.find((workflow) => workflow.id === activeWorkflowId) ?? null;
  }, [workspace, activeWorkflowId]);

  const activeTask = useMemo(() => {
    if (!activeWorkflow) {
      return null;
    }
    for (const stage of activeWorkflow.stages) {
      const match = stage.tasks.find((task) => task.id === activeTaskId);
      if (match) {
        return match;
      }
    }
    return null;
  }, [activeWorkflow, activeTaskId]);

  const selectWorkflow = useCallback((workflowId: string) => {
    setActiveWorkflowId(workflowId);
    setActiveTaskId(null);
  }, []);

  const selectTask = useCallback((taskId: string | null) => {
    setActiveTaskId(taskId);
  }, []);

  const saveProject = useCallback(
    (draft: ProjectDraft) => {
      mutate((current) => ({
        ...current,
        project: {
          ...current.project,
          ...draft,
          updatedAt: new Date().toISOString(),
        } satisfies Project,
      }));
    },
    [mutate],
  );

  const createWorkflow = useCallback(
    (draft: WorkflowDraft) => {
      const workflowId = createId();
      mutate((current) => ({
        ...current,
        workflows: [
          ...current.workflows,
          {
            id: workflowId,
            projectId: current.project.id,
            ...draft,
            stages: [],
          },
        ],
      }));
      setActiveWorkflowId(workflowId);
      setActiveTaskId(null);
    },
    [mutate],
  );

  const createWorkflowFromPayload = useCallback(
    (payload: GeneratedWorkflow) => {
      const workflowId = createId();
      mutate((current) => {
        const stages = payload.stages.map((stage, stageIndex) => {
          const stageId = createId();
          return {
            id: stageId,
            workflowId,
            order: stageIndex + 1,
            name: stage.name,
            agentRole: stage.agentRole,
            tasks: stage.tasks.map((task) => ({
              id: createId(),
              stageId,
              title: task.title,
              description: task.description,
              targetFiles: task.targetFiles,
              acceptanceCriteria: task.acceptanceCriteria,
              status: "todo" as TaskStatus,
              handoffNotes: "",
            })),
          };
        });
        return {
          ...current,
          workflows: [
            ...current.workflows,
            {
              id: workflowId,
              projectId: current.project.id,
              title: payload.title,
              type: payload.type,
              objective: payload.objective,
              nonGoals: payload.nonGoals,
              edgeCases: payload.edgeCases,
              stages,
            },
          ],
        };
      });
      setActiveWorkflowId(workflowId);
      setActiveTaskId(null);
    },
    [mutate],
  );

  const saveWorkflow = useCallback(
    (workflowId: string, draft: WorkflowDraft) => {
      mutate((current) => ({
        ...current,
        workflows: current.workflows.map((workflow) =>
          workflow.id === workflowId ? { ...workflow, ...draft } : workflow,
        ),
      }));
    },
    [mutate],
  );

  const deleteWorkflow = useCallback(
    (workflowId: string) => {
      mutate((current) => ({
        ...current,
        workflows: current.workflows.filter((workflow) => workflow.id !== workflowId),
      }));
      setActiveTaskId(null);
      setActiveWorkflowId((current) => {
        if (current !== workflowId) {
          return current;
        }
        return workspace
          ? (workspace.workflows.find((workflow) => workflow.id !== workflowId)?.id ?? null)
          : null;
      });
    },
    [mutate, workspace],
  );

  const createStage = useCallback(
    (workflowId: string, draft: StageDraft) => {
      mutate((current) => ({
        ...current,
        workflows: current.workflows.map((workflow) => {
          if (workflow.id !== workflowId) {
            return workflow;
          }
          const maxOrder = workflow.stages.reduce(
            (max, stage) => Math.max(max, stage.order),
            0,
          );
          return {
            ...workflow,
            stages: [
              ...workflow.stages,
              {
                id: createId(),
                workflowId,
                order: maxOrder + 1,
                name: draft.name,
                agentRole: draft.agentRole,
                tasks: [],
              },
            ],
          };
        }),
      }));
    },
    [mutate],
  );

  const saveStage = useCallback(
    (workflowId: string, stageId: string, draft: StageDraft) => {
      mutate((current) => ({
        ...current,
        workflows: current.workflows.map((workflow) =>
          workflow.id === workflowId
            ? {
                ...workflow,
                stages: workflow.stages.map((stage) =>
                  stage.id === stageId ? { ...stage, ...draft } : stage,
                ),
              }
            : workflow,
        ),
      }));
    },
    [mutate],
  );

  const deleteStage = useCallback(
    (workflowId: string, stageId: string) => {
      mutate((current) => ({
        ...current,
        workflows: current.workflows.map((workflow) =>
          workflow.id === workflowId
            ? { ...workflow, stages: workflow.stages.filter((stage) => stage.id !== stageId) }
            : workflow,
        ),
      }));
      setActiveTaskId((current) => {
        if (!current) {
          return current;
        }
        const stage = workspace
          ?.workflows.find((workflow) => workflow.id === workflowId)
          ?.stages.find((item) => item.id === stageId);
        return stage?.tasks.some((task) => task.id === current) ? null : current;
      });
    },
    [mutate, workspace],
  );

  const moveStage = useCallback(
    (workflowId: string, stageId: string, direction: -1 | 1) => {
      mutate((current) => ({
        ...current,
        workflows: current.workflows.map((workflow) => {
          if (workflow.id !== workflowId) {
            return workflow;
          }
          const sorted = [...workflow.stages].sort((a, b) => a.order - b.order);
          const index = sorted.findIndex((stage) => stage.id === stageId);
          const target = index + direction;
          if (index < 0 || target < 0 || target >= sorted.length) {
            return workflow;
          }
          const currentOrder = sorted[index].order;
          sorted[index] = { ...sorted[index], order: sorted[target].order };
          sorted[target] = { ...sorted[target], order: currentOrder };
          return { ...workflow, stages: sorted };
        }),
      }));
    },
    [mutate],
  );

  const createTask = useCallback(
    (stageId: string, draft: TaskDraft) => {
      mutate((current) => ({
        ...current,
        workflows: current.workflows.map((workflow) => ({
          ...workflow,
          stages: workflow.stages.map((stage) =>
            stage.id === stageId
              ? {
                  ...stage,
                  tasks: [
                    ...stage.tasks,
                    {
                      id: createId(),
                      stageId,
                      ...draft,
                    },
                  ],
                }
              : stage,
          ),
        })),
      }));
    },
    [mutate],
  );

  const saveTask = useCallback(
    (taskId: string, draft: TaskDraft) => {
      mutate((current) => ({
        ...current,
        workflows: current.workflows.map((workflow) => ({
          ...workflow,
          stages: workflow.stages.map((stage) => ({
            ...stage,
            tasks: stage.tasks.map((task) =>
              task.id === taskId ? { ...task, ...draft } : task,
            ),
          })),
        })),
      }));
    },
    [mutate],
  );

  const deleteTask = useCallback(
    (taskId: string) => {
      mutate((current) => ({
        ...current,
        workflows: current.workflows.map((workflow) => ({
          ...workflow,
          stages: workflow.stages.map((stage) => ({
            ...stage,
            tasks: stage.tasks.filter((task) => task.id !== taskId),
          })),
        })),
      }));
      setActiveTaskId((current) => (current === taskId ? null : current));
    },
    [mutate],
  );

  const setTaskStatus = useCallback(
    (taskId: string, status: TaskStatus) => {
      mutate((current) => ({
        ...current,
        workflows: current.workflows.map((workflow) => ({
          ...workflow,
          stages: workflow.stages.map((stage) => ({
            ...stage,
            tasks: stage.tasks.map((task) =>
              task.id === taskId ? { ...task, status } : task,
            ),
          })),
        })),
      }));
    },
    [mutate],
  );

  const exportJson = useCallback(() => {
    if (!workspace) {
      return;
    }
    try {
      downloadWorkspaceJson(workspace);
      setNotice("Workspace diekspor sebagai file JSON.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Gagal mengekspor data.");
    }
  }, [workspace]);

  const importJson = useCallback(async (file: File) => {
    try {
      const next = await readWorkspaceFile(file);
      setWorkspace(next);
      saveWorkspace(next);
      setActiveWorkflowId(next.workflows[0]?.id ?? null);
      setActiveTaskId(null);
      setNotice("Data berhasil diimpor.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Gagal mengimpor file.");
    }
  }, []);

  const resetToSeed = useCallback(() => {
    const next = cloneSeed();
    setWorkspace(next);
    setLoadError(null);
    try {
      saveWorkspace(next);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Gagal menyimpan data.");
    }
    setActiveWorkflowId(next.workflows[0]?.id ?? null);
    setActiveTaskId(null);
    setNotice("Data dikembalikan ke seed.");
  }, []);

  return {
    workspace,
    loadError,
    notice,
    clearNotice: () => setNotice(null),
    activeWorkflowId,
    activeWorkflow,
    activeTaskId,
    activeTask,
    selectWorkflow,
    selectTask,
    saveProject,
    createWorkflow,
    createWorkflowFromPayload,
    saveWorkflow,
    deleteWorkflow,
    createStage,
    saveStage,
    deleteStage,
    moveStage,
    createTask,
    saveTask,
    deleteTask,
    setTaskStatus,
    exportJson,
    importJson,
    resetToSeed,
    reload,
  };
}
