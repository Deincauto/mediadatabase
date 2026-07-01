import { parseYear, type SearchResultItem, type TitleDetails } from "./media-types";

const RAWG_BASE = "https://api.rawg.io/api";

interface RawgSearchResult {
  id: number;
  name: string;
  released: string | null;
  background_image: string | null;
}

interface RawgGenre {
  name: string;
}

interface RawgPlatformEntry {
  platform: { name: string };
}

interface RawgDeveloper {
  name: string;
}

function apiKey(): string {
  const key = process.env.RAWG_API_KEY;
  if (!key) throw new Error("RAWG_API_KEY is not set");
  return key;
}

async function rawgFetch<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(`${RAWG_BASE}${path}`);
  url.searchParams.set("key", apiKey());
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`RAWG request failed: ${res.status}`);
  return res.json();
}

export async function searchGames(query: string): Promise<SearchResultItem[]> {
  const data = await rawgFetch<{ results: RawgSearchResult[] }>("/games", {
    search: query,
    page_size: "20",
  });

  return data.results.map((r) => ({
    sourceId: String(r.id),
    mediaType: "game" as const,
    title: r.name,
    releaseYear: parseYear(r.released),
    posterUrl: r.background_image,
  }));
}

export async function getGameDetails(id: string): Promise<TitleDetails> {
  const data = await rawgFetch<{
    id: number;
    name: string;
    released: string | null;
    background_image: string | null;
    description_raw: string;
    genres: RawgGenre[];
    platforms: RawgPlatformEntry[] | null;
    developers: RawgDeveloper[];
  }>(`/games/${id}`);

  return {
    sourceId: String(data.id),
    mediaType: "game",
    source: "rawg",
    title: data.name,
    releaseYear: parseYear(data.released),
    posterUrl: data.background_image,
    synopsis: data.description_raw || null,
    genres: data.genres.map((g) => g.name),
    director: null,
    runtimeMinutes: null,
    platforms: (data.platforms ?? []).map((p) => p.platform.name),
    developer: data.developers.map((d) => d.name).join(", ") || null,
  };
}
