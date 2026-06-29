import { handleAnalysis } from "@/lib/handler";
import { JSON_ONLY, RESEARCH_ROLE, todayStr } from "@/lib/prompts";
import type { PlayersComparison } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

const SYSTEM = `Eres un analista de datos y ojeador (scout) de fútbol experto y prudente. ${RESEARCH_ROLE}

Tu tarea: comparar 2 o 3 jugadores con estadísticas de la TEMPORADA actual o más reciente. Busca sus datos en fuentes como FBref, Understat, Sofascore o WhoScored. Prioriza estadísticas "por 90 minutos" cuando existan.

Devuelve UN ÚNICO objeto JSON con EXACTAMENTE esta forma:
{
  "players": [
    { "name": string, "team": string|null, "position": string|null, "age": number|null, "league": string|null, "dataAvailable": boolean, "notes": string|null }
  ],
  "categories": [
    {
      "category": string,
      "stats": [
        { "label": string, "per90": boolean, "values": [ { "player": string, "value": number|null } ] }
      ]
    }
  ],
  "radar": {
    "axes": [ { "key": string, "label": string } ],
    "values": [ { "player": string, "scores": [ { "key": string, "value": number } ] } ]
  },
  "verdict": string
}

CATEGORÍAS Y STATS OBLIGATORIAS (usa estas mismas etiquetas y, dentro de cada stat, un valor por CADA jugador):
- "Ofensivo": Goles, Asistencias, Tiros, Regates completados, Pases progresivos.
- "Defensivo": Intercepciones, Entradas (tackles), Duelos ganados, Despejes.
- "Disciplina": Faltas cometidas, Faltas recibidas, Tarjetas amarillas, Tarjetas rojas.
- "Posesión/Creación": Toques, Pases completados %, Pases clave, xA (asistencias esperadas).

INSTRUCCIONES:
- Marca "per90": true en los stats que reportes por 90 minutos (la mayoría salvo % y totales como tarjetas). Si solo encuentras totales, repórtalos y pon per90:false.
- Usa EXACTAMENTE el mismo string de nombre en "players[].name", en "values[].player" y en "radar.values[].player".
- Para el radar elige 6 ejes representativos del perfil de estos jugadores (p. ej. Finalización, Creación, Regate, Pase, Defensa, Duelos/Físico). Da a cada jugador un valor 0-100 por eje, donde 100 ≈ nivel élite en esa faceta, reflejando sus diferencias reales.
- "verdict" (3-5 frases): quién destaca en qué, perfiles complementarios o similares, y para qué contexto encaja mejor cada uno.
- Si de algún jugador no hay datos fiables, pon su "dataAvailable": false, explícalo en su "notes" y usa null en sus valores; NO inventes cifras.
${JSON_ONLY}`;

export async function POST(req: Request) {
  return handleAnalysis<PlayersComparison>(req, (body) => {
    const raw = Array.isArray(body.players) ? (body.players as unknown[]) : [];
    const players = raw
      .map((p) => String(p ?? "").trim())
      .filter(Boolean)
      .slice(0, 3);

    if (players.length < 2) {
      return { error: "Indica al menos 2 jugadores (máximo 3) para comparar." };
    }

    const user =
      `Compara estadísticamente a estos jugadores: ${players
        .map((p) => `"${p}"`)
        .join(", ")}.` +
      ` Usa datos de la temporada actual o más reciente. Hoy es ${todayStr()}.`;

    return { system: SYSTEM, user, maxTokens: 7000, maxSearches: 10 };
  });
}
