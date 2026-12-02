import { useState } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import type { AiSettings, GeneratedWorkflow } from "../types/ai";
import type { Project } from "../types/workflow";
import {
  buildWorkflowGenerationMessages,
  parseGeneratedWorkflow,
} from "../utils/aiGenerator";
import { callMimoChat, isAiConfigured } from "../utils/aiClient";
import { IconArrowUp } from "./icons";

const ideaTemplates = [
  "Aplikasi kasir kopi dengan laporan penjualan harian dan stok bahan",
  "Booking barbershop online dengan pemilihan slot jadwal dan pengingat",
  "Toko online sederhana dengan keranjang, checkout, dan status pengiriman",
];

interface AIComposerProps {
  variant: "hero" | "compact";
  project: Project;
  aiSettings: AiSettings | null;
  onOpenSettings: () => void;
  onGenerated: (payload: GeneratedWorkflow) => void;
}

export function AIComposer({
  variant,
  project,
  aiSettings,
  onOpenSettings,
  onGenerated,
}: AIComposerProps) {
  const [idea, setIdea] = useState("");
  const [showTemplates, setShowTemplates] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleGenerate() {
    const trimmed = idea.trim();
    if (trimmed.length === 0 || status === "loading") {
      return;
    }
    if (!isAiConfigured(aiSettings)) {
      setError(
        "API Key MiMo belum diisi. Tambahkan VITE_MIMO_API_KEY di file .env lalu restart server pengembangan.",
      );
      onOpenSettings();
      return;
    }
    setStatus("loading");
    setError(null);
    try {
      const result = await callMimoChat(
        aiSettings,
        buildWorkflowGenerationMessages(trimmed, project),
        {
          maxTokens: 8192,
          temperature: 0.5,
        },
      );
      const payload = parseGeneratedWorkflow(result.text);
      onGenerated(payload);
      setIdea("");
      setShowTemplates(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generate workflow gagal.");
    } finally {
      setStatus("idle");
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void handleGenerate();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void handleGenerate();
    }
  }

  const isHero = variant === "hero";

  return (
    <form
      onSubmit={handleSubmit}
      className={
        isHero
          ? "rounded-[16px] border border-line bg-panel p-4 shadow-[0_0_60px_-12px_rgba(249,122,53,0.28)] sm:p-5"
          : "rounded-[10px] border border-line bg-panel p-3"
      }
    >
      {isHero ? (
        <h2 className="text-center text-2xl font-semibold tracking-tight text-chalk">
          Mau bikin workflow apa hari ini?
        </h2>
      ) : null}

      <label className="sr-only" htmlFor={`ai-idea-${variant}`}>
        Ide workflow
      </label>
      <textarea
        id={`ai-idea-${variant}`}
        value={idea}
        onChange={(event) => setIdea(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Ceritakan ide aplikasimu, misalnya fitur notifikasi webhook settlement..."
        className={
          isHero
            ? "mt-4 min-h-[110px] w-full resize-y rounded-[10px] border border-line bg-raise px-4 py-3 text-base text-chalk placeholder:text-mist/70"
            : "min-h-[64px] w-full resize-y rounded-[6px] border border-line bg-raise px-3 py-2 text-sm text-chalk placeholder:text-mist/70"
        }
      />

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowTemplates((current) => !current)}
            aria-expanded={showTemplates}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-line px-3 py-2 text-sm font-medium transition-colors ${
              showTemplates
                ? "bg-raise text-chalk"
                : "text-mist hover:bg-raise hover:text-chalk"
            }`}
          >
            Template
          </button>
          {isAiConfigured(aiSettings) ? (
            <span className="text-xs text-mist">MiMo siap digunakan</span>
          ) : (
            <button
              type="button"
              onClick={onOpenSettings}
              className="min-h-[44px] rounded-[4px] px-2 text-xs font-medium text-flame underline-offset-2 hover:underline"
            >
              Isi API Key di .env
            </button>
          )}
        </div>

        <button
          type="submit"
          disabled={status === "loading" || idea.trim().length === 0}
          aria-label="Generate workflow dengan MiMo"
          className={`inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors ${
            isHero ? "h-12 w-12" : "h-11 w-11"
          } bg-flame text-shell hover:bg-flame-deep`}
        >
          <IconArrowUp className="h-5 w-5" />
        </button>
      </div>

      {showTemplates ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {ideaTemplates.map((template) => (
            <button
              key={template}
              type="button"
              onClick={() => {
                setIdea(template);
                setShowTemplates(false);
              }}
              className="min-h-[44px] rounded-[4px] border border-line px-3 py-2 text-left text-xs text-mist transition-colors hover:bg-raise hover:text-chalk"
            >
              {template}
            </button>
          ))}
        </div>
      ) : null}

      {status === "loading" ? (
        <p role="status" className="mt-3 text-sm text-flame">
          MiMo sedang menyusun workflow dari ide Anda...
        </p>
      ) : null}

      {error ? (
        <p
          role="alert"
          className="mt-3 rounded-[4px] border border-coral/50 bg-coral/10 px-3 py-2 text-sm text-coral"
        >
          {error}
        </p>
      ) : null}

      {isHero ? (
        <p className="mt-3 text-center text-xs text-mist">
          Enter untuk generate, Shift+Enter untuk baris baru. Hasil berupa
          workflow lengkap dengan tahap dan task.
        </p>
      ) : null}
    </form>
  );
}
