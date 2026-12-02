import { useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import type { AiSettings, ChatMessage } from "../types/ai";
import type { TaskItem, Workflow, Workspace } from "../types/workflow";
import {
  buildPrdEnhanceMessages,
  buildPromptEnhanceMessages,
} from "../utils/aiGenerator";
import { callMimoChat, isAiConfigured } from "../utils/aiClient";
import { generateAgentPrompt } from "../utils/promptGenerator";
import { generatePRD } from "../utils/prdGenerator";
import { copyToClipboard, downloadTextFile, slugify } from "../utils/text";
import { IconCheck, IconCopy, IconDownload } from "./icons";

type TabKey = "prompt" | "prd";
type CopyState = "idle" | "copied" | "error";
type ViewState = "draft" | "ai";

interface OutputPanelProps {
  workspace: Workspace;
  workflow: Workflow | null;
  activeTask: TaskItem | null;
  aiSettings: AiSettings | null;
  onSelectTaskRequest: () => void;
  onOpenAiSettings: () => void;
}

export function OutputPanel({
  workspace,
  workflow,
  activeTask,
  aiSettings,
  onSelectTaskRequest,
  onOpenAiSettings,
}: OutputPanelProps) {
  const [tab, setTab] = useState<TabKey>("prompt");
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const [view, setView] = useState<Record<TabKey, ViewState>>({ prompt: "draft", prd: "draft" });
  const [aiText, setAiText] = useState<Record<TabKey, string | null>>({
    prompt: null,
    prd: null,
  });
  const [aiStatus, setAiStatus] = useState<"idle" | "loading">("idle");
  const [aiError, setAiError] = useState<string | null>(null);
  const promptTabRef = useRef<HTMLButtonElement | null>(null);
  const prdTabRef = useRef<HTMLButtonElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    setCopyState("idle");
    setAiError(null);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }
  }, [tab, activeTask, workflow]);

  const draftPrompt = useMemo(() => {
    if (!workflow || !activeTask) {
      return null;
    }
    return generateAgentPrompt(workspace, workflow, activeTask);
  }, [workspace, workflow, activeTask]);

  const draftPrd = useMemo(() => {
    if (!workflow) {
      return null;
    }
    return generatePRD(workspace, workflow);
  }, [workspace, workflow]);

  const draftText = tab === "prompt" ? draftPrompt : draftPrd;
  const showingAi = view[tab] === "ai" && aiText[tab] !== null;
  const activeText = showingAi ? (aiText[tab] as string) : draftText;
  const activeLabel = tab === "prompt" ? "Agent Prompt" : "Generated PRD";

  async function handleGenerateAi() {
    if (!workflow || aiStatus === "loading") {
      return;
    }
    if (!isAiConfigured(aiSettings)) {
      setAiError(
        "API Key MiMo belum diisi. Tambahkan VITE_MIMO_API_KEY di file .env lalu restart server pengembangan.",
      );
      onOpenAiSettings();
      return;
    }
    let messages: ChatMessage[];
    if (tab === "prompt") {
      if (!activeTask || !draftPrompt) {
        return;
      }
      messages = buildPromptEnhanceMessages(workspace.project, workflow, activeTask, draftPrompt);
    } else {
      if (!draftPrd) {
        return;
      }
      messages = buildPrdEnhanceMessages(workspace.project, workflow, draftPrd);
    }
    setAiStatus("loading");
    setAiError(null);
    try {
      const result = await callMimoChat(aiSettings, messages, {
        maxTokens: 8192,
        temperature: 0.4,
      });
      setAiText((current) => ({ ...current, [tab]: result.text }));
      setView((current) => ({ ...current, [tab]: "ai" }));
    } catch (error) {
      setAiError(error instanceof Error ? error.message : "Generate dengan MiMo gagal.");
    } finally {
      setAiStatus("idle");
    }
  }

  async function handleCopy() {
    if (!activeText) {
      return;
    }
    try {
      await copyToClipboard(activeText);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopyState("idle");
      copyTimerRef.current = null;
    }, 1800);
  }

  function handleDownload() {
    if (!activeText || !workflow) {
      return;
    }
    const suffix = tab === "prompt" ? "prompt" : "prd";
    const source = showingAi ? "mimo" : "draft";
    downloadTextFile(`${slugify(workflow.title)}-${suffix}-${source}.md`, activeText);
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") {
      return;
    }
    event.preventDefault();
    const next = tab === "prompt" ? "prd" : "prompt";
    setTab(next);
    (next === "prompt" ? promptTabRef : prdTabRef).current?.focus();
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-3 sm:px-6">
        <div role="tablist" aria-label="Jenis output" className="flex flex-1 gap-2">
          <button
            ref={promptTabRef}
            type="button"
            role="tab"
            id="tab-prompt"
            aria-selected={tab === "prompt"}
            aria-controls="panel-output"
            tabIndex={tab === "prompt" ? 0 : -1}
            onClick={() => setTab("prompt")}
            onKeyDown={handleTabKeyDown}
            className={`min-h-[44px] rounded-[8px] px-3 py-2 text-sm font-medium transition-colors ${
              tab === "prompt"
                ? "bg-flame text-shell"
                : "border border-line text-mist hover:bg-raise hover:text-chalk"
            }`}
          >
            Agent Prompt
          </button>
          <button
            ref={prdTabRef}
            type="button"
            role="tab"
            id="tab-prd"
            aria-selected={tab === "prd"}
            aria-controls="panel-output"
            tabIndex={tab === "prd" ? 0 : -1}
            onClick={() => setTab("prd")}
            onKeyDown={handleTabKeyDown}
            className={`min-h-[44px] rounded-[8px] px-3 py-2 text-sm font-medium transition-colors ${
              tab === "prd"
                ? "bg-flame text-shell"
                : "border border-line text-mist hover:bg-raise hover:text-chalk"
            }`}
          >
            Generated PRD
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              void handleGenerateAi();
            }}
            disabled={aiStatus === "loading" || (!draftPrompt && tab === "prompt") || (!draftPrd && tab === "prd")}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-flame/50 bg-flame/10 px-3 py-2 text-sm font-medium text-flame transition-colors hover:bg-flame/20"
          >
            {aiStatus === "loading" ? "MiMo memproses..." : "Generate dengan MiMo"}
          </button>
          <button
            type="button"
            onClick={handleCopy}
            disabled={!activeText}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-line px-3 py-2 text-sm font-medium text-chalk transition-colors hover:bg-raise"
          >
            {copyState === "copied" ? (
              <>
                <IconCheck className="h-4 w-4 text-leaf" />
                <span className="text-leaf">Tersalin</span>
              </>
            ) : (
              <>
                <IconCopy className="h-4 w-4" />
                Salin Markdown
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={!activeText}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-line px-3 py-2 text-sm font-medium text-chalk transition-colors hover:bg-raise"
          >
            <IconDownload className="h-4 w-4" />
            Unduh .md
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-2 text-xs text-mist sm:px-6">
        <span className="flex items-center gap-2">
          {activeLabel}
          {tab === "prompt" && activeTask ? ` untuk "${activeTask.title}"` : ""}
          <span
            className={`rounded-[3px] border px-2 py-0.5 font-medium ${
              showingAi
                ? "border-flame/50 bg-flame/10 text-flame"
                : "border-line bg-raise text-mist"
            }`}
          >
            {showingAi ? "Versi MiMo" : "Draft deterministik"}
          </span>
        </span>
        {showingAi ? (
          <button
            type="button"
            onClick={() => setView((current) => ({ ...current, [tab]: "draft" }))}
            className="min-h-[44px] rounded-[4px] px-2 text-xs font-medium text-mist underline-offset-2 hover:text-chalk hover:underline"
          >
            Kembali ke draft
          </button>
        ) : (
          <span>Output deterministik dari data saat ini</span>
        )}
      </div>

      <div
        id="panel-output"
        role="tabpanel"
        aria-labelledby={tab === "prompt" ? "tab-prompt" : "tab-prd"}
        className="scroll-slim flex-1 overflow-y-auto px-4 py-4 sm:px-6"
      >
        {aiError ? (
          <p role="alert" className="mb-3 rounded-[4px] border border-coral/50 bg-coral/10 px-3 py-2 text-sm text-coral">
            {aiError}
          </p>
        ) : null}

        {copyState === "error" ? (
          <p role="alert" className="mb-3 rounded-[4px] border border-coral/50 bg-coral/10 px-3 py-2 text-sm text-coral">
            Gagal menyalin ke clipboard. Pilih teks lalu salin manual.
          </p>
        ) : null}

        {aiStatus === "loading" ? (
          <div role="status" className="rounded-[6px] border border-dashed border-flame/40 bg-flame/5 px-4 py-10 text-center">
            <p className="text-sm font-medium text-flame">MiMo sedang menyusun {activeLabel}...</p>
            <p className="mt-2 text-xs text-mist">Draft deterministik tetap tersimpan di bawah mode ini.</p>
          </div>
        ) : null}

        {!aiStatus || aiStatus === "idle" ? (
          activeText ? (
            <pre className="whitespace-pre-wrap break-words rounded-[6px] border border-line bg-panel p-4 font-mono text-xs leading-relaxed text-chalk">
              {activeText}
            </pre>
          ) : tab === "prompt" && workflow ? (
            <div className="rounded-[6px] border border-dashed border-line px-4 py-10 text-center">
              <h3 className="font-semibold text-chalk">Belum ada tugas aktif</h3>
              <p className="mt-2 text-sm text-mist">
                Pilih satu task di panel kiri untuk menghasilkan prompt agent siap pakai.
              </p>
              <button
                type="button"
                onClick={onSelectTaskRequest}
                className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-line px-4 py-2 text-sm font-medium text-chalk transition-colors hover:bg-raise"
              >
                Lihat daftar task
              </button>
            </div>
          ) : (
            <div className="rounded-[6px] border border-dashed border-line px-4 py-10 text-center">
              <h3 className="font-semibold text-chalk">Belum ada workflow</h3>
              <p className="mt-2 text-sm text-mist">
                Buat workflow di panel kiri untuk mulai menyusun prompt agent dan dokumen PRD.
              </p>
            </div>
          )
        ) : null}
      </div>
    </div>
  );
}
