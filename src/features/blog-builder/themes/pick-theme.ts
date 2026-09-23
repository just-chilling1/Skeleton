import { THEME_PRESETS } from "./index";

export function pickThemeForSite(seed = "") {
  const index = Math.abs([...seed].reduce((total, character) => total + character.charCodeAt(0), 0)) % THEME_PRESETS.length;
  return THEME_PRESETS[index].id;
}

