import type { AiSettings, ChatMessage } from "../types/ai";

export const defaultAiSettings: AiSettings = {
  apiKey: "",
  baseUrl: "https://api.xiaomimimo.com/v1",
  model: "mimo-v2.6-pro",
};

export function getAiConfig(): AiSettings {
  const env = import.meta.env;
  return {
    apiKey: (env.VITE_MIMO_API_KEY ?? "").trim(),
    baseUrl: (env.VITE_MIMO_BASE_URL ?? "").trim() || defaultAiSettings.baseUrl,
    model: (env.VITE_MIMO_MODEL ?? "").trim() || defaultAiSettings.model,
  };
}

export function isAiConfigured(settings: AiSettings | null): settings is AiSettings {
  return settings !== null && settings.apiKey.trim().length > 0;
}

function normalizeBaseUrl(baseUrl: string): string {
  return baseUrl.trim().replace(/\/+$/, "");
}

export function chatCompletionsUrl(baseUrl: string): string {
  return `${normalizeBaseUrl(baseUrl)}/chat/completions`;
}

function describeHttpError(status: number): string {
  switch (status) {
    case 400:
      return "400: permintaan ditolak (model atau format pesan tidak valid).";
    case 401:
      return "401: API Key tidak valid, kedaluwarsa, atau header autentikasi salah.";
    case 402:
      return "402: saldo atau kuota token tidak mencukupi.";
    case 404:
      return "404: model atau endpoint tidak ditemukan.";
    case 429:
      return "429: batas laju permintaan terlampaui. Coba lagi sebentar lagi.";
    case 500:
    case 503:
      return `${status}: layanan MiMo sedang tidak tersedia. Coba lagi nanti.`;
    default:
      return `${status}: permintaan ke MiMo gagal.`;
  }
}

export interface ChatCompletionResult {
  text: string;
  model: string;
}

export async function callMimoChat(
  settings: AiSettings,
  messages: ChatMessage[],
  options?: { maxTokens?: number; temperature?: number; signal?: AbortSignal },
): Promise<ChatCompletionResult> {
  const apiKey = settings.apiKey.trim();
  if (apiKey.length === 0) {
    throw new Error(
      "API Key MiMo belum diisi. Tambahkan VITE_MIMO_API_KEY di file .env lalu restart server pengembangan.",
    );
  }

  let response: Response;
  try {
    response = await fetch(chatCompletionsUrl(settings.baseUrl), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-key": apiKey,
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: settings.model.trim(),
        messages,
        temperature: options?.temperature ?? 0.4,
        max_completion_tokens: options?.maxTokens ?? 4096,
        stream: false,
      }),
      signal: options?.signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error("Permintaan dibatalkan.");
    }
    throw new Error(
      "Tidak bisa terhubung ke API MiMo. Periksa koneksi internet, Base URL, atau kebijakan CORS jaringan Anda.",
    );
  }

  if (!response.ok) {
    let detail = "";
    try {
      detail = (await response.text()).slice(0, 300);
    } catch {
      detail = "";
    }
    const base = describeHttpError(response.status);
    throw new Error(detail.length > 0 ? `${base} ${detail}` : base);
  }

  const payload: unknown = await response.json();
  if (typeof payload !== "object" || payload === null) {
    throw new Error("Respons MiMo tidak dikenali.");
  }
  const choices = (payload as Record<string, unknown>)["choices"];
  if (!Array.isArray(choices) || choices.length === 0) {
    throw new Error("Respons MiMo tidak berisi pilihan jawaban.");
  }
  const first = choices[0];
  if (typeof first !== "object" || first === null) {
    throw new Error("Respons MiMo tidak berisi pilihan jawaban.");
  }
  const message = (first as Record<string, unknown>)["message"];
  if (typeof message !== "object" || message === null) {
    throw new Error("Respons MiMo tidak berisi pesan.");
  }
  const content = (message as Record<string, unknown>)["content"];
  if (typeof content !== "string" || content.trim().length === 0) {
    const reasoning = (message as Record<string, unknown>)["reasoning_content"];
    if (typeof reasoning === "string" && reasoning.length > 0) {
      throw new Error(
        "MiMo hanya mengembalikan isi reasoning tanpa jawaban (kehabisan token output). Coba lagi atau naikkan batas token.",
      );
    }
    throw new Error("MiMo mengembalikan jawaban kosong.");
  }
  const model = (payload as Record<string, unknown>)["model"];
  return {
    text: content,
    model: typeof model === "string" ? model : settings.model,
  };
}

export async function testAiConnection(settings: AiSettings): Promise<string> {
  const result = await callMimoChat(
    settings,
    [
      { role: "system", content: "You are a connectivity check." },
      { role: "user", content: "Balas satu kata: siap" },
    ],
    { maxTokens: 256, temperature: 0 },
  );
  return `Terhubung ke model ${result.model}.`;
}

export function maskApiKey(apiKey: string): string {
  const trimmed = apiKey.trim();
  if (trimmed.length === 0) {
    return "belum diisi";
  }
  if (trimmed.length <= 8) {
    return "••••••••";
  }
  return `${trimmed.slice(0, 4)}${"•".repeat(8)}${trimmed.slice(-3)}`;
}
