import { useState } from "react";
import type { FormEvent } from "react";
import type { TaskItem, TaskStatus } from "../types/workflow";
import { TASK_STATUSES } from "../types/workflow";
import { taskStatusLabels } from "../utils/labels";
import type { TaskDraft } from "../hooks/useWorkspace";
import { joinLines, splitLines } from "../utils/text";
import { Modal } from "./Modal";

const inputClass =
  "mt-2 w-full rounded-[4px] border border-line bg-raise px-3 py-2 text-sm text-chalk placeholder:text-mist/70";
const labelClass = "block text-sm font-medium text-chalk";

interface TaskEditModalProps {
  mode: "create" | "edit";
  task: TaskItem | null;
  onSave: (draft: TaskDraft) => void;
  onDelete?: () => void;
  onClose: () => void;
}

const emptyDraft: TaskDraft = {
  title: "",
  description: "",
  targetFiles: [],
  acceptanceCriteria: [],
  status: "todo",
  handoffNotes: "",
};

export function TaskEditModal({ mode, task, onSave, onDelete, onClose }: TaskEditModalProps) {
  const initial = task
    ? {
        title: task.title,
        description: task.description,
        targetFiles: task.targetFiles,
        acceptanceCriteria: task.acceptanceCriteria,
        status: task.status,
        handoffNotes: task.handoffNotes,
      }
    : emptyDraft;
  const [title, setTitle] = useState(initial.title);
  const [description, setDescription] = useState(initial.description);
  const [targetFiles, setTargetFiles] = useState(joinLines(initial.targetFiles));
  const [acceptanceCriteria, setAcceptanceCriteria] = useState(
    joinLines(initial.acceptanceCriteria),
  );
  const [status, setStatus] = useState<TaskStatus>(initial.status);
  const [handoffNotes, setHandoffNotes] = useState(initial.handoffNotes);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (title.trim().length === 0) {
      setError("Judul task wajib diisi.");
      return;
    }
    onSave({
      title: title.trim(),
      description: description.trim(),
      targetFiles: splitLines(targetFiles),
      acceptanceCriteria: splitLines(acceptanceCriteria),
      status,
      handoffNotes: handoffNotes.trim(),
    });
    onClose();
  }

  return (
    <Modal
      title={mode === "create" ? "Task Baru" : "Ubah Task"}
      description="Target file, acceptance criteria, dan handoff notes menjadi bahan prompt agent."
      onClose={onClose}
      wide
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={labelClass} htmlFor="task-title">
            Judul task
          </label>
          <input
            id="task-title"
            className={inputClass}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="task-status">
            Status
          </label>
          <select
            id="task-status"
            className={inputClass}
            value={status}
            onChange={(event) => setStatus(event.target.value as TaskStatus)}
          >
            {TASK_STATUSES.map((option) => (
              <option key={option} value={option}>
                {taskStatusLabels[option]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass} htmlFor="task-description">
            Deskripsi
          </label>
          <textarea
            id="task-description"
            className={`${inputClass} min-h-[96px]`}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="task-files">
            Target file (satu entri per baris)
          </label>
          <textarea
            id="task-files"
            className={`${inputClass} min-h-[96px] font-mono text-xs`}
            value={targetFiles}
            onChange={(event) => setTargetFiles(event.target.value)}
            placeholder="src/path/file.ts"
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="task-criteria">
            Acceptance criteria (satu entri per baris)
          </label>
          <textarea
            id="task-criteria"
            className={`${inputClass} min-h-[120px]`}
            value={acceptanceCriteria}
            onChange={(event) => setAcceptanceCriteria(event.target.value)}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="task-notes">
            Handoff notes (hasil eksekusi, error log, keputusan)
          </label>
          <textarea
            id="task-notes"
            className={`${inputClass} min-h-[120px]`}
            value={handoffNotes}
            onChange={(event) => setHandoffNotes(event.target.value)}
            placeholder="Catatan untuk sesi berikutnya"
          />
        </div>

        {error ? (
          <p role="alert" className="rounded-[4px] border border-coral/50 bg-coral/10 px-3 py-2 text-sm text-coral">
            {error}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          <div>
            {mode === "edit" && onDelete ? (
              <button
                type="button"
                onClick={onDelete}
                className="min-h-[44px] rounded-[4px] border border-coral/50 px-4 py-2 text-sm font-medium text-coral transition-colors hover:bg-coral/10"
              >
                Hapus Task
              </button>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-[4px] border border-line px-4 py-2 text-sm font-medium text-chalk transition-colors hover:bg-raise"
            >
              Batal
            </button>
            <button
              type="submit"
              className="min-h-[44px] rounded-[4px] bg-flame px-4 py-2 text-sm font-semibold text-shell transition-colors hover:bg-flame-deep"
            >
              {mode === "create" ? "Tambah Task" : "Simpan Task"}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
