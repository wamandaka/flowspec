import type {
  ChatMessage,
  GeneratedStage,
  GeneratedTask,
  GeneratedWorkflow,
} from "../types/ai";
import type { Project, TaskItem, Workflow } from "../types/workflow";
import { WORKFLOW_TYPES } from "../types/workflow";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readText(record: Record<string, unknown>, field: string): string {
  const value = record[field];
  if (typeof value !== "string") {
    throw new Error(`Field "${field}" pada hasil AI harus berupa teks.`);
  }
  return value.trim();
}

function readTextList(record: Record<string, unknown>, field: string): string[] {
  const value = record[field];
  if (!Array.isArray(value)) {
    return [];
  }
  return value
    .filter((entry): entry is string => typeof entry === "string")
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 0);
}

function readGeneratedTask(value: unknown): GeneratedTask {
  if (!isRecord(value)) {
    throw new Error("Setiap task hasil AI harus berupa objek.");
  }
  return {
    title: readText(value, "title"),
    description: readText(value, "description"),
    targetFiles: readTextList(value, "targetFiles"),
    acceptanceCriteria: readTextList(value, "acceptanceCriteria"),
  };
}

function readGeneratedStage(value: unknown): GeneratedStage {
  if (!isRecord(value)) {
    throw new Error("Setiap tahap hasil AI harus berupa objek.");
  }
  const tasks = value["tasks"];
  if (!Array.isArray(tasks)) {
    throw new Error('Field "tasks" pada tahap hasil AI harus berupa daftar.');
  }
  return {
    name: readText(value, "name"),
    agentRole: readText(value, "agentRole"),
    tasks: tasks.map(readGeneratedTask),
  };
}

export function extractJsonObject(raw: string): string {
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1] : raw;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start < 0 || end <= start) {
    throw new Error("Hasil AI tidak berisi JSON workflow yang valid.");
  }
  return candidate.slice(start, end + 1);
}

export function parseGeneratedWorkflow(raw: string): GeneratedWorkflow {
  let parsed: unknown;
  try {
    parsed = JSON.parse(extractJsonObject(raw));
  } catch {
    throw new Error("Hasil AI bukan JSON workflow yang valid. Coba generate ulang.");
  }
  if (!isRecord(parsed)) {
    throw new Error("Struktur workflow hasil AI tidak dikenali.");
  }
  const typeValue = parsed["type"];
  const type = WORKFLOW_TYPES.find((option) => option === typeValue);
  if (!type) {
    throw new Error('Field "type" hasil AI harus feature, bugfix, atau refactor.');
  }
  const stagesValue = parsed["stages"];
  if (!Array.isArray(stagesValue) || stagesValue.length === 0) {
    throw new Error("Hasil AI tidak berisi tahap workflow.");
  }
  const workflow: GeneratedWorkflow = {
    title: readText(parsed, "title"),
    type,
    objective: readText(parsed, "objective"),
    nonGoals: readTextList(parsed, "nonGoals"),
    edgeCases: readTextList(parsed, "edgeCases"),
    stages: stagesValue.map(readGeneratedStage),
  };
  if (workflow.title.length === 0) {
    throw new Error("Hasil AI tidak berisi judul workflow.");
  }
  if (workflow.stages.every((stage) => stage.tasks.length === 0)) {
    throw new Error("Hasil AI tidak berisi task sama sekali.");
  }
  return workflow;
}

export function buildWorkflowGenerationMessages(
  idea: string,
  project: Project,
): ChatMessage[] {
  const system = [
    "Anda adalah MiMo, perancang rencana kerja software yang disiplin.",
    "Tugas Anda: mengubah ide aplikasi menjadi satu workflow implementasi yang konkret.",
    "Hasilkan HANYA objek JSON valid tanpa teks lain, tanpa markdown fence.",
    "Skema JSON wajib persis seperti ini:",
    "{",
    '  "title": "judul workflow singkat",',
    '  "type": "feature" | "bugfix" | "refactor",',
    '  "objective": "tujuan workflow 1-3 kalimat",',
    '  "nonGoals": ["batasan yang TIDAK dikerjakan"],',
    '  "edgeCases": ["edge case penting yang harus diantisipasi"],',
    '  "stages": [',
    "    {",
    '      "name": "nama tahap",',
    '      "agentRole": "peran agent, misal Backend Engineer",',
    '      "tasks": [',
    "        {",
    '          "title": "judul task",',
    '          "description": "deskripsi task 1-2 kalimat",',
    '          "targetFiles": ["path/file.ts"],',
    '          "acceptanceCriteria": ["kriteria penerimaan yang bisa diuji"]',
    "        }",
    "      ]",
    "    }",
    "  ]",
    "}",
    "Aturan:",
    "- Buat 3 sampai 4 tahap, setiap tahap berisi 2 sampai 4 task.",
    "- Setiap task wajib punya minimal 1 acceptance criteria yang terukur.",
    "- targetFiles harus path yang masuk akal untuk tech stack proyek.",
    "- Semua teks memakai bahasa Indonesia yang jelas dan teknis.",
    "- Jangan mengarang statistik, testimoni, atau klaim performa.",
  ].join("\n");

  const user = [`Ide aplikasi: ${idea}`, "", `Proyek aktif: ${project.name}`];
  if (project.description.trim().length > 0) {
    user.push(`Deskripsi proyek: ${project.description}`);
  }
  if (project.techStack.length > 0) {
    user.push(`Tech stack: ${project.techStack.join(", ")}`);
  }
  if (project.repoContext.trim().length > 0) {
    user.push(`Konteks repo: ${project.repoContext}`);
  }
  if (project.globalRules.length > 0) {
    user.push("Aturan global yang harus dipatuhi:");
    user.push(...project.globalRules.map((rule, index) => `${index + 1}. ${rule}`));
  }

  return [
    { role: "system", content: system },
    { role: "user", content: user.join("\n") },
  ];
}

export function buildPromptEnhanceMessages(
  project: Project,
  workflow: Workflow,
  activeTask: TaskItem,
  draftPrompt: string,
): ChatMessage[] {
  const system = [
    "Anda adalah MiMo, penyusun prompt untuk AI coding agent.",
    "Terima draft prompt terstruktur lalu hasilkan versi final yang lebih tajam dan siap dieksekusi.",
    "Pertahankan seluruh fakta dari draft: nama file, aturan global, acceptance criteria, dan handoff notes.",
    "Jangan menambah fakta baru yang tidak ada di draft.",
    "Hasilkan HANYA teks prompt final dalam markdown, tanpa komentar tambahan.",
    "Gunakan bahasa Indonesia yang jelas dan teknis.",
  ].join("\n");

  const user = [
    `Proyek: ${project.name}`,
    `Workflow: ${workflow.title}`,
    `Tugas aktif: ${activeTask.title}`,
    "",
    "Draft prompt:",
    draftPrompt,
  ].join("\n");

  return [
    { role: "system", content: system },
    { role: "user", content: user },
  ];
}

export function buildPrdEnhanceMessages(
  project: Project,
  workflow: Workflow,
  draftPrd: string,
): ChatMessage[] {
  const system = [
    "Anda adalah MiMo, penulis dokumen PRD untuk tim engineering.",
    "Terima draft PRD markdown lalu hasilkan versi final yang lebih lengkap dan siap ditinjau.",
    "Pertahankan struktur bagian yang ada dan seluruh fakta dari draft.",
    "Jangan mengarang angka, statistik, atau klaim yang tidak ada di draft.",
    "Hasilkan HANYA dokumen markdown final, tanpa komentar tambahan.",
    "Gunakan bahasa Indonesia yang jelas dan teknis.",
  ].join("\n");

  const user = [
    `Proyek: ${project.name}`,
    `Workflow: ${workflow.title}`,
    "",
    "Draft PRD:",
    draftPrd,
  ].join("\n");

  return [
    { role: "system", content: system },
    { role: "user", content: user },
  ];
}
