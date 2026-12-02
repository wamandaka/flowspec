import { useState } from "react";
import type { FormEvent } from "react";
import type { WorkflowStage } from "../types/workflow";
import type { StageDraft } from "../hooks/useWorkspace";
import { Modal } from "./Modal";

const inputClass =
  "mt-2 w-full rounded-[4px] border border-line bg-raise px-3 py-2 text-sm text-chalk placeholder:text-mist/70";
const labelClass = "block text-sm font-medium text-chalk";

interface StageEditModalProps {
  mode: "create" | "edit";
  stage: WorkflowStage | null;
  onSave: (draft: StageDraft) => void;
  onDelete?: () => void;
  onClose: () => void;
}

export function StageEditModal({
  mode,
  stage,
  onSave,
  onDelete,
  onClose,
}: StageEditModalProps) {
  const [name, setName] = useState(stage ? stage.name : "");
  const [agentRole, setAgentRole] = useState(stage ? stage.agentRole : "");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (name.trim().length === 0) {
      setError("Nama tahap wajib diisi.");
      return;
    }
    if (agentRole.trim().length === 0) {
      setError("Peran agent wajib diisi.");
      return;
    }
    onSave({ name: name.trim(), agentRole: agentRole.trim() });
    onClose();
  }

  return (
    <Modal
      title={mode === "create" ? "Tahap Baru" : "Ubah Tahap"}
      description="Peran agent dipakai sebagai persona di prompt untuk semua task pada tahap ini."
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={labelClass} htmlFor="stage-name">
            Nama tahap
          </label>
          <input
            id="stage-name"
            className={inputClass}
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="stage-role">
            Peran agent
          </label>
          <input
            id="stage-role"
            className={inputClass}
            value={agentRole}
            onChange={(event) => setAgentRole(event.target.value)}
            placeholder="Contoh: Backend Engineer"
            required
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
                Hapus Tahap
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
              {mode === "create" ? "Tambah Tahap" : "Simpan Tahap"}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
