import type { TaskItem, Workflow, Workspace } from "../types/workflow";
import { taskStatusLabels, workflowTypeLabels } from "./labels";
import { sortedStages, summarizeTasks, summarizeWorkflow } from "./metrics";

function indentBlock(text: string, indent: string): string[] {
  return text.split("\n").map((line) => `${indent}${line}`);
}

function renderList(items: string[], marker = "-"): string[] {
  return items.map((item, index) =>
    marker === "1." ? `${index + 1}. ${item}` : `${marker} ${item}`,
  );
}

export function generateAgentPrompt(
  workspace: Workspace,
  workflow: Workflow,
  activeTask: TaskItem,
): string {
  const project = workspace.project;
  const stages = sortedStages(workflow);
  const orderedEntries = stages.flatMap((stage) =>
    stage.tasks.map((task) => ({ stage, task })),
  );
  const activeIndex = orderedEntries.findIndex((entry) => entry.task.id === activeTask.id);
  const activeStage =
    activeIndex >= 0 ? orderedEntries[activeIndex].stage : undefined;
  const entriesBefore =
    activeIndex >= 0 ? orderedEntries.slice(0, activeIndex) : orderedEntries;
  const handoffEntries = entriesBefore.filter(
    (entry) => entry.task.handoffNotes.trim().length > 0,
  );
  const summary = summarizeWorkflow(workflow);

  const lines: string[] = [];

  lines.push(`# Prompt Agent: ${activeTask.title}`);
  lines.push("");
  lines.push("## Peran");
  lines.push(
    `Anda bertindak sebagai ${activeStage ? activeStage.agentRole : "agent"} dalam workflow "${workflow.title}" (${workflowTypeLabels[workflow.type]}).`,
  );
  lines.push(
    "Kerjakan hanya tugas aktif di bawah ini, penuhi seluruh acceptance criteria, dan catat keputusan penting sebagai handoffNotes untuk sesi berikutnya.",
  );

  lines.push("");
  lines.push("## Konteks Proyek");
  lines.push(`- Proyek: ${project.name}`);
  if (project.description.trim().length > 0) {
    lines.push(`- Deskripsi: ${project.description}`);
  }
  if (project.techStack.length > 0) {
    lines.push(`- Tech stack: ${project.techStack.join(", ")}`);
  }
  if (project.repoContext.trim().length > 0) {
    lines.push("- Konteks repo:");
    lines.push(...indentBlock(project.repoContext, "  "));
  }
  if (project.globalRules.length > 0) {
    lines.push("");
    lines.push("### Aturan global (non-negotiable)");
    lines.push(...renderList(project.globalRules, "1."));
  }

  lines.push("");
  lines.push("## Tujuan Workflow");
  lines.push(workflow.objective);
  lines.push("");
  lines.push("### Non-goals (jangan dikerjakan)");
  lines.push(...renderList(workflow.nonGoals));
  lines.push("");
  lines.push("### Edge cases yang harus diantisipasi");
  lines.push(...renderList(workflow.edgeCases));

  lines.push("");
  lines.push("## Tugas Aktif");
  lines.push(`- Judul: ${activeTask.title}`);
  lines.push(`- Status saat ini: ${taskStatusLabels[activeTask.status]}`);
  lines.push(`- Deskripsi: ${activeTask.description}`);
  lines.push("- Target file:");
  if (activeTask.targetFiles.length === 0) {
    lines.push("  (belum ditentukan)");
  } else {
    lines.push(...renderList(activeTask.targetFiles).map((line) => `  ${line}`));
  }
  lines.push("- Acceptance criteria:");
  if (activeTask.acceptanceCriteria.length === 0) {
    lines.push("  (belum ditentukan)");
  } else {
    lines.push(
      ...activeTask.acceptanceCriteria.map(
        (criterion, index) => `  ${index + 1}. ${criterion}`,
      ),
    );
  }

  lines.push("");
  lines.push("## Progres Workflow");
  lines.push(
    `- Total ${summary.total} task: ${summary.done} selesai, ${summary.inProgress} sedang dikerjakan, ${summary.blocked} tertahan, ${summary.todo} todo.`,
  );
  for (const stage of stages) {
    const stageSummary = summarizeTasks(stage.tasks);
    lines.push(
      `- ${stage.name} (${stage.agentRole}): ${stageSummary.done}/${stageSummary.total} selesai.`,
    );
  }

  lines.push("");
  lines.push("### Handoff notes dari tugas sebelumnya");
  if (handoffEntries.length === 0) {
    lines.push("(belum ada catatan handoff)");
  } else {
    for (const entry of handoffEntries) {
      lines.push(`- [${entry.stage.name} / ${entry.task.title}]`);
      lines.push(...indentBlock(entry.task.handoffNotes, "  "));
    }
  }

  lines.push("");
  lines.push("### Handoff notes tugas aktif");
  if (activeTask.handoffNotes.trim().length === 0) {
    lines.push("(belum ada catatan)");
  } else {
    lines.push(activeTask.handoffNotes.trim());
  }

  lines.push("");
  lines.push("## Batasan Eksekusi");
  lines.push("- Jangan mengubah file di luar daftar target file tanpa alasan yang dicatat di handoffNotes.");
  lines.push("- Patuhi seluruh aturan global di atas.");
  lines.push(
    "- Jika acceptance criteria belum terpenuhi, jangan tandai tugas selesai; tulis kendalanya di handoffNotes.",
  );
  lines.push(
    "- Jangan mengerjakan bagian non-goals. Jika ada kebutuhan di luar scope, catat sebagai pertanyaan, bukan dieksekusi.",
  );

  return lines.join("\n");
}
