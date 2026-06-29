import { handleAnalysis } from "@/lib/handler";
import { JSON_ONLY, RESEARCH_ROLE, todayStr } from "@/lib/prompts";
import type { PlayerPropsAnalysis } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

const SYSTEM = `Eres un analista experto en APUESTAS DE JUGADOR (player props) de fútbol. ${RESEARCH_ROLE}

Tu tarea: para un partido entre dos equipos, proponer props de jugadores de AMBOS equipos basados en su rendimiento reciente, y evaluar si el CONTEXTO del partido favorece o pone en riesgo cada prop. Busca alineaciones probables y estadísticas por jugador y por partido en fuentes como FBref, Sofascore, WhoScored, FotMob.

Mercados de jugador a considerar (usa estas etiquetas exactas en "market"):
- "Faltas cometidas"
- "Faltas recibidas"
- "Entradas" (tackles)
- "Remates" (tiros totales)
- "Remates a puerta"

Devuelve UN ÚNICO objeto JSON con EXACTAMENTE esta forma:
{
  "dataAvailable": boolean,
  "contextSummary": string,
  "home": { "team": string, "props": [ Prop ] },
  "away": { "team": string, "props": [ Prop ] },
  "notes": string|null
}
Prop = {
  "player": string,
  "market": string,                 // una de las etiquetas de arriba
  "line": string,                   // "1+" o "2+"
  "hits": number|null,              // en cuántos de los últimos partidos se cumplió
  "total": number|null,            // partidos considerados (idealmente 8-12 recientes)
  "confidence": "alta"|"media"|"baja",
  "reasoning": string
}

INSTRUCCIONES:
- Propón entre 4 y 7 props por equipo, centrados en jugadores que probablemente sean TITULARES y en mercados donde su racha reciente sea relevante (p. ej. un mediocentro con muchas entradas/faltas, un extremo con muchos remates).
- "hits"/"total" = racha reciente real (p. ej. 8/10 = se cumplió en 8 de sus últimos 10 partidos). Búscalo; si no lo verificas, usa null en ambos y NO inventes cifras.
- CLAVE — "confidence" debe AJUSTARSE AL CONTEXTO del partido, no ser solo la racha: un jugador puede promediar 8/8 remates a puerta, pero si enfrenta a un rival muy defensivo, hay rotación probable, vuelve de lesión, o el escenario no le favorece, la confianza baja. Si la racha es alta Y el contexto acompaña, confianza "alta".
- "reasoning" (1-3 frases): explica EXPLÍCITAMENTE cómo el rival/escenario/rol influye y si el prop "se puede dar o no" en este partido concreto.
- "contextSummary" (2-4 frases): factores del partido que afectan a los props en conjunto (estilo de los rivales, ritmo esperado, tendencia de faltas/tarjetas, dudas de alineación, local/visitante).
- Si un jugador tiene dudas serias de titularidad o lesión, menciónalo y baja su confianza.
- Si no hay datos fiables, pon "dataAvailable": false y explícalo en "notes".
${JSON_ONLY}`;

export async function POST(req: Request) {
  return handleAnalysis<PlayerPropsAnalysis>(req, (body) => {
    const home = String(body.home ?? "").trim();
    const away = String(body.away ?? "").trim();
    if (!home || !away) {
      return { error: "Indica los dos equipos del partido." };
    }
    const competition = String(body.competition ?? "").trim();

    const user =
      `Propón props de jugadores para el partido "${home}" vs "${away}".` +
      (competition ? ` Competición: ${competition}.` : "") +
      ` Busca alineaciones probables y la racha reciente de cada jugador en faltas, entradas y remates,` +
      ` y evalúa el contexto del partido para ajustar la confianza. Hoy es ${todayStr()}.`;

    return { system: SYSTEM, user, maxTokens: 6000, maxSearches: 10 };
  });
}
