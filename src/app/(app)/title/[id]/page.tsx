import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import TitleDetailClient from "./TitleDetailClient";

export const dynamic = "force-dynamic";

export default async function TitleDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { data, error } = await supabase.from("titles").select("*").eq("id", id).single();

  if (error || !data) {
    notFound();
  }

  return <TitleDetailClient title={data} />;
}
