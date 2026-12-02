import { useState } from "react";
import type { FormEvent } from "react";
import type { Project } from "../types/workflow";
import type { ProjectDraft } from "../hooks/useWorkspace";
import { joinLines, splitLines } from "../utils/text";
import { Modal } from "./Modal";

const inputClass =
  "mt-2 w-full rounded-[4px] border border-line bg-raise px-3 py-2 text-sm text-chalk placeholder:text-mist/70";
const labelClass = "block text-sm font-medium text-chalk";

interface ProjectContextModalProps {
  project: Project;
  onSave: (draft: ProjectDraft) => void;
  onClose: () => void;
}

export function ProjectContextModal({ project, onSave, onClose }: ProjectContextModalProps) {
  const [name, setName] = useState(project.name);
  const [description, setDescription] = useState(project.description);
  const [techStack, setTechStack] = useState(joinLines(project.techStack));
  const [globalRules, setGlobalRules] = useState(joinLines(project.globalRules));
  const [repoContext, setRepoContext] = useState(project.repoContext);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (name.trim().length === 0) {
      setError("Nama proyek wajib diisi.");
      return;
    }
    onSave({
      name: name.trim(),
      description: description.trim(),
      techStack: splitLines(techStack),
      globalRules: splitLines(globalRules),
      repoContext: repoContext.trim(),
    });
    onClose();
  }

  return (
    <Modal
      title="Konteks Proyek"
      description="Data ini disuntikkan ke setiap prompt agent dan dokumen PRD."
      onClose={onClose}
      wide
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={labelClass} htmlFor="project-name">
            Nama proyek
          </label>
          <input
            id="project-name"
            className={inputClass}
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="project-description">
            Deskripsi
          </label>
          <textarea
            id="project-description"
            className={`${inputClass} min-h-[72px]`}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="project-stack">
            Tech stack (satu entri per baris)
          </label>
          <textarea
            id="project-stack"
            className={`${inputClass} min-h-[96px] font-mono text-xs`}
            value={techStack}
            onChange={(event) => setTechStack(event.target.value)}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="project-rules">
            Aturan global / non-negotiables (satu entri per baris)
          </label>
          <textarea
            id="project-rules"
            className={`${inputClass} min-h-[120px]`}
            value={globalRules}
            onChange={(event) => setGlobalRules(event.target.value)}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="project-repo">
            Konteks repo
          </label>
          <textarea
            id="project-repo"
            className={`${inputClass} min-h-[96px]`}
            value={repoContext}
            onChange={(event) => setRepoContext(event.target.value)}
          />
        </div>

        {error ? (
          <p role="alert" className="rounded-[4px] border border-coral/50 bg-coral/10 px-3 py-2 text-sm text-coral">
            {error}
          </p>
        ) : null}

        <div className="flex flex-wrap justify-end gap-2 pt-2">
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
            Simpan Konteks
          </button>
        </div>
      </form>
    </Modal>
  );
}
