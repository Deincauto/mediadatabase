import type { MediaType } from "./database.types";

export interface SearchResultItem {
  sourceId: string;
  mediaType: MediaType;
  title: string;
  releaseYear: number | null;
  posterUrl: string | null;
}

export interface TitleDetails {
  sourceId: string;
  mediaType: MediaType;
  source: "tmdb" | "rawg";
  title: string;
  releaseYear: number | null;
  posterUrl: string | null;
  synopsis: string | null;
  genres: string[];
  director: string | null;
  runtimeMinutes: number | null;
  platforms: string[] | null;
  developer: string | null;
}

export function parseYear(dateStr: string | null | undefined): number | null {
  if (!dateStr) return null;
  const year = parseInt(dateStr.slice(0, 4), 10);
  return Number.isFinite(year) ? year : null;
}
