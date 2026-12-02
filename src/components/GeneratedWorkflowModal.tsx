import type { GeneratedWorkflow } from "../types/ai";
import { workflowTypeLabels } from "../utils/labels";
import { Modal } from "./Modal";

interface GeneratedWorkflowModalProps {
  payload: GeneratedWorkflow;
  onApply: () => void;
  onClose: () => void;
}

export function GeneratedWorkflowModal({
  payload,
  onApply,
  onClose,
}: GeneratedWorkflowModalProps) {
  const taskCount = payload.stages.reduce((total, stage) => total + stage.tasks.length, 0);

  return (
    <Modal
      title="Hasil Generate MiMo"
      description="Tinjau workflow berikut sebelum ditambahkan ke workspace."
      onClose={onClose}
      wide
      footer={
        <div className="flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-[4px] border border-line px-4 py-2 text-sm font-medium text-chalk transition-colors hover:bg-raise"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onApply}
            className="min-h-[44px] rounded-[4px] bg-flame px-4 py-2 text-sm font-semibold text-shell transition-colors hover:bg-flame-deep"
          >
            Tambahkan sebagai Workflow
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="rounded-[6px] border border-line bg-raise px-4 py-3">
          <h3 className="font-semibold text-chalk">{payload.title}</h3>
          <p className="mt-1 text-xs text-mist">
            Tipe: {workflowTypeLabels[payload.type]} · {payload.stages.length} tahap · {taskCount}{" "}
            task
          </p>
          <p className="mt-2 text-sm leading-relaxed text-mist">{payload.objective}</p>
        </div>

        {payload.nonGoals.length > 0 ? (
          <div>
            <h4 className="text-sm font-medium text-chalk">Non-goals</h4>
            <ul className="mt-2 space-y-1 text-sm text-mist">
              {payload.nonGoals.map((item) => (
                <li key={item}>· {item}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {payload.edgeCases.length > 0 ? (
          <div>
            <h4 className="text-sm font-medium text-chalk">Edge cases</h4>
            <ul className="mt-2 space-y-1 text-sm text-mist">
              {payload.edgeCases.map((item) => (
                <li key={item}>· {item}</li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="space-y-3">
          <h4 className="text-sm font-medium text-chalk">Tahapan</h4>
          {payload.stages.map((stage, index) => (
            <div key={`${stage.name}-${index}`} className="rounded-[6px] border border-line px-3 py-3">
              <p className="text-sm font-medium text-chalk">
                {index + 1}. {stage.name}
              </p>
              <p className="text-xs text-mist">
                Peran agent: <span className="font-mono text-flame">{stage.agentRole}</span>
              </p>
              <ul className="mt-2 space-y-1 text-sm text-mist">
                {stage.tasks.map((task) => (
                  <li key={task.title}>· {task.title}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </Modal>
  );
}
