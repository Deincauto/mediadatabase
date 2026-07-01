import type { MediaType, WatchStatus } from "./database.types";

export const STATUS_LABELS: Record<WatchStatus, string> = {
  to_consume: "Da vedere/giocare",
  in_progress: "In corso",
  completed: "Completato",
  abandoned: "Abbandonato",
};

export const STATUS_ORDER: WatchStatus[] = [
  "to_consume",
  "in_progress",
  "completed",
  "abandoned",
];

export const MEDIA_TYPE_LABELS: Record<MediaType, string> = {
  movie: "Film",
  tv: "Serie",
  game: "Videogioco",
};

export const MEDIA_TYPE_ORDER: MediaType[] = ["movie", "tv", "game"];
