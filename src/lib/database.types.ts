export type MediaType = "movie" | "tv" | "game";

export type WatchStatus =
  | "to_consume"
  | "in_progress"
  | "completed"
  | "abandoned";

export type TitleRow = {
  id: string;
  media_type: MediaType;
  source: "tmdb" | "rawg";
  source_id: string;
  title: string;
  release_year: number | null;
  poster_url: string | null;
  synopsis: string | null;
  genres: string[];
  director: string | null;
  runtime_minutes: number | null;
  platforms: string[] | null;
  developer: string | null;
  status: WatchStatus;
  rating: number | null;
  notes: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type TitleInsert = Omit<TitleRow, "id" | "created_at" | "updated_at"> & {
  id?: string;
};

export type TitleUpdate = Partial<TitleInsert>;

export type Database = {
  public: {
    Tables: {
      titles: {
        Row: TitleRow;
        Insert: TitleInsert;
        Update: TitleUpdate;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
