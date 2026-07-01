import { parseYear, type SearchResultItem, type TitleDetails } from "./media-types";

const TMDB_BASE = "https://api.themoviedb.org/3";
const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p/w500";

interface TmdbSearchResult {
  id: number;
  media_type: "movie" | "tv" | "person";
  title?: string;
  name?: string;
  release_date?: string;
  first_air_date?: string;
  poster_path: string | null;
}

interface TmdbCrewMember {
  job: string;
  name: string;
}

interface TmdbCreator {
  name: string;
}

interface TmdbGenre {
  name: string;
}

function apiKey(): string {
  const key = process.env.TMDB_API_KEY;
  if (!key) throw new Error("TMDB_API_KEY is not set");
  return key;
}

function posterUrl(path: string | null): string | null {
  return path ? `${TMDB_IMAGE_BASE}${path}` : null;
}

async function tmdbFetch<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(`${TMDB_BASE}${path}`);
  url.searchParams.set("api_key", apiKey());
  url.searchParams.set("language", "it-IT");
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`TMDB request failed: ${res.status}`);
  return res.json();
}

export async function searchMoviesAndTv(query: string): Promise<SearchResultItem[]> {
  const data = await tmdbFetch<{ results: TmdbSearchResult[] }>("/search/multi", {
    query,
    include_adult: "false",
  });

  return data.results
    .filter((r) => r.media_type === "movie" || r.media_type === "tv")
    .map((r) => ({
      sourceId: String(r.id),
      mediaType: r.media_type as "movie" | "tv",
      title: (r.media_type === "movie" ? r.title : r.name) ?? "",
      releaseYear: parseYear(r.media_type === "movie" ? r.release_date : r.first_air_date),
      posterUrl: posterUrl(r.poster_path),
    }));
}

export async function getMovieDetails(id: string): Promise<TitleDetails> {
  const data = await tmdbFetch<{
    id: number;
    title: string;
    release_date: string;
    poster_path: string | null;
    overview: string;
    genres: TmdbGenre[];
    runtime: number | null;
    credits: { crew: TmdbCrewMember[] };
  }>(`/movie/${id}`, { append_to_response: "credits" });

  const director =
    data.credits.crew
      .filter((c) => c.job === "Director")
      .map((c) => c.name)
      .join(", ") || null;

  return {
    sourceId: String(data.id),
    mediaType: "movie",
    source: "tmdb",
    title: data.title,
    releaseYear: parseYear(data.release_date),
    posterUrl: posterUrl(data.poster_path),
    synopsis: data.overview || null,
    genres: data.genres.map((g) => g.name),
    director,
    runtimeMinutes: data.runtime || null,
    platforms: null,
    developer: null,
  };
}

export async function getTvDetails(id: string): Promise<TitleDetails> {
  const data = await tmdbFetch<{
    id: number;
    name: string;
    first_air_date: string;
    poster_path: string | null;
    overview: string;
    genres: TmdbGenre[];
    episode_run_time: number[];
    created_by: TmdbCreator[];
  }>(`/tv/${id}`, { append_to_response: "credits" });

  const creators = data.created_by.map((c) => c.name).join(", ") || null;
  const runtime = data.episode_run_time.length > 0 ? data.episode_run_time[0] : null;

  return {
    sourceId: String(data.id),
    mediaType: "tv",
    source: "tmdb",
    title: data.name,
    releaseYear: parseYear(data.first_air_date),
    posterUrl: posterUrl(data.poster_path),
    synopsis: data.overview || null,
    genres: data.genres.map((g) => g.name),
    director: creators,
    runtimeMinutes: runtime,
    platforms: null,
    developer: null,
  };
}
