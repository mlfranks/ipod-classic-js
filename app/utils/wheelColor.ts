/**
 * Persist click wheel color choice in localStorage.
 * Mirrors it to `document.documentElement.dataset.wheelColor`.
 */
export type WheelColor =
  | "theme"
  | "white"
  | "black"
  | "purple"
  | "blue"
  | "green"
  | "yellow"
  | "orange"
  | "pink"
  | "red";

export const WHEEL_COLORS: readonly WheelColor[] = [
  "theme",
  "white",
  "black",
  "purple",
  "blue",
  "green",
  "yellow",
  "orange",
  "pink",
  "red",
];

const STORAGE_KEY = "ipod-wheel-color";

export function getWheelColor(): WheelColor {
  if (typeof window === "undefined") return "theme";
  const saved = localStorage.getItem(STORAGE_KEY) as WheelColor | null;
  return saved && WHEEL_COLORS.includes(saved) ? saved : "theme";
}

export function setWheelColor(color: WheelColor) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, color);
  if (color === "theme") {
    delete document.documentElement.dataset.wheelColor;
  } else {
    document.documentElement.dataset.wheelColor = color;
  }
}
