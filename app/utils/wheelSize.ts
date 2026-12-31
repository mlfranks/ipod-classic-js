/**
 * Persist user's preferred click wheel scale in localStorage. 
 * Mirrors to `document.documentElement.dataset.wheelSize`.
 */
export type WheelSize = "small" | "default" | "large";

const STORAGE_KEY = "ipod-wheel-size";

export function getWheelSize(): WheelSize {
  if (typeof window === "undefined") return "default";
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved === "small" || saved === "large" ? saved : "default";
}

export function setWheelSize(size: WheelSize) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, size);
  document.documentElement.dataset.wheelSize = size;
}
