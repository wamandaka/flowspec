import type { TaskItem, Workflow, WorkflowStage, Workspace } from "../types/workflow";
import { taskStatusLabels, workflowTypeLabels } from "./labels";
import { sortedStages, summarizeWorkflow } from "./metrics";

function renderList(items: string[], marker = "-"): string[] {
  return items.map((item, index) =>
    marker === "1." ? `${index + 1}. ${item}` : `${marker} ${item}`,
  );
}

function renderTask(task: TaskItem): string[] {
  const lines: string[] = [];
  lines.push(
    `- **${task.title}** (status: ${taskStatusLabels[task.status]})`,
  );
  lines.push(`  - Deskripsi: ${task.description}`);
  if (task.targetFiles.length > 0) {
    lines.push(`  - Target file: ${task.targetFiles.map((file) => `\`${file}\``).join(", ")}`);
  }
  if (task.acceptanceCriteria.length > 0) {
    lines.push("  - Acceptance criteria:");
    lines.push(
      ...task.acceptanceCriteria.map(
        (criterion, index) => `    ${index + 1}. ${criterion}`,
      ),
    );
  }
  if (task.handoffNotes.trim().length > 0) {
    lines.push("  - Handoff notes:");
    lines.push(
      ...task.handoffNotes
        .split("\n")
        .map((row) => `    ${row}`),
    );
  }
  return lines;
}

function renderStage(stage: WorkflowStage, index: number): string[] {
  const lines: string[] = [];
  lines.push(`### Tahap ${index + 1}. ${stage.name}`);
  lines.push(`- Peran agent: ${stage.agentRole}`);
  if (stage.tasks.length === 0) {
    lines.push("- Belum ada task pada tahap ini.");
    return lines;
  }
  for (const task of stage.tasks) {
    lines.push(...renderTask(task));
  }
  return lines;
}

export function generatePRD(workspace: Workspace, workflow: Workflow): string {
  const project = workspace.project;
  const stages = sortedStages(workflow);
  const summary = summarizeWorkflow(workflow);
  const lines: string[] = [];

  lines.push(`# PRD: ${workflow.title}`);
  lines.push("");
  lines.push(
    "> Dokumen ini disusun otomatis oleh FlowSpec dari data workflow. Perubahan data akan langsung tercermin di sini.",
  );

  lines.push("");
  lines.push("## 1. Ringkasan & Tujuan");
  lines.push(`- Proyek: ${project.name}`);
  if (project.description.trim().length > 0) {
    lines.push(`- Deskripsi proyek: ${project.description}`);
  }
  lines.push(`- Tipe workflow: ${workflowTypeLabels[workflow.type]}`);
  lines.push(
    `- Progres: ${summary.done} dari ${summary.total} task selesai (${summary.percent}%).`,
  );
  lines.push("");
  lines.push("**Tujuan**");
  lines.push("");
  lines.push(workflow.objective);

  lines.push("");
  lines.push("## 2. Tech Stack & Konteks");
  if (project.techStack.length > 0) {
    lines.push("### Tech stack");
    lines.push(...renderList(project.techStack));
    lines.push("");
  }
  if (project.repoContext.trim().length > 0) {
    lines.push("### Konteks repo");
    lines.push("");
    lines.push(project.repoContext);
    lines.push("");
  }
  if (project.globalRules.length > 0) {
    lines.push("### Aturan global (non-negotiable)");
    lines.push(...renderList(project.globalRules, "1."));
    lines.push("");
  }

  lines.push("");
  lines.push("## 3. Scope & Non-Goals");
  lines.push("### Dalam scope");
  lines.push(workflow.objective);
  lines.push("");
  lines.push(...renderList(stages.map((stage, index) => `Tahap ${index + 1}: ${stage.name}`)));
  lines.push("");
  lines.push("### Non-goals");
  lines.push(...renderList(workflow.nonGoals));

  lines.push("");
  lines.push("## 4. Rincian Tahapan & Status Task");
  if (stages.length === 0) {
    lines.push("Belum ada tahap yang didefinisikan.");
  } else {
    for (const [index, stage] of stages.entries()) {
      lines.push(...renderStage(stage, index));
      lines.push("");
    }
    if (lines[lines.length - 1] === "") {
      lines.pop();
    }
  }

  lines.push("");
  lines.push("## 5. Edge Cases");
  if (workflow.edgeCases.length === 0) {
    lines.push("Belum ada edge case yang dicatat.");
  } else {
    lines.push(...renderList(workflow.edgeCases));
  }

  lines.push("");
  lines.push("## 6. Acceptance Criteria");
  const tasks = stages.flatMap((stage) => stage.tasks);
  if (tasks.length === 0) {
    lines.push("Belum ada acceptance criteria yang didefinisikan.");
  } else {
    for (const task of tasks) {
      lines.push(`### ${task.title}`);
      if (task.acceptanceCriteria.length === 0) {
        lines.push("Belum ada acceptance criteria untuk task ini.");
      } else {
        lines.push(...renderList(task.acceptanceCriteria, "1."));
      }
      lines.push("");
    }
    if (lines[lines.length - 1] === "") {
      lines.pop();
    }
  }

  return lines.join("\n");
}
