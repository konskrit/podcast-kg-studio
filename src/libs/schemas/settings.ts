import { z } from "zod";

const optionalApiKey = z
  .string()
  .trim()
  .max(512)
  .optional()
  .transform((value) => (value && value.length > 0 ? value : undefined));

export const grokLlmSettingsSchema = z.object({
  llmProvider: z.literal("grok"),
  llmBaseUrl: z.url(),
  llmModel: z.string().trim().min(1).max(80),
  llmApiKey: optionalApiKey,
});
