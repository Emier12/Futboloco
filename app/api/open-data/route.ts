import { NextResponse } from "next/server";
import { getOpenLeagueData, FD_CATALOG } from "@/lib/footballData";
import { readFdCache, writeFdCache } from "@/lib/fdCache";
import { checkRateLimit, getClientIp } from "@/lib/ratelimit";

export const runtime = "nodejs";
export const maxDuration = 60;

function parseParams(code: unknown, season: unknown) {
  const c = String(code ?? "").trim();
  const startYear = Number(season);
  if (!c || !FD_CATALOG.some((l) => l.code === c)) {
    return { error: "Liga no válida." as const };
  }
  if (!Number.isFinite(startYear) || startYear < 2000 || startYear > 2100) {
    return { error: "Temporada no válida." as const };
  }
  return { code: c, startYear };
}

/** GET: devuelve la caché (o null). No descarga nada. */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const p = parseParams(searchParams.get("league"), searchParams.get("season"));
  if ("error" in p) return NextResponse.json({ error: p.error }, { status: 400 });
  const entry = await readFdCache(p.code, p.startYear);
  return NextResponse.json({ cached: entry });
}

/** POST: descarga el CSV, recalcula y reescribe la caché. */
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
  if ("error" in p) return NextResponse.json({ error: p.error }, { status: 400 });

  try {
    const data = await getOpenLeagueData(p.code, p.startYear);
    const { entry, persisted } = await writeFdCache(p.code, p.startYear, data);
    return NextResponse.json({ data: entry.data, updatedAt: entry.updatedAt, persisted });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Error al descargar los datos abiertos.";
    return NextResponse.json({ error: msg }, { status: 502 });
  }
}
