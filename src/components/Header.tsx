import { useRef } from "react";
import type { ChangeEvent } from "react";
import { IconDownload, IconKey, IconRefresh, IconSettings, IconUpload } from "./icons";

interface HeaderProps {
  projectName: string;
  aiConfigured: boolean;
  onEditProject: () => void;
  onOpenAiSettings: () => void;
  onExport: () => void;
  onImport: (file: File) => void;
  onReset: () => void;
}

export function Header({
  projectName,
  aiConfigured,
  onEditProject,
  onOpenAiSettings,
  onExport,
  onImport,
  onReset,
}: HeaderProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files && event.target.files[0];
    if (file) {
      onImport(file);
    }
    event.target.value = "";
  }

  return (
    <header className="border-b border-line bg-panel">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-4 px-4 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="h-4 w-4 rounded-[2px] bg-flame" />
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-chalk">FlowSpec</h1>
            <p className="text-xs text-mist">AI Workflow, PRD &amp; Prompt Monitor</p>
          </div>
        </div>

        <div className="flex min-w-0 max-w-full flex-1 items-center gap-2 rounded-[6px] border border-line bg-raise px-3 py-2">
          <span className="hidden text-xs text-mist sm:inline">Proyek:</span>
          <span className="min-w-0 flex-1 truncate text-sm font-medium text-chalk">{projectName}</span>
          <button
            type="button"
            onClick={onEditProject}
            aria-label="Ubah konteks proyek"
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-[4px] border border-line bg-panel px-3 py-2 text-sm font-medium text-chalk transition-colors hover:bg-raise"
          >
            <IconSettings className="h-4 w-4" />
            <span className="hidden lg:inline">Konteks Proyek</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenAiSettings}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border px-3 py-2 text-sm font-medium transition-colors ${
              aiConfigured
                ? "border-flame/50 bg-flame/10 text-flame hover:bg-flame/20"
                : "border-line text-mist hover:bg-raise hover:text-chalk"
            }`}
          >
            <IconKey className="h-4 w-4" />
            <span className="hidden sm:inline">
              {aiConfigured ? "MiMo siap" : "Pengaturan AI"}
            </span>
          </button>
          <button
            type="button"
            onClick={onExport}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-line px-3 py-2 text-sm font-medium text-chalk transition-colors hover:bg-raise"
          >
            <IconDownload className="h-4 w-4" />
            Ekspor JSON
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-line px-3 py-2 text-sm font-medium text-chalk transition-colors hover:bg-raise"
          >
            <IconUpload className="h-4 w-4" />
            Impor JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            aria-label="Pilih file JSON untuk diimpor"
            onChange={handleFileChange}
          />
          <button
            type="button"
            onClick={() => {
              if (window.confirm("Kembalikan seluruh data ke seed? Perubahan yang belum diekspor akan hilang.")) {
                onReset();
              }
            }}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-line px-3 py-2 text-sm font-medium text-mist transition-colors hover:bg-raise hover:text-chalk"
          >
            <IconRefresh className="h-4 w-4" />
            Reset Seed
          </button>
        </div>
      </div>
    </header>
  );
}
