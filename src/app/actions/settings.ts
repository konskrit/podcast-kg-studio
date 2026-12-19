"use server";

import { hasLocale, type Locale } from "next-intl";

import { auth } from "@/auth";
import { redirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { prisma } from "@/libs/db";
import type { GrokLlmSettings, UserLlmSettingsWrite } from "@/libs/interfaces/llm";
import type { SettingsFormState } from "@/libs/interfaces/settings";
import type { LlmSettings } from "@/libs/types/llm";
import { grokLlmSettingsSchema } from "@/libs/schemas/settings";
import { formString } from "@/libs/utils/form";
import { encryptSecret } from "@/libs/utils/secret-crypto";

function resolveLocale(locale: string): Locale {
  return hasLocale(routing.locales, locale) ? locale : routing.defaultLocale;
}

function toUserLlmSettingsWrite(
  settings: LlmSettings,
  encryptedLlmApiKey: string,
): UserLlmSettingsWrite {
  switch (settings.provider) {
    case "grok":
      return {
        llmProvider: settings.provider,
        llmBaseUrl: settings.baseUrl,
        llmModel: settings.model,
        encryptedLlmApiKey,
      };
  }
}

export async function saveLlmSettingsAction(
  locale: string,
  _prev: SettingsFormState,
  formData: FormData,
): Promise<SettingsFormState> {
  const resolvedLocale = resolveLocale(locale);
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    redirect({ href: "/login", locale: resolvedLocale });
    return { errorKey: "unauthorized" };
  }

  const parsed = grokLlmSettingsSchema.safeParse({
    llmProvider: formString(formData.get("llmProvider")),
    llmBaseUrl: formString(formData.get("llmBaseUrl")),
    llmModel: formString(formData.get("llmModel")),
    llmApiKey: formString(formData.get("llmApiKey")),
  });

  if (!parsed.success) {
    return { errorKey: "invalidInput" };
  }

  const settings: GrokLlmSettings = {
    provider: parsed.data.llmProvider,
    baseUrl: parsed.data.llmBaseUrl,
    model: parsed.data.llmModel,
  };

  try {
    const existing = await prisma.userSettings.findUnique({
      where: { userId },
      select: { encryptedLlmApiKey: true },
    });

    const encryptedLlmApiKey = parsed.data.llmApiKey
      ? encryptSecret(parsed.data.llmApiKey, `${userId}:llm`)
      : existing?.encryptedLlmApiKey;

    if (!encryptedLlmApiKey) {
      return { errorKey: "keyRequired" };
    }

    const data = toUserLlmSettingsWrite(settings, encryptedLlmApiKey);

    await prisma.userSettings.upsert({
      where: { userId },
      create: { userId, ...data },
      update: data,
    });
  } catch (error) {
    console.error("saveLlmSettingsAction failed", error);
    return { errorKey: "saveFailed" };
  }

  return { saved: true };
}
