"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import type { TitleRow, WatchStatus } from "@/lib/database.types";
import { MEDIA_TYPE_LABELS, STATUS_LABELS, STATUS_ORDER } from "@/lib/labels";

export default function TitleDetailClient({ title }: { title: TitleRow }) {
  const router = useRouter();

  const [status, setStatus] = useState<WatchStatus>(title.status);
  const [rating, setRating] = useState(title.rating != null ? String(title.rating) : "");
  const [notes, setNotes] = useState(title.notes ?? "");
  const [completedAt, setCompletedAt] = useState(title.completed_at ?? "");

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleSave() {
    setSaving(true);
    setSaveError(null);
    setSaved(false);

    const { error } = await supabase
      .from("titles")
      .update({
        status,
        rating: rating ? Number(rating) : null,
        notes: notes || null,
        completed_at: completedAt || null,
      })
      .eq("id", title.id);

    if (error) {
      setSaveError(error.message);
      setSaving(false);
      return;
    }

    setSaving(false);
    setSaved(true);
    router.refresh();
  }

  async function handleDelete() {
    if (!confirm(`Eliminare "${title.title}" dalla libreria?`)) return;
    setDeleting(true);
    const { error } = await supabase.from("titles").delete().eq("id", title.id);
    if (error) {
      setSaveError(error.message);
      setDeleting(false);
      return;
    }
    router.push("/");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-4">
      <Link href="/" className="self-start text-sm text-indigo-600 hover:underline dark:text-indigo-400">
        ← Torna alla libreria
      </Link>

      <div className="flex gap-4 rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
        <div className="relative h-44 w-28 shrink-0 overflow-hidden rounded-lg bg-neutral-100 dark:bg-neutral-800">
          {title.poster_url ? (
            <Image src={title.poster_url} alt={title.title} fill className="object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-neutral-400">
              Nessuna copertina
            </div>
          )}
        </div>
        <div className="flex flex-col gap-1 text-sm">
          <span className="w-fit rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
            {MEDIA_TYPE_LABELS[title.media_type]}
          </span>
          <p className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
            {title.title}
          </p>
          <p className="text-neutral-500 dark:text-neutral-400">{title.release_year ?? "—"}</p>
          {title.genres.length > 0 && (
            <p className="text-neutral-500 dark:text-neutral-400">{title.genres.join(", ")}</p>
          )}
          {title.director && (
            <p className="text-neutral-500 dark:text-neutral-400">Regia: {title.director}</p>
          )}
          {title.runtime_minutes && (
            <p className="text-neutral-500 dark:text-neutral-400">{title.runtime_minutes} min</p>
          )}
          {title.developer && (
            <p className="text-neutral-500 dark:text-neutral-400">Sviluppatore: {title.developer}</p>
          )}
          {title.platforms && title.platforms.length > 0 && (
            <p className="text-neutral-500 dark:text-neutral-400">{title.platforms.join(", ")}</p>
          )}
        </div>
      </div>

      {title.synopsis && (
        <p className="text-sm text-neutral-600 dark:text-neutral-400">{title.synopsis}</p>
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
        {saved && <p className="text-sm text-emerald-600 dark:text-emerald-400">Salvato.</p>}

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:opacity-50"
        >
          {saving ? "Salvataggio..." : "Salva modifiche"}
        </button>

        <button
          type="button"
          onClick={handleDelete}
          disabled={deleting}
          className="rounded-lg border border-red-300 px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950"
        >
          {deleting ? "Eliminazione..." : "Elimina titolo"}
        </button>
      </div>
    </div>
  );
}
