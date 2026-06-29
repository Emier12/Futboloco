import { NextResponse } from "next/server";
import { runAnalysis, mapAnthropicError } from "@/lib/anthropic";
import { extractJson } from "@/lib/json";
import { checkRateLimit, getClientIp } from "@/lib/ratelimit";
import { readCache, writeCache } from "@/lib/trendsCache";
import { JSON_ONLY, RESEARCH_ROLE, todayStr } from "@/lib/prompts";
import type { TrendsTable } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

const SYSTEM = `Eres un analista de datos de fútbol experto y prudente. ${RESEARCH_ROLE}

Tu tarea: para una LIGA/competición y un MERCADO concretos, identificar qué equipos de esa liga cumplen ese mercado con más frecuencia en sus ÚLTIMOS partidos, y cuál es su próximo partido. Es un análisis acotado a UNA liga (no un ranking global). Busca en FBref, Sofascore, FootyStats, FlashScore, FotMob, etc.

Sobre el MERCADO (ejemplos): "Más de 2.5 goles" (el total de goles del partido supera 2.5), "Ambos equipos marcan (BTTS)", "Portería a cero" (el equipo no encaja), "Más de 1.5 goles", etc. Evalúa, para cada equipo, en cuántos de sus últimos N partidos de esa competición se cumplió el mercado (usa N=10 si hay datos; si no, el máximo disponible y reflíjalo en "total").

Devuelve UN ÚNICO objeto JSON con EXACTAMENTE esta forma:
{
  "league": string,
  "market": string,
  "dataAvailable": boolean,
  "rows": [
    {
      "team": string,
      "streak": string,            // "8/10"
      "hits": number|null,         // 8
      "total": number|null,        // 10
      "pct": number|null,          // 80
      "nextMatch": { "opponent": string|null, "date": string|null, "home": boolean|null }
    }
  ],
  "matchups": [
    { "home": string, "away": string, "date": string|null, "note": string }
  ],
  "notes": string|null
}

INSTRUCCIONES:
- Incluye entre 8 y 16 equipos de la liga, ORDENADOS de mayor a menor "pct".
- Para CADA equipo que incluyas DEBES aportar "hits", "total" y "pct" reales (no añadas un equipo si no puedes calcular su cumplimiento; prefiere listar menos equipos pero completos a muchas filas con celdas vacías).
- "streak" en formato "hits/total". "pct" = redondeo de hits/total*100.
- "nextMatch": el próximo partido programado del equipo (rival, fecha y si juega en casa). Usa null en los campos que no verifiques.
- "matchups" (CLAVE): revisa los próximos partidos de los equipos listados. Si DOS equipos que aparecen en "rows" se enfrentan ENTRE SÍ en su próximo partido, añade ese cruce aquí, con "home"=local y "away"=visitante usando EXACTAMENTE los mismos nombres que en "rows". En "note" indica que ambos comparten la tendencia (p. ej. "Ambos superan el 70% en este mercado"). Si no hay ningún cruce, deja [].
- Usa null cuando no verifiques una cifra; NO inventes datos. Si no hay datos fiables de la liga, pon "dataAvailable": false y explícalo en "notes".
${JSON_ONLY}`;

/** GET: devuelve la entrada cacheada (o null) para liga+mercado. No llama a la IA. */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const league = (searchParams.get("league") ?? "").trim();
  const market = (searchParams.get("market") ?? "").trim();
  if (!league || !market) {
    return NextResponse.json(
      { error: "Faltan los parámetros 'league' y 'market'." },
      { status: 400 }
    );
  }
  const entry = await readCache(league, market);
  return NextResponse.json({ cached: entry });
}

/** POST: refresca los datos vía IA (web_search), reescribe la caché y los devuelve. */
export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(ip);
  if (!rl.ok) {
    return NextResponse.json(
      {
        error: `Demasiadas actualizaciones seguidas. Espera ${rl.retryAfter}s para proteger tu cuota de API.`,
      },
      { status: 429, headers: { "Retry-After": String(rl.retryAfter) } }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Cuerpo de la petición inválido (se esperaba JSON)." },
      { status: 400 }
    );
  }

  const league = String(body.league ?? "").trim();
  const market = String(body.market ?? "").trim();
  if (!league || !market) {
    return NextResponse.json(
      { error: "Indica la liga y el mercado a analizar." },
      { status: 400 }
    );
  }

  const user =
    `Liga/competición: "${league}". Mercado a evaluar: "${market}". ` +
    `Analiza qué equipos de esta liga cumplen ese mercado con más frecuencia en sus últimos partidos y cuál es su próximo partido. ` +
    `Detecta si dos de esos equipos se enfrentan entre sí próximamente. Hoy es ${todayStr()}.`;

  try {
    const result = await runAnalysis({
      system: SYSTEM,
      user,
      maxTokens: 6000,
      maxSearches: 10,
    });

    let data: TrendsTable;
    try {
      data = extractJson<TrendsTable>(result.text);
    } catch {
      return NextResponse.json(
        {
          error:
            "La IA no devolvió los datos en el formato esperado. Reintenta la actualización.",
          raw: result.text.slice(0, 600),
        },
        { status: 502 }
      );
    }

    const { entry, persisted } = await writeCache(league, market, data);

    return NextResponse.json({
      data: entry.data,
      updatedAt: entry.updatedAt,
      persisted,
      meta: {
        sources: result.sources,
        searchRequests: result.searchRequests,
        usage: result.usage,
      },
    });
  } catch (e: unknown) {
    const { message, status } = mapAnthropicError(e);
    return NextResponse.json({ error: message }, { status });
  }
}
