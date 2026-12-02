import { useState } from "react";
import type { AiSettings } from "../types/ai";
import { maskApiKey, testAiConnection } from "../utils/aiClient";
import { Modal } from "./Modal";
import { IconKey } from "./icons";

interface AISettingsModalProps {
  settings: AiSettings;
  onClose: () => void;
}

export function AISettingsModal({ settings, onClose }: AISettingsModalProps) {
  const [testState, setTestState] = useState<"idle" | "loading">("idle");
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);
  const configured = settings.apiKey.trim().length > 0;

  async function handleTest() {
    setTestState("loading");
    setTestResult(null);
    try {
      const message = await testAiConnection(settings);
      setTestResult({ ok: true, message });
    } catch (error) {
      setTestResult({
        ok: false,
        message: error instanceof Error ? error.message : "Uji koneksi gagal.",
      });
    } finally {
      setTestState("idle");
    }
  }

  return (
    <Modal
      title="Status AI (MiMo)"
      description="Konfigurasi MiMo dibaca dari file .env. Ubah nilai di sana, lalu restart server pengembangan."
      onClose={onClose}
    >
      <div className="space-y-4">
        <div className="rounded-[4px] border border-line bg-raise px-4 py-3">
          <p className="text-xs font-medium uppercase tracking-wide text-mist">Sumber konfigurasi</p>
          <p className="mt-1 font-mono text-xs text-chalk">.env (VITE_MIMO_API_KEY)</p>
        </div>

        <dl className="space-y-3">
          <div>
            <dt className="text-sm font-medium text-chalk">API Key</dt>
            <dd className="mt-1 flex items-center gap-2 font-mono text-sm text-mist">
              {maskApiKey(settings.apiKey)}
              {configured ? (
                <span className="rounded-[3px] border border-leaf/40 bg-leaf/10 px-2 py-0.5 text-xs font-medium text-leaf">
                  siap
                </span>
              ) : (
                <span className="rounded-[3px] border border-coral/40 bg-coral/10 px-2 py-0.5 text-xs font-medium text-coral">
                  belum diisi
                </span>
              )}
            </dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-chalk">Base URL</dt>
            <dd className="mt-1 break-all font-mono text-xs text-mist">{settings.baseUrl}</dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-chalk">Model</dt>
            <dd className="mt-1 font-mono text-xs text-mist">{settings.model}</dd>
          </div>
        </dl>

        {!configured ? (
          <p className="rounded-[4px] border border-coral/50 bg-coral/10 px-3 py-2 text-sm text-coral">
            Isi VITE_MIMO_API_KEY di file .env dengan API Key dari platform.xiaomimimo.com, lalu
            jalankan ulang npm run dev.
          </p>
        ) : (
          <p className="text-xs text-mist">
            Catatan: nilai VITE_* ikut terbaca oleh browser saat aplikasi dijalankan. Gunakan API
            Key pribadi di mesin sendiri.
          </p>
        )}

        <div className="rounded-[4px] border border-line bg-raise px-3 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-chalk">Uji koneksi ke MiMo</p>
            <button
              type="button"
              onClick={() => {
                void handleTest();
              }}
              disabled={testState === "loading" || !configured}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-line px-3 py-2 text-sm font-medium text-chalk transition-colors hover:bg-panel"
            >
              <IconKey className="h-4 w-4" />
              {testState === "loading" ? "Menguji..." : "Uji Koneksi"}
            </button>
          </div>
          {testResult ? (
            <p role="status" className={`mt-2 text-sm ${testResult.ok ? "text-leaf" : "text-coral"}`}>
              {testResult.message}
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-[4px] bg-flame px-4 py-2 text-sm font-semibold text-shell transition-colors hover:bg-flame-deep"
          >
            Tutup
          </button>
        </div>
      </div>
    </Modal>
  );
}
