/**
 * Persist user's preferred method for sorting Music > Artists in localStorage.
 * Defaults to "default" (Spotify's cursor-paginated order)
 *
 * also guards against `window` unavailable.
 */

export type ArtistSortMode = "default" | "alphabetical";

const STORAGE_KEY = "ipod-artist-sort";

export function getArtistSortMode(): ArtistSortMode {
  if (typeof window === "undefined") return "default";
  return localStorage.getItem(STORAGE_KEY) === "alphabetical"
    ? "alphabetical"
    : "default";
}

export function setArtistSortMode(mode: ArtistSortMode) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, mode);
}
