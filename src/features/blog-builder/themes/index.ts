export interface ThemePreset {
  id: string;
  name: string;
  description: string;
  colors: { background: string; surface: string; text: string; accent: string };
}

export const THEME_PRESETS: ThemePreset[] = [
  { id: "editorial", name: "Editorial", description: "Publication-style layout with a featured guide.", colors: { background: "#f7f5f2", surface: "#fff", text: "#171717", accent: "#0f766e" } },
  { id: "magazine", name: "Magazine", description: "Image-first cards for a lively topic hub.", colors: { background: "#f3f1ec", surface: "#fff", text: "#171717", accent: "#ea580c" } },
  { id: "minimal", name: "Minimal Reader", description: "Quiet, typography-first reading experience.", colors: { background: "#fff", surface: "#fff", text: "#0a0a0a", accent: "#2563eb" } },
  { id: "authority", name: "Authority", description: "Trust-focused review layout with clear CTAs.", colors: { background: "#f8fafc", surface: "#fff", text: "#0f172a", accent: "#0369a1" } },
];

export function getTheme(id: string | null | undefined): ThemePreset {
  return THEME_PRESETS.find((theme) => theme.id === id) ?? THEME_PRESETS[0];
}

