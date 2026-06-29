import { handleAnalysis } from "@/lib/handler";
import { JSON_ONLY, RESEARCH_ROLE, todayStr } from "@/lib/prompts";
import type { ScoutingReport } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

const SYSTEM = `Eres un ojeador (scout) profesional de fútbol. ${RESEARCH_ROLE}

Tu tarea: elaborar una FICHA tipo "scouting report" de un solo jugador O de un solo equipo, según lo que pida el usuario. Usa datos reales de la temporada actual o más reciente (FBref, Sofascore, Transfermarkt, WhoScored, FotMob, etc.).

Primero determina si la consulta se refiere a un JUGADOR o a un EQUIPO y rellena "type" en consecuencia ("jugador" o "equipo").

Devuelve UN ÚNICO objeto JSON con EXACTAMENTE esta forma:
{
  "type": "jugador" | "equipo",
  "name": string,
  "dataAvailable": boolean,
  "general": [ { "label": string, "value": string } ],
  "seasonStats": [ { "label": string, "value": string|number|null } ],
  "form": {
    "summary": string,
    "recent": [ { "date": string, "opponent": string, "result": string, "note": string } ]
  },
  "strengths": string[],
  "weaknesses": string[],
  "marketContext": string|null,
  "notes": string|null
}

CONTENIDO SEGÚN TIPO:
- Si es JUGADOR -> "general": edad, posición, club/selección, liga, nacionalidad, pie, valor de mercado (si aparece). "seasonStats": partidos, goles, asistencias, minutos, xG, xA, tiros/90, pases clave/90, % pases, regates, duelos ganados, etc. (las que encuentres, con sus etiquetas).
- Si es EQUIPO -> "general": entrenador, estadio, liga, posición en la tabla, fundación. "seasonStats": partidos, victorias/empates/derrotas, goles a favor/en contra, posesión media, xG, xGA, tiros/partido, portería a cero, etc.

INSTRUCCIONES:
- "general": 4-7 pares clave/valor con datos de identidad. Si un dato no se encuentra, OMÍTELO (no pongas valores inventados).
- "seasonStats": 6-12 métricas de la temporada. Usa null en "value" si no verificas la cifra; NO inventes números.
- "form.summary": 1-2 frases sobre el momento actual. "form.recent": hasta 5 partidos recientes con fecha, rival, resultado y una nota breve. Si no encuentras partidos concretos, deja "recent" como [] y explícalo en el summary.
- "strengths" y "weaknesses": 3-5 puntos cada uno, interpretación basada en los números y el juego (no genéricos).
- "marketContext": SOLO si es un jugador y aparecen rumores/contexto de mercado fiables; en otro caso null.
- Si no hay datos fiables del sujeto, pon "dataAvailable": false, explica en "notes" y deja listas vacías.
${JSON_ONLY}`;

export async function POST(req: Request) {
  return handleAnalysis<ScoutingReport>(req, (body) => {
    const query = String(body.query ?? "").trim();
    const kind = String(body.kind ?? "auto").trim();

    if (!query) {
      return { error: "Indica el nombre de un jugador o equipo." };
    }

    const hint =
      kind === "jugador"
        ? " El usuario indica que es un JUGADOR."
        : kind === "equipo"
        ? " El usuario indica que es un EQUIPO."
        : " Determina tú si es jugador o equipo.";

    const user =
      `Elabora la ficha de scouting de "${query}".${hint}` +
      ` Usa datos de la temporada actual o más reciente. Hoy es ${todayStr()}.`;

    return { system: SYSTEM, user, maxTokens: 5000, maxSearches: 8 };
  });
}
