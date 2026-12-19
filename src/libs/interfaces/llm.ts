import type { LlmProvider } from "@/libs/types/llm";

export interface GrokLlmSettings {
  provider: "grok";
  baseUrl: string;
  model: string;
}

export interface UserLlmSettingsWrite {
  llmProvider: LlmProvider;
  llmBaseUrl: string;
  llmModel: string;
  encryptedLlmApiKey: string;
}
