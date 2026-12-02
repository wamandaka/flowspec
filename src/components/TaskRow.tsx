import type { TaskItem, TaskStatus } from "../types/workflow";
import { TASK_STATUSES } from "../types/workflow";
import { taskStatusLabels } from "../utils/labels";
import { IconEdit, IconTrash } from "./icons";

const statusDotClass: Record<TaskStatus, string> = {
  todo: "bg-mist",
  in_progress: "bg-flame",
  blocked: "bg-coral",
  done: "bg-leaf",
};

const statusTextClass: Record<TaskStatus, string> = {
  todo: "text-mist",
  in_progress: "text-flame",
  blocked: "text-coral",
  done: "text-leaf",
};

interface TaskRowProps {
  task: TaskItem;
  active: boolean;
  onSelect: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onStatusChange: (status: TaskStatus) => void;
}

export function TaskRow({ task, active, onSelect, onEdit, onDelete, onStatusChange }: TaskRowProps) {
  return (
    <li
      className={`rounded-[6px] border transition-colors ${
        active ? "border-flame bg-raise" : "border-line bg-panel hover:border-mist/40"
      }`}
    >
      <div className="flex flex-col gap-3 p-3 sm:flex-row sm:items-start">
        <button
          type="button"
          onClick={onSelect}
          aria-pressed={active}
          className="min-w-0 flex-1 rounded-[4px] text-left"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${statusDotClass[task.status]}`} />
            <h4 className="min-w-0 font-medium text-chalk">{task.title}</h4>
            {active ? (
              <span className="rounded-[3px] border border-flame/50 bg-flame/10 px-2 py-0.5 text-xs font-medium text-flame">
                Tugas aktif
              </span>
            ) : null}
          </div>
          {task.description ? (
            <p className="mt-1 line-clamp-2 text-sm text-mist">{task.description}</p>
          ) : null}
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-mist">
            <span>{task.targetFiles.length} target file</span>
            <span>{task.acceptanceCriteria.length} acceptance criteria</span>
            {task.handoffNotes.trim().length > 0 ? <span>ada handoff notes</span> : null}
            <span className={`font-medium ${statusTextClass[task.status]}`}>
              {taskStatusLabels[task.status]}
            </span>
          </div>
        </button>

        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor={`status-${task.id}`}>
            Status tugas {task.title}
          </label>
          <select
            id={`status-${task.id}`}
            value={task.status}
            onChange={(event) => onStatusChange(event.target.value as TaskStatus)}
            className={`min-h-[44px] rounded-[4px] border border-line bg-raise px-2 py-2 text-xs font-medium ${statusTextClass[task.status]}`}
          >
            {TASK_STATUSES.map((option) => (
              <option key={option} value={option} className="text-chalk">
                {taskStatusLabels[option]}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={onEdit}
            aria-label={`Ubah task ${task.title}`}
            className="rounded-[4px] p-3 text-mist transition-colors hover:bg-raise hover:text-chalk"
          >
            <IconEdit className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label={`Hapus task ${task.title}`}
            className="rounded-[4px] p-3 text-mist transition-colors hover:bg-coral/10 hover:text-coral"
          >
            <IconTrash className="h-5 w-5" />
          </button>
        </div>
      </div>
    </li>
  );
}
