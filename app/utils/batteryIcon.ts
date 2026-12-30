/**
 * Persist whether battery indicator is shown in status bar. 
 * Mirrors to `document.documentElement.dataset.battery`
 */
const STORAGE_KEY = "ipod-show-battery";

export function getShowBattery(): boolean {
  if (typeof window === "undefined") return true;
  return localStorage.getItem(STORAGE_KEY) !== "false";
}

export function setShowBattery(show: boolean) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, String(show));
  document.documentElement.dataset.battery = show ? "show" : "hide";
}
