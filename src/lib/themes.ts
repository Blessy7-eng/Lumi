export type ThemeId = "pink" | "dark" | "minimal" | "lofi";

export const THEMES: { id: ThemeId; label: string; emoji: string; swatch: string }[] = [
  { id: "pink", label: "Cute", emoji: "🌸", swatch: "linear-gradient(135deg,#D94496,#FFB6C1)" },
  { id: "lofi", label: "Lofi", emoji: "🪻", swatch: "linear-gradient(135deg,#674AB3,#B6A3E8)" },
  { id: "dark", label: "Night", emoji: "🌙", swatch: "linear-gradient(135deg,#1E1F26,#D94496)" },
  { id: "minimal", label: "Minimal", emoji: "◻︎", swatch: "linear-gradient(135deg,#0a0a0a,#9a9a9a)" },
];

const KEY = "lumi.theme";

export function getStoredTheme(): ThemeId {
  if (typeof window === "undefined") return "pink";
  return (localStorage.getItem(KEY) as ThemeId) || "pink";
}

export function applyTheme(id: ThemeId) {
  document.documentElement.setAttribute("data-theme", id);
  localStorage.setItem(KEY, id);
}
