import { NextResponse } from "next/server";
import { searchMoviesAndTv } from "@/lib/tmdb";
import { searchGames } from "@/lib/rawg";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");
  const query = searchParams.get("query");

  if (!query || query.trim().length === 0) {
    return NextResponse.json({ results: [] });
  }

  try {
    if (type === "movie_tv") {
      const results = await searchMoviesAndTv(query);
      return NextResponse.json({ results });
    }
    if (type === "game") {
      const results = await searchGames(query);
      return NextResponse.json({ results });
    }
    return NextResponse.json({ error: "Invalid type" }, { status: 400 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Ricerca fallita" }, { status: 502 });
  }
}
