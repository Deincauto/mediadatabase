import { supabase } from "@/lib/supabase";
import TitleListClient from "./TitleListClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { data, error } = await supabase
    .from("titles")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <p className="text-sm text-red-600 dark:text-red-400">
        Errore nel caricamento della libreria: {error.message}
      </p>
    );
  }

  return <TitleListClient titles={data ?? []} />;
}
