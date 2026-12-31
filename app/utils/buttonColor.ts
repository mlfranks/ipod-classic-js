import { ShellColor } from "@/utils/shellColor";

/**
 * Persist the click-wheel centre button color in localStorage.
 * - "shell": matches the active shell color (falling back to Device Theme if shell is "theme")
 * - "theme": always uses the active Device Theme
 */
export type ButtonColor = "shell" | ShellColor;

const BUTTON_COLORS: readonly ButtonColor[] = [
  "shell",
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

const STORAGE_KEY = "ipod-center-button-color";

export function getButtonColor(): ButtonColor {
  if (typeof window === "undefined") return "shell";
  const saved = localStorage.getItem(STORAGE_KEY) as ButtonColor | null;
  return saved && BUTTON_COLORS.includes(saved) ? saved : "shell";
}

export function setButtonColor(color: ButtonColor) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, color);
  if (color === "theme") {
    delete document.documentElement.dataset.centerButton;
  } else {
    document.documentElement.dataset.centerButton = color;
  }
}
