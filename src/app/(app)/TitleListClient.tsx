"use client";

import { useMemo, useState } from "react";
import type { TitleRow } from "@/lib/database.types";
import { MEDIA_TYPE_LABELS, MEDIA_TYPE_ORDER, STATUS_LABELS, STATUS_ORDER } from "@/lib/labels";
import TitleCard from "@/components/TitleCard";
import FilterDropdown from "@/components/FilterDropdown";

type SortOption =
  | "date_desc"
  | "date_asc"
  | "rating_desc"
  | "rating_asc"
  | "alpha_asc"
  | "alpha_desc";

const SORT_LABELS: Record<SortOption, string> = {
  date_desc: "Data aggiunta (recenti prima)",
  date_asc: "Data aggiunta (meno recenti)",
  rating_desc: "Voto (alto-basso)",
  rating_asc: "Voto (basso-alto)",
  alpha_asc: "Alfabetico (A-Z)",
  alpha_desc: "Alfabetico (Z-A)",
};

export default function TitleListClient({ titles }: { titles: TitleRow[] }) {
  const [search, setSearch] = useState("");
  const [types, setTypes] = useState<string[]>([]);
  const [statuses, setStatuses] = useState<string[]>([]);
  const [genres, setGenres] = useState<string[]>([]);
  const [years, setYears] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<SortOption>("date_desc");

  const genreOptions = useMemo(() => {
    const set = new Set<string>();
    titles.forEach((t) => t.genres.forEach((g) => set.add(g)));
    return Array.from(set)
      .sort((a, b) => a.localeCompare(b))
      .map((g) => ({ value: g, label: g }));
  }, [titles]);

  const yearOptions = useMemo(() => {
    const set = new Set<number>();
    titles.forEach((t) => {
      if (t.release_year != null) set.add(t.release_year);
    });
    return Array.from(set)
      .sort((a, b) => b - a)
      .map((y) => ({ value: String(y), label: String(y) }));
  }, [titles]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    let result = titles.filter((t) => {
      if (query && !t.title.toLowerCase().includes(query)) return false;
      if (types.length > 0 && !types.includes(t.media_type)) return false;
      if (statuses.length > 0 && !statuses.includes(t.status)) return false;
      if (genres.length > 0 && !t.genres.some((g) => genres.includes(g))) return false;
      if (years.length > 0 && (t.release_year == null || !years.includes(String(t.release_year))))
        return false;
      return true;
    });

    result = [...result].sort((a, b) => {
      switch (sortBy) {
        case "date_asc":
          return a.created_at.localeCompare(b.created_at);
        case "date_desc":
          return b.created_at.localeCompare(a.created_at);
        case "rating_desc":
          return (b.rating ?? -1) - (a.rating ?? -1);
        case "rating_asc":
          return (a.rating ?? 11) - (b.rating ?? 11);
        case "alpha_asc":
          return a.title.localeCompare(b.title);
        case "alpha_desc":
          return b.title.localeCompare(a.title);
        default:
          return 0;
      }
    });

    return result;
  }, [titles, search, types, statuses, genres, years, sortBy]);

  return (
    <div className="flex flex-col gap-4">
      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Cerca per titolo..."
        className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-base text-neutral-900 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
      />

      <div className="flex flex-wrap items-center gap-2">
        <FilterDropdown
          label="Tipo"
          options={MEDIA_TYPE_ORDER.map((t) => ({ value: t, label: MEDIA_TYPE_LABELS[t] }))}
          selected={types}
          onChange={setTypes}
        />
        <FilterDropdown
          label="Stato"
          options={STATUS_ORDER.map((s) => ({ value: s, label: STATUS_LABELS[s] }))}
          selected={statuses}
          onChange={setStatuses}
        />
        <FilterDropdown
          label="Genere"
          options={genreOptions}
          selected={genres}
          onChange={setGenres}
        />
        <FilterDropdown label="Anno" options={yearOptions} selected={years} onChange={setYears} />

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortOption)}
          className="ml-auto shrink-0 rounded-full border border-neutral-300 bg-white px-3 py-1.5 text-sm text-neutral-600 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300"
        >
          {Object.entries(SORT_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {titles.length === 0 ? (
        <p className="py-16 text-center text-sm text-neutral-500 dark:text-neutral-400">
          La tua libreria è vuota. Tocca &ldquo;+ Aggiungi&rdquo; per inserire il primo titolo.
        </p>
      ) : filtered.length === 0 ? (
        <p className="py-16 text-center text-sm text-neutral-500 dark:text-neutral-400">
          Nessun titolo corrisponde ai filtri selezionati.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {filtered.map((title) => (
            <TitleCard key={title.id} title={title} />
          ))}
        </div>
      )}
    </div>
  );
}
