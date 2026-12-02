import type { TaskItem, TaskStatus, WorkflowStage } from "../types/workflow";
import { summarizeTasks } from "../utils/metrics";
import { TaskRow } from "./TaskRow";
import { IconChevronDown, IconChevronUp, IconEdit, IconPlus, IconTrash } from "./icons";

interface StageSectionProps {
  stage: WorkflowStage;
  index: number;
  isFirst: boolean;
  isLast: boolean;
  activeTaskId: string | null;
  onSelectTask: (taskId: string) => void;
  onEditStage: (stage: WorkflowStage) => void;
  onDeleteStage: (stage: WorkflowStage) => void;
  onMoveStage: (stageId: string, direction: -1 | 1) => void;
  onAddTask: (stageId: string) => void;
  onEditTask: (task: TaskItem) => void;
  onDeleteTask: (task: TaskItem) => void;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
}

export function StageSection({
  stage,
  index,
  isFirst,
  isLast,
  activeTaskId,
  onSelectTask,
  onEditStage,
  onDeleteStage,
  onMoveStage,
  onAddTask,
  onEditTask,
  onDeleteTask,
  onStatusChange,
}: StageSectionProps) {
  const summary = summarizeTasks(stage.tasks);

  return (
    <section className="rounded-[6px] border border-line bg-panel">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line px-3 py-3">
        <span className="rounded-[3px] border border-line bg-raise px-2 py-0.5 font-mono text-xs text-mist">
          {String(index + 1).padStart(2, "0")}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-semibold text-chalk">{stage.name}</h3>
          <p className="truncate text-xs text-mist">
            Peran agent: <span className="font-mono text-flame">{stage.agentRole}</span>
          </p>
        </div>
        <p className="text-xs text-mist">
          {summary.done}/{summary.total} selesai
        </p>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onMoveStage(stage.id, -1)}
            disabled={isFirst}
            aria-label={`Naikkan tahap ${stage.name}`}
            className="rounded-[4px] p-3 text-mist transition-colors hover:bg-raise hover:text-chalk"
          >
            <IconChevronUp className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => onMoveStage(stage.id, 1)}
            disabled={isLast}
            aria-label={`Turunkan tahap ${stage.name}`}
            className="rounded-[4px] p-3 text-mist transition-colors hover:bg-raise hover:text-chalk"
          >
            <IconChevronDown className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => onAddTask(stage.id)}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-[4px] border border-line px-3 py-2 text-xs font-medium text-chalk transition-colors hover:bg-raise"
          >
            <IconPlus className="h-4 w-4" />
            Task
          </button>
          <button
            type="button"
            onClick={() => onEditStage(stage)}
            aria-label={`Ubah tahap ${stage.name}`}
            className="rounded-[4px] p-3 text-mist transition-colors hover:bg-raise hover:text-chalk"
          >
            <IconEdit className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => onDeleteStage(stage)}
            aria-label={`Hapus tahap ${stage.name}`}
            className="rounded-[4px] p-3 text-mist transition-colors hover:bg-coral/10 hover:text-coral"
          >
            <IconTrash className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="p-3">
        {stage.tasks.length === 0 ? (
          <div className="rounded-[4px] border border-dashed border-line px-3 py-4 text-sm text-mist">
            Belum ada task pada tahap ini. Tambahkan task pertama untuk mulai menyusun prompt.
          </div>
        ) : (
          <ul className="space-y-2">
            {stage.tasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                active={task.id === activeTaskId}
                onSelect={() => onSelectTask(task.id)}
                onEdit={() => onEditTask(task)}
                onDelete={() => onDeleteTask(task)}
                onStatusChange={(status) => onStatusChange(task.id, status)}
              />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
