import type { AiSettings, GeneratedWorkflow } from "../types/ai";
import type {
  TaskItem,
  TaskStatus,
  Workflow,
  WorkflowStage,
  WorkflowType,
  Workspace,
} from "../types/workflow";
import { workflowTypeLabels } from "../utils/labels";
import { sortedStages, summarizeWorkflow } from "../utils/metrics";
import { AIComposer } from "./AIComposer";
import { StageSection } from "./StageSection";
import { IconEdit, IconPlus } from "./icons";

const typeBadgeClass: Record<WorkflowType, string> = {
  feature: "border-leaf/40 bg-leaf/10 text-leaf",
  bugfix: "border-coral/40 bg-coral/10 text-coral",
  refactor: "border-mist/40 bg-mist/10 text-mist",
};

interface WorkflowPanelProps {
  workspace: Workspace;
  activeWorkflow: Workflow | null;
  activeWorkflowId: string | null;
  activeTaskId: string | null;
  aiSettings: AiSettings | null;
  onSelectWorkflow: (workflowId: string) => void;
  onSelectTask: (taskId: string) => void;
  onCreateWorkflow: () => void;
  onEditWorkflow: (workflow: Workflow) => void;
  onCreateStage: () => void;
  onEditStage: (stage: WorkflowStage) => void;
  onDeleteStage: (stage: WorkflowStage) => void;
  onMoveStage: (stageId: string, direction: -1 | 1) => void;
  onAddTask: (stageId: string) => void;
  onEditTask: (task: TaskItem) => void;
  onDeleteTask: (task: TaskItem) => void;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  onOpenAiSettings: () => void;
  onGeneratedWorkflow: (payload: GeneratedWorkflow) => void;
}

export function WorkflowPanel({
  workspace,
  activeWorkflow,
  activeWorkflowId,
  activeTaskId,
  aiSettings,
  onSelectWorkflow,
  onSelectTask,
  onCreateWorkflow,
  onEditWorkflow,
  onCreateStage,
  onEditStage,
  onDeleteStage,
  onMoveStage,
  onAddTask,
  onEditTask,
  onDeleteTask,
  onStatusChange,
  onOpenAiSettings,
  onGeneratedWorkflow,
}: WorkflowPanelProps) {
  const summary = activeWorkflow ? summarizeWorkflow(activeWorkflow) : null;
  const stages = activeWorkflow ? sortedStages(activeWorkflow) : [];

  return (
    <div className="flex h-full flex-col">
      {activeWorkflow ? (
        <div className="border-b border-line px-4 py-3 sm:px-6">
          <AIComposer
            variant="compact"
            project={workspace.project}
            aiSettings={aiSettings}
            onOpenSettings={onOpenAiSettings}
            onGenerated={onGeneratedWorkflow}
          />
        </div>
      ) : null}
      <div className="space-y-4 border-b border-line px-4 py-4 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="workflow-select" className="text-xs font-medium uppercase tracking-wide text-mist">
            Workflow
          </label>
          <select
            id="workflow-select"
            value={activeWorkflowId ?? ""}
            onChange={(event) => onSelectWorkflow(event.target.value)}
            disabled={workspace.workflows.length === 0}
            className="min-h-[44px] min-w-0 flex-1 rounded-[4px] border border-line bg-raise px-3 py-2 text-sm text-chalk"
          >
            {workspace.workflows.length === 0 ? (
              <option value="">Belum ada workflow</option>
            ) : (
              workspace.workflows.map((workflow) => (
                <option key={workflow.id} value={workflow.id}>
                  {workflow.title}
                </option>
              ))
            )}
          </select>
          <button
            type="button"
            onClick={onCreateWorkflow}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-line px-3 py-2 text-sm font-medium text-chalk transition-colors hover:bg-raise"
          >
            <IconPlus className="h-4 w-4" />
            Workflow Baru
          </button>
        </div>

        {activeWorkflow && summary ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-start gap-3">
              <div className="min-w-0 flex-1">
                <h2 className="text-xl font-semibold tracking-tight text-chalk">
                  {activeWorkflow.title}
                </h2>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-[3px] border px-2 py-0.5 text-xs font-medium ${typeBadgeClass[activeWorkflow.type]}`}
                  >
                    {workflowTypeLabels[activeWorkflow.type]}
                  </span>
                  <span className="text-xs text-mist">
                    {summary.done}/{summary.total} task selesai
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onEditWorkflow(activeWorkflow)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-line px-3 py-2 text-sm font-medium text-chalk transition-colors hover:bg-raise"
              >
                <IconEdit className="h-4 w-4" />
                Ubah
              </button>
            </div>

            <div>
              <div className="flex items-center justify-between gap-3 text-xs text-mist">
                <span>Progres task</span>
                <span className="font-medium text-chalk">{summary.percent}%</span>
              </div>
              <div
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={summary.percent}
                aria-label="Progres task workflow"
                className="mt-2 h-2 overflow-hidden rounded-full bg-raise"
              >
                <div
                  className="h-full rounded-full bg-flame transition-[width]"
                  style={{ width: `${summary.percent}%` }}
                />
              </div>
            </div>

            {activeWorkflow.objective ? (
              <p className="text-sm leading-relaxed text-mist">{activeWorkflow.objective}</p>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="flex-1 space-y-3 px-4 py-4 sm:px-6">
        {!activeWorkflow ? (
          <div className="mx-auto w-full max-w-2xl space-y-4 py-6">
            <AIComposer
              variant="hero"
              project={workspace.project}
              aiSettings={aiSettings}
              onOpenSettings={onOpenAiSettings}
              onGenerated={onGeneratedWorkflow}
            />
            <div className="rounded-[6px] border border-dashed border-line px-4 py-6 text-center">
              <h2 className="font-semibold text-chalk">Lebih suka menyusun manual?</h2>
              <p className="mt-2 text-sm text-mist">
                Buat workflow kosong lalu isi tahapan dan task sendiri.
              </p>
              <button
                type="button"
                onClick={onCreateWorkflow}
                className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-line px-4 py-2 text-sm font-medium text-chalk transition-colors hover:bg-raise"
              >
                <IconPlus className="h-4 w-4" />
                Buat Workflow Manual
              </button>
            </div>
          </div>
        ) : (
          <>
            {stages.length === 0 ? (
              <div className="rounded-[6px] border border-dashed border-line px-4 py-8 text-center text-sm text-mist">
                Belum ada tahap. Tambahkan tahap pertama lalu isi task di dalamnya.
              </div>
            ) : (
              <div className="space-y-3">
                {stages.map((stage, index) => (
                  <StageSection
                    key={stage.id}
                    stage={stage}
                    index={index}
                    isFirst={index === 0}
                    isLast={index === stages.length - 1}
                    activeTaskId={activeTaskId}
                    onSelectTask={onSelectTask}
                    onEditStage={onEditStage}
                    onDeleteStage={onDeleteStage}
                    onMoveStage={onMoveStage}
                    onAddTask={onAddTask}
                    onEditTask={onEditTask}
                    onDeleteTask={onDeleteTask}
                    onStatusChange={onStatusChange}
                  />
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={onCreateStage}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[6px] border border-dashed border-line px-4 py-2 text-sm font-medium text-mist transition-colors hover:border-mist/50 hover:text-chalk"
            >
              <IconPlus className="h-4 w-4" />
              Tambah Tahap
            </button>
          </>
        )}
      </div>
    </div>
  );
}
