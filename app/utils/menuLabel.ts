/**
 * Persist a custom click-wheel top button label in localStorage and notifies
 * listeners so ClickWheel updates immediately when changed in Settings.
 */
const STORAGE_KEY = "ipod-menu-label";
export const DEFAULT_MENU_LABEL = "MENU";
export const MENU_LABEL_CHANGE_EVENT = "ipod:menu-label-change";

export function getMenuLabel(): string {
  if (typeof window === "undefined") return DEFAULT_MENU_LABEL;
  const saved = localStorage.getItem(STORAGE_KEY)?.trim();
  return saved || DEFAULT_MENU_LABEL;
}

export function setMenuLabel(label: string) {
  if (typeof window === "undefined") return;
  const next = label.trim() || DEFAULT_MENU_LABEL;
  localStorage.setItem(STORAGE_KEY, next);
  window.dispatchEvent(new CustomEvent(MENU_LABEL_CHANGE_EVENT, { detail: next }));
}
