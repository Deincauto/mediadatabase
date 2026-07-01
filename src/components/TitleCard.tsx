import Image from "next/image";
import Link from "next/link";
import type { TitleRow } from "@/lib/database.types";
import { MEDIA_TYPE_LABELS, STATUS_LABELS } from "@/lib/labels";

const STATUS_DOT: Record<TitleRow["status"], string> = {
  to_consume: "bg-neutral-400",
  in_progress: "bg-amber-500",
  completed: "bg-emerald-500",
  abandoned: "bg-red-500",
};

export default function TitleCard({ title }: { title: TitleRow }) {
  return (
    <Link
      href={`/title/${title.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm transition hover:shadow-md dark:border-neutral-800 dark:bg-neutral-900"
    >
      <div className="relative aspect-[2/3] w-full bg-neutral-100 dark:bg-neutral-800">
        {title.poster_url ? (
          <Image
            src={title.poster_url}
            alt={title.title}
            fill
            sizes="(max-width: 640px) 33vw, 200px"
            className="object-cover transition group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-neutral-400">
            Nessuna copertina
          </div>
        )}
        <span className="absolute left-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur">
          {MEDIA_TYPE_LABELS[title.media_type]}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-1 p-2.5">
        <p className="line-clamp-2 text-sm font-medium leading-snug text-neutral-900 dark:text-neutral-100">
          {title.title}
        </p>
        <div className="mt-auto flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
          <span>{title.release_year ?? "—"}</span>
          {title.rating != null && (
            <span className="font-medium text-amber-600 dark:text-amber-400">
              ★ {title.rating}/10
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
          <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[title.status]}`} />
          {STATUS_LABELS[title.status]}
        </div>
      </div>
    </Link>
  );
}
