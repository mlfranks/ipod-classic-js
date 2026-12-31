/**
 * Persist user's shell colour selection in localStorage.
 * Mirrors to `document.documentElement.dataset.shellColor`.
 */
export type ShellColor =
  | "theme"
  | "silver"
  | "black"
  | "purple"
  | "blue"
  | "green"
  | "yellow"
  | "orange"
  | "pink"
  | "red";

const SHELL_COLORS: readonly ShellColor[] = [
  "theme",
  "silver",
  "black",
  "purple",
  "blue",
  "green",
  "yellow",
  "orange",
  "pink",
  "red",
];

const STORAGE_KEY = "ipod-shell-color";

export function getShellColor(): ShellColor {
  if (typeof window === "undefined") return "theme";
  const saved = localStorage.getItem(STORAGE_KEY) as ShellColor | null;
  return saved && SHELL_COLORS.includes(saved) ? saved : "theme";
}

export function setShellColor(color: ShellColor) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, color);
  if (color === "theme") {
    // delete dataset.shellColor when "theme" chosen to hand control back to Device Theme
    delete document.documentElement.dataset.shellColor;
  } else {
    document.documentElement.dataset.shellColor = color;
  }
}
