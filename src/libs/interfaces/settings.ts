import type { SettingsErrorKey } from "@/libs/types/settings";

export interface SettingsFormState {
  errorKey?: SettingsErrorKey;
  saved?: boolean;
}
