import { getTheme } from "./index";

export function resolveTheme(theme: string | null | undefined) {
  return getTheme(theme);
}

