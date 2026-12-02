export interface AiSettings {
  apiKey: string;
  baseUrl: string;
  model: string;
}

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface GeneratedTask {
  title: string;
  description: string;
  targetFiles: string[];
  acceptanceCriteria: string[];
}

export interface GeneratedStage {
  name: string;
  agentRole: string;
  tasks: GeneratedTask[];
}

export interface GeneratedWorkflow {
  title: string;
  type: "feature" | "bugfix" | "refactor";
  objective: string;
  nonGoals: string[];
  edgeCases: string[];
  stages: GeneratedStage[];
}
