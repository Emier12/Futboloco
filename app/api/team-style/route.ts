import { handleAnalysis } from "@/lib/handler";
import { JSON_ONLY, RESEARCH_ROLE, todayStr } from "@/lib/prompts";
import type { StyleClash } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

const SYSTEM = `Eres un analista táctico y de datos de fútbol experto. ${RESEARCH_ROLE}

Tu tarea: comparar el ESTILO DE JUEGO de dos equipos usando datos reales de la temporada actual. No analizas un partido concreto, sino los patrones de juego habituales de cada equipo. Busca datos en FBref, Understat, Sofascore, WhoScored, FotMob u otras fuentes de estadísticas tácticas.

Devuelve UN ÚNICO objeto JSON con EXACTAMENTE esta forma:
{
  "teamA": {
    "name": string,
    "dataAvailable": boolean,
    "styleLabel": string,
    "descriptors": string[],
    "metrics": [{ "label": string, "value": string|number|null }],
    "axes": [{ "key": string, "label": string, "value": number }],
    "notes": string|null
  },
  "teamB": { ...misma estructura... },
  "interpretation": string,
  "whoImposes": { "team": string, "reasoning": string }
}

CAMPOS Y REGLAS:
- "styleLabel": etiqueta descriptiva del estilo en 2-4 palabras (ej. "Presión alta, posesión", "Bloque bajo, contragolpe", "Directo y físico").
- "descriptors": 3-5 frases cortas (10-15 palabras cada una) describiendo el estilo táctico (pressing, transiciones, construcción, etc.).
- "metrics": lista de 6-8 métricas numéricas o categóricas reales de la temporada. Métricas sugeridas (incluye las que encuentres):
    • "Posesión media (%)"
    • "PPDA" (pases permitidos por acción defensiva; menor = más pressing)
    • "Tiros por partido"
    • "Tiros a puerta por partido"
    • "Pases por partido"
    • "xG por partido"
    • "xGA por partido"
    • "Duelos ganados (%)"
  Usa null para las que no puedas verificar. El "value" puede ser número o cadena (ej. "Alta", "Media", "52.3%").
- "axes": EXACTAMENTE 6 ejes de radar, con los MISMOS "key" para AMBOS equipos. Elige ejes representativos del juego (ej. Posesión, Pressing, Ataque, Creación, Solidez, Ritmo). Escala 0-100 donde 100 = élite en esa dimensión. Los valores deben reflejar diferencias reales entre los equipos.
- "interpretation": 3-5 frases sobre el choque de estilos: qué conflictos tácticos genera, quién tiene ventaja estructural y por qué.
- "whoImposes.team": nombre del equipo más probable de imponer su estilo.
- "whoImposes.reasoning": 2-3 frases explicando por qué ese equipo suele dictar el juego.

IMPORTANTE: Usa los MISMOS 6 valores de "key" en los "axes" de teamA y teamB para que el radar comparativo funcione.
${JSON_ONLY}`;

export async function POST(req: Request) {
  return handleAnalysis<StyleClash>(req, (body) => {
    const teamA = String(body.teamA ?? "").trim();
    const teamB = String(body.teamB ?? "").trim();

    if (!teamA || !teamB) {
      return { error: "Indica los nombres de los dos equipos a comparar." };
    }

    const user =
      `Compara el estilo de juego de "${teamA}" vs "${teamB}" usando datos de la temporada actual o más reciente. ` +
      `No hay un partido concreto: analiza el perfil táctico habitual de cada equipo. Hoy es ${todayStr()}.`;

    return { system: SYSTEM, user, maxTokens: 5000, maxSearches: 8 };
  });
}
