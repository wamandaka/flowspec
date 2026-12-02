import { useState } from "react";
import type { FormEvent } from "react";
import type { Workflow, WorkflowType } from "../types/workflow";
import { WORKFLOW_TYPES } from "../types/workflow";
import { workflowTypeLabels } from "../utils/labels";
import type { WorkflowDraft } from "../hooks/useWorkspace";
import { joinLines, splitLines } from "../utils/text";
import { Modal } from "./Modal";

const inputClass =
  "mt-2 w-full rounded-[4px] border border-line bg-raise px-3 py-2 text-sm text-chalk placeholder:text-mist/70";
const labelClass = "block text-sm font-medium text-chalk";

interface WorkflowEditModalProps {
  mode: "create" | "edit";
  workflow: Workflow | null;
  onSave: (draft: WorkflowDraft) => void;
  onDelete?: () => void;
  onClose: () => void;
}

const emptyDraft: WorkflowDraft = {
  title: "",
  type: "feature",
  objective: "",
  nonGoals: [],
  edgeCases: [],
};

export function WorkflowEditModal({
  mode,
  workflow,
  onSave,
  onDelete,
  onClose,
}: WorkflowEditModalProps) {
  const initial = workflow
    ? {
        title: workflow.title,
        type: workflow.type,
        objective: workflow.objective,
        nonGoals: workflow.nonGoals,
        edgeCases: workflow.edgeCases,
      }
    : emptyDraft;
  const [title, setTitle] = useState(initial.title);
  const [type, setType] = useState<WorkflowType>(initial.type);
  const [objective, setObjective] = useState(initial.objective);
  const [nonGoals, setNonGoals] = useState(joinLines(initial.nonGoals));
  const [edgeCases, setEdgeCases] = useState(joinLines(initial.edgeCases));
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (title.trim().length === 0) {
      setError("Judul workflow wajib diisi.");
      return;
    }
    onSave({
      title: title.trim(),
      type,
      objective: objective.trim(),
      nonGoals: splitLines(nonGoals),
      edgeCases: splitLines(edgeCases),
    });
    onClose();
  }

  return (
    <Modal
      title={mode === "create" ? "Workflow Baru" : "Ubah Workflow"}
      description="Tujuan, non-goals, dan edge cases ikut masuk ke prompt agent dan PRD."
      onClose={onClose}
      wide
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={labelClass} htmlFor="workflow-title">
            Judul workflow
          </label>
          <input
            id="workflow-title"
            className={inputClass}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="workflow-type">
            Tipe workflow
          </label>
          <select
            id="workflow-type"
            className={inputClass}
            value={type}
            onChange={(event) => setType(event.target.value as WorkflowType)}
          >
            {WORKFLOW_TYPES.map((option) => (
              <option key={option} value={option}>
                {workflowTypeLabels[option]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass} htmlFor="workflow-objective">
            Tujuan
          </label>
          <textarea
            id="workflow-objective"
            className={`${inputClass} min-h-[96px]`}
            value={objective}
            onChange={(event) => setObjective(event.target.value)}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="workflow-nongoals">
            Non-goals (satu entri per baris)
          </label>
          <textarea
            id="workflow-nongoals"
            className={`${inputClass} min-h-[96px]`}
            value={nonGoals}
            onChange={(event) => setNonGoals(event.target.value)}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="workflow-edge">
            Edge cases (satu entri per baris)
          </label>
          <textarea
            id="workflow-edge"
            className={`${inputClass} min-h-[96px]`}
            value={edgeCases}
            onChange={(event) => setEdgeCases(event.target.value)}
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
                Hapus Workflow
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
              {mode === "create" ? "Buat Workflow" : "Simpan Workflow"}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
