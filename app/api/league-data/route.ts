import { NextResponse } from "next/server";
import { getLeagueData, LEAGUE_CATALOG } from "@/lib/apiFootball";
import { readLeagueCache, writeLeagueCache } from "@/lib/leagueCache";
import { checkRateLimit, getClientIp } from "@/lib/ratelimit";

export const runtime = "nodejs";
export const maxDuration = 60;

function parseParams(league: unknown, season: unknown) {
  const leagueId = Number(league);
  const seasonYear = Number(season);
  if (!Number.isFinite(leagueId) || !LEAGUE_CATALOG.some((l) => l.id === leagueId)) {
    return { error: "Liga no válida." as const };
  }
  if (!Number.isFinite(seasonYear) || seasonYear < 2000 || seasonYear > 2100) {
    return { error: "Temporada no válida." as const };
  }
  return { leagueId, seasonYear };
}

/** GET: devuelve la entrada cacheada (o null). No consume cuota de API-Football. */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const p = parseParams(searchParams.get("league"), searchParams.get("season"));
  if ("error" in p) {
    return NextResponse.json({ error: p.error }, { status: 400 });
  }
  const entry = await readLeagueCache(p.leagueId, p.seasonYear);
  return NextResponse.json({ cached: entry });
}

/** POST: refresca desde API-Football, reescribe la caché y devuelve los datos. */
export async function POST(req: Request) {
  const rl = checkRateLimit(getClientIp(req));
  if (!rl.ok) {
    return NextResponse.json(
      { error: `Demasiadas actualizaciones seguidas. Espera ${rl.retryAfter}s.` },
      { status: 429, headers: { "Retry-After": String(rl.retryAfter) } }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Cuerpo inválido (se esperaba JSON)." }, { status: 400 });
  }

  const p = parseParams(body.league, body.season);
  if ("error" in p) {
    return NextResponse.json({ error: p.error }, { status: 400 });
  }

  try {
    const data = await getLeagueData(p.leagueId, p.seasonYear);
    const { entry, persisted } = await writeLeagueCache(p.leagueId, p.seasonYear, data);
    return NextResponse.json({ data: entry.data, updatedAt: entry.updatedAt, persisted });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Error al contactar con API-Football.";
    const status = msg.includes("API_FOOTBALL_KEY") ? 500 : 502;
    return NextResponse.json({ error: msg }, { status });
  }
}
