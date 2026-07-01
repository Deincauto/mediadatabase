"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { supabase } from "@/lib/supabase";
import type { TitleInsert, WatchStatus } from "@/lib/database.types";
import type { SearchResultItem, TitleDetails } from "@/lib/media-types";
import { STATUS_LABELS, STATUS_ORDER } from "@/lib/labels";

type Category = "movie_tv" | "game";

export default function AddTitleFlow() {
  const router = useRouter();
  const [category, setCategory] = useState<Category>("movie_tv");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const [selected, setSelected] = useState<TitleDetails | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const [status, setStatus] = useState<WatchStatus>("to_consume");
  const [rating, setRating] = useState("");
  const [notes, setNotes] = useState("");
  const [completedAt, setCompletedAt] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (query.trim().length < 2) {
      return;
    }
    const timeout = setTimeout(async () => {
      setSearching(true);
      setSearchError(null);
      try {
        const res = await fetch(
          `/api/search?type=${category}&query=${encodeURIComponent(query)}`
        );
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Errore di ricerca");
        setResults(data.results ?? []);
      } catch {
        setSearchError("Ricerca fallita. Riprova.");
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 400);
    return () => clearTimeout(timeout);
  }, [query, category]);

  const visibleResults = query.trim().length < 2 ? [] : results;

  async function selectResult(item: SearchResultItem) {
    setLoadingDetails(true);
    setSearchError(null);
    try {
      const res = await fetch(`/api/details?type=${item.mediaType}&id=${item.sourceId}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Errore nel recupero dei dettagli");
      setSelected(data);
    } catch {
      setSearchError("Impossibile recuperare i dettagli. Riprova.");
    } finally {
      setLoadingDetails(false);
    }
  }

  function reset() {
    setSelected(null);
    setStatus("to_consume");
    setRating("");
    setNotes("");
    setCompletedAt("");
    setSaveError(null);
  }

  async function handleSave() {
    if (!selected) return;
    setSaving(true);
    setSaveError(null);

    const payload: TitleInsert = {
      media_type: selected.mediaType,
      source: selected.source,
      source_id: selected.sourceId,
      title: selected.title,
      release_year: selected.releaseYear,
      poster_url: selected.posterUrl,
      synopsis: selected.synopsis,
      genres: selected.genres,
      director: selected.director,
      runtime_minutes: selected.runtimeMinutes,
      platforms: selected.platforms,
      developer: selected.developer,
      status,
      rating: rating ? Number(rating) : null,
      notes: notes || null,
      completed_at: completedAt || null,
    };

    const { data, error } = await supabase.from("titles").insert(payload).select().single();

    if (error) {
      setSaveError(error.message);
      setSaving(false);
      return;
    }

    router.push(`/title/${data.id}`);
    router.refresh();
  }

  if (selected) {
    return (
      <div className="flex flex-col gap-4">
        <button
          type="button"
          onClick={reset}
          className="self-start text-sm text-indigo-600 hover:underline dark:text-indigo-400"
        >
          ← Cambia titolo
        </button>

        <div className="flex gap-4 rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
          <div className="relative h-36 w-24 shrink-0 overflow-hidden rounded-lg bg-neutral-100 dark:bg-neutral-800">
            {selected.posterUrl && (
              <Image src={selected.posterUrl} alt={selected.title} fill className="object-cover" />
            )}
          </div>
          <div className="flex flex-col gap-1 text-sm">
            <p className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
              {selected.title}
            </p>
            <p className="text-neutral-500 dark:text-neutral-400">
              {selected.releaseYear ?? "Anno sconosciuto"}
            </p>
            {selected.genres.length > 0 && (
              <p className="text-neutral-500 dark:text-neutral-400">{selected.genres.join(", ")}</p>
            )}
            {selected.director && (
              <p className="text-neutral-500 dark:text-neutral-400">Regia: {selected.director}</p>
            )}
            {selected.runtimeMinutes && (
              <p className="text-neutral-500 dark:text-neutral-400">{selected.runtimeMinutes} min</p>
            )}
            {selected.developer && (
              <p className="text-neutral-500 dark:text-neutral-400">
                Sviluppatore: {selected.developer}
              </p>
            )}
            {selected.platforms && selected.platforms.length > 0 && (
              <p className="text-neutral-500 dark:text-neutral-400">{selected.platforms.join(", ")}</p>
            )}
          </div>
        </div>

        {selected.synopsis && (
          <p className="line-clamp-4 text-sm text-neutral-600 dark:text-neutral-400">
            {selected.synopsis}
          </p>
        )}

        <div className="flex flex-col gap-3 rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
          <label className="flex flex-col gap-1 text-sm text-neutral-700 dark:text-neutral-300">
            Stato
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as WatchStatus)}
              className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-neutral-900 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
            >
              {STATUS_ORDER.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABELS[s]}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 text-sm text-neutral-700 dark:text-neutral-300">
            Voto (1-10, opzionale)
            <input
              type="number"
              min={1}
              max={10}
              value={rating}
              onChange={(e) => setRating(e.target.value)}
              className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-neutral-900 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
            />
          </label>

          <label className="flex flex-col gap-1 text-sm text-neutral-700 dark:text-neutral-300">
            Note (opzionale)
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-neutral-900 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
            />
          </label>

          <label className="flex flex-col gap-1 text-sm text-neutral-700 dark:text-neutral-300">
            Data di completamento (opzionale)
            <input
              type="date"
              value={completedAt}
              onChange={(e) => setCompletedAt(e.target.value)}
              className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-neutral-900 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
            />
          </label>

          {saveError && <p className="text-sm text-red-600 dark:text-red-400">{saveError}</p>}

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:opacity-50"
          >
            {saving ? "Salvataggio..." : "Salva"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setCategory("movie_tv")}
          className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium ${
            category === "movie_tv"
              ? "border-indigo-600 bg-indigo-600 text-white"
              : "border-neutral-300 text-neutral-600 dark:border-neutral-700 dark:text-neutral-300"
          }`}
        >
          Film / Serie
        </button>
        <button
          type="button"
          onClick={() => setCategory("game")}
          className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium ${
            category === "game"
              ? "border-indigo-600 bg-indigo-600 text-white"
              : "border-neutral-300 text-neutral-600 dark:border-neutral-700 dark:text-neutral-300"
          }`}
        >
          Videogiochi
        </button>
      </div>

      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={
          category === "movie_tv" ? "Cerca un film o una serie..." : "Cerca un videogioco..."
        }
        autoFocus
        className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-base text-neutral-900 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
      />

      {loadingDetails && <p className="text-sm text-neutral-500">Caricamento dettagli...</p>}
      {searching && <p className="text-sm text-neutral-500">Ricerca in corso...</p>}
      {searchError && <p className="text-sm text-red-600 dark:text-red-400">{searchError}</p>}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {visibleResults.map((item) => (
          <button
            type="button"
            key={`${item.mediaType}-${item.sourceId}`}
            onClick={() => selectResult(item)}
            className="flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white text-left shadow-sm transition hover:shadow-md dark:border-neutral-800 dark:bg-neutral-900"
          >
            <div className="relative aspect-[2/3] w-full bg-neutral-100 dark:bg-neutral-800">
              {item.posterUrl ? (
                <Image
                  src={item.posterUrl}
                  alt={item.title}
                  fill
                  sizes="(max-width: 640px) 33vw, 200px"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-neutral-400">
                  Nessuna copertina
                </div>
              )}
            </div>
            <div className="p-2">
              <p className="line-clamp-2 text-sm font-medium text-neutral-900 dark:text-neutral-100">
                {item.title}
              </p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                {item.releaseYear ?? "—"}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
