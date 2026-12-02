import { useMemo, useState } from "react";
import type { GeneratedWorkflow } from "./types/ai";
import type { TaskItem, TaskStatus, Workflow, WorkflowStage } from "./types/workflow";
import type { StageDraft, TaskDraft, WorkflowDraft } from "./hooks/useWorkspace";
import { useWorkspace } from "./hooks/useWorkspace";
import { getAiConfig, isAiConfigured } from "./utils/aiClient";
import { Header } from "./components/Header";
import { WorkflowPanel } from "./components/WorkflowPanel";
import { OutputPanel } from "./components/OutputPanel";
import { ProjectContextModal } from "./components/ProjectContextModal";
import { WorkflowEditModal } from "./components/WorkflowEditModal";
import { StageEditModal } from "./components/StageEditModal";
import { TaskEditModal } from "./components/TaskEditModal";
import { AISettingsModal } from "./components/AISettingsModal";
import { GeneratedWorkflowModal } from "./components/GeneratedWorkflowModal";
import { IconClose, IconRefresh } from "./components/icons";

type DialogState =
  | { kind: "project" }
  | { kind: "ai-settings" }
  | { kind: "ai-preview"; payload: GeneratedWorkflow }
  | { kind: "workflow-create" }
  | { kind: "workflow-edit"; workflow: Workflow }
  | { kind: "stage-create" }
  | { kind: "stage-edit"; stage: WorkflowStage }
  | { kind: "task-create"; stageId: string }
  | { kind: "task-edit"; task: TaskItem }
  | null;

export default function App() {
  const controller = useWorkspace();
  const [dialog, setDialog] = useState<DialogState>(null);
  const aiConfig = useMemo(() => getAiConfig(), []);

  const {
    workspace,
    loadError,
    notice,
    clearNotice,
    activeWorkflow,
    activeWorkflowId,
    activeTask,
    activeTaskId,
  } = controller;

  if (loadError) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-shell px-4">
        <div className="w-full max-w-md rounded-[6px] border border-coral/50 bg-panel p-6">
          <h1 className="text-lg font-semibold text-chalk">Data lokal gagal dimuat</h1>
          <p className="mt-2 text-sm text-mist">{loadError}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={controller.reload}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-line px-4 py-2 text-sm font-medium text-chalk transition-colors hover:bg-raise"
            >
              <IconRefresh className="h-4 w-4" />
              Coba lagi
            </button>
            <button
              type="button"
              onClick={controller.resetToSeed}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] bg-flame px-4 py-2 text-sm font-semibold text-shell transition-colors hover:bg-flame-deep"
            >
              Muat Seed Data
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!workspace) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-shell">
        <p className="text-sm text-mist">Memuat workspace FlowSpec...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col bg-shell lg:h-dvh lg:overflow-hidden">
      <Header
        projectName={workspace.project.name}
        aiConfigured={isAiConfigured(aiConfig)}
        onEditProject={() => setDialog({ kind: "project" })}
        onOpenAiSettings={() => setDialog({ kind: "ai-settings" })}
        onExport={controller.exportJson}
        onImport={(file) => {
          void controller.importJson(file);
        }}
        onReset={controller.resetToSeed}
      />

      {notice ? (
        <div className="flex items-start justify-between gap-3 border-b border-line bg-raise px-4 py-2 text-sm text-chalk sm:px-6">
          <p>{notice}</p>
          <button
            type="button"
            onClick={clearNotice}
            aria-label="Tutup notifikasi"
            className="rounded-[4px] p-2 text-mist transition-colors hover:bg-panel hover:text-chalk"
          >
            <IconClose className="h-4 w-4" />
          </button>
        </div>
      ) : null}

      <main className="flex flex-1 flex-col lg:min-h-0 lg:flex-row">
        <section
          aria-label="Pelacak workflow dan task"
          className="scroll-slim border-b border-line lg:w-[60%] lg:min-h-0 lg:overflow-y-auto lg:border-b-0"
        >
          <WorkflowPanel
            workspace={workspace}
            activeWorkflow={activeWorkflow}
            activeWorkflowId={activeWorkflowId}
            activeTaskId={activeTaskId}
            aiSettings={aiConfig}
            onSelectWorkflow={controller.selectWorkflow}
            onSelectTask={controller.selectTask}
            onCreateWorkflow={() => setDialog({ kind: "workflow-create" })}
            onEditWorkflow={(workflow) => setDialog({ kind: "workflow-edit", workflow })}
            onCreateStage={() => setDialog({ kind: "stage-create" })}
            onEditStage={(stage) => setDialog({ kind: "stage-edit", stage })}
            onDeleteStage={(stage) => {
              if (
                window.confirm(
                  `Hapus tahap "${stage.name}" beserta seluruh task di dalamnya?`,
                )
              ) {
                if (activeWorkflow) {
                  controller.deleteStage(activeWorkflow.id, stage.id);
                }
              }
            }}
            onMoveStage={(stageId, direction) => {
              if (activeWorkflow) {
                controller.moveStage(activeWorkflow.id, stageId, direction);
              }
            }}
            onAddTask={(stageId) => setDialog({ kind: "task-create", stageId })}
            onEditTask={(task) => setDialog({ kind: "task-edit", task })}
            onDeleteTask={(task) => {
              if (window.confirm(`Hapus task "${task.title}"?`)) {
                controller.deleteTask(task.id);
              }
            }}
            onStatusChange={(taskId: string, status: TaskStatus) =>
              controller.setTaskStatus(taskId, status)
            }
            onOpenAiSettings={() => setDialog({ kind: "ai-settings" })}
            onGeneratedWorkflow={(payload) => setDialog({ kind: "ai-preview", payload })}
          />
        </section>

        <aside
          aria-label="Output prompt dan PRD"
          className="scroll-slim lg:w-[40%] lg:min-h-0 lg:overflow-hidden lg:border-l lg:border-line"
        >
          <OutputPanel
            workspace={workspace}
            workflow={activeWorkflow}
            activeTask={activeTask}
            aiSettings={aiConfig}
            onSelectTaskRequest={() => {
              const firstStage = activeWorkflow?.stages[0];
              const firstTask = firstStage?.tasks[0];
              if (firstTask) {
                controller.selectTask(firstTask.id);
              }
            }}
            onOpenAiSettings={() => setDialog({ kind: "ai-settings" })}
          />
        </aside>
      </main>

      {dialog?.kind === "project" ? (
        <ProjectContextModal
          project={workspace.project}
          onSave={controller.saveProject}
          onClose={() => setDialog(null)}
        />
      ) : null}

      {dialog?.kind === "ai-settings" ? (
        <AISettingsModal settings={aiConfig} onClose={() => setDialog(null)} />
      ) : null}

      {dialog?.kind === "ai-preview" ? (
        <GeneratedWorkflowModal
          payload={dialog.payload}
          onApply={() => {
            controller.createWorkflowFromPayload(dialog.payload);
            setDialog(null);
          }}
          onClose={() => setDialog(null)}
        />
      ) : null}

      {dialog?.kind === "workflow-create" ? (
        <WorkflowEditModal
          mode="create"
          workflow={null}
          onSave={(draft: WorkflowDraft) => controller.createWorkflow(draft)}
          onClose={() => setDialog(null)}
        />
      ) : null}

      {dialog?.kind === "workflow-edit" ? (
        <WorkflowEditModal
          mode="edit"
          workflow={dialog.workflow}
          onSave={(draft: WorkflowDraft) => controller.saveWorkflow(dialog.workflow.id, draft)}
          onDelete={() => {
            if (window.confirm(`Hapus workflow "${dialog.workflow.title}"?`)) {
              controller.deleteWorkflow(dialog.workflow.id);
              setDialog(null);
            }
          }}
          onClose={() => setDialog(null)}
        />
      ) : null}

      {dialog?.kind === "stage-create" ? (
        <StageEditModal
          mode="create"
          stage={null}
          onSave={(draft: StageDraft) => {
            if (activeWorkflow) {
              controller.createStage(activeWorkflow.id, draft);
            }
          }}
          onClose={() => setDialog(null)}
        />
      ) : null}

      {dialog?.kind === "stage-edit" ? (
        <StageEditModal
          mode="edit"
          stage={dialog.stage}
          onSave={(draft: StageDraft) => {
            if (activeWorkflow) {
              controller.saveStage(activeWorkflow.id, dialog.stage.id, draft);
            }
          }}
          onDelete={() => {
            if (window.confirm(`Hapus tahap "${dialog.stage.name}" beserta seluruh tasknya?`)) {
              if (activeWorkflow) {
                controller.deleteStage(activeWorkflow.id, dialog.stage.id);
              }
              setDialog(null);
            }
          }}
          onClose={() => setDialog(null)}
        />
      ) : null}

      {dialog?.kind === "task-create" ? (
        <TaskEditModal
          mode="create"
          task={null}
          onSave={(draft: TaskDraft) => controller.createTask(dialog.stageId, draft)}
          onClose={() => setDialog(null)}
        />
      ) : null}

      {dialog?.kind === "task-edit" ? (
        <TaskEditModal
          mode="edit"
          task={dialog.task}
          onSave={(draft: TaskDraft) => controller.saveTask(dialog.task.id, draft)}
          onDelete={() => {
            if (window.confirm(`Hapus task "${dialog.task.title}"?`)) {
              controller.deleteTask(dialog.task.id);
              setDialog(null);
            }
          }}
          onClose={() => setDialog(null)}
        />
      ) : null}
    </div>
  );
}
