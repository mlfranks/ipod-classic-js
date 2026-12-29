/**
 * Persist user's menu selection highlight colour in localStorage
 * and mirrors it to `document.documentElement.dataset.highlight`.
 */
export type HighlightColor = "blue" | "red" | "green";

const STORAGE_KEY = "ipod-highlight-color";

export function getHighlightColor(): HighlightColor {
  if (typeof window === "undefined") return "blue";
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved === "red" || saved === "green" ? saved : "blue";
}

export function setHighlightColor(color: HighlightColor) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, color);
  document.documentElement.dataset.highlight = color;
}
