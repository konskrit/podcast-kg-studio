import type { LLM_PROVIDERS } from "@/libs/constants/llm";
import type { GrokLlmSettings } from "@/libs/interfaces/llm";

export type LlmProvider = (typeof LLM_PROVIDERS)[number];

export type LlmSettings = GrokLlmSettings;
