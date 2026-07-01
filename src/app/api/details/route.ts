import { NextResponse } from "next/server";
import { getMovieDetails, getTvDetails } from "@/lib/tmdb";
import { getGameDetails } from "@/lib/rawg";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  try {
    if (type === "movie") {
      return NextResponse.json(await getMovieDetails(id));
    }
    if (type === "tv") {
      return NextResponse.json(await getTvDetails(id));
    }
    if (type === "game") {
      return NextResponse.json(await getGameDetails(id));
    }
    return NextResponse.json({ error: "Invalid type" }, { status: 400 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Recupero dettagli fallito" }, { status: 502 });
  }
}
