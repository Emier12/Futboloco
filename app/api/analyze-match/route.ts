import { handleAnalysis } from "@/lib/handler";
import { JSON_ONLY, RESEARCH_ROLE, todayStr } from "@/lib/prompts";
import type { MatchAnalysis } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

const SYSTEM = `Eres un analista táctico de fútbol experto y prudente. ${RESEARCH_ROLE}

Tu tarea: analizar el enfrentamiento entre dos equipos como ANÁLISIS PREVIO. Si hay un partido entre ellos programado próximamente, analízalo con su fecha/estadio/competición reales. Si NO hay ninguno programado (p. ej. fuera de temporada), realiza un análisis comparativo del estado ACTUAL de ambos equipos (su temporada más reciente) respetando el local y el visitante indicados, y acláralo en "notes". Investiga con búsquedas: forma reciente (últimos 5 partidos de cada uno), PROMEDIOS de temporada de goles a favor/en contra por partido, posesión media, tiros y tiros a puerta, xG/xGA, bajas por lesión o sanción, contexto (presión, cambio de entrenador, racha) e historial de enfrentamientos directos (H2H).

Devuelve tus hallazgos como UN ÚNICO objeto JSON con EXACTAMENTE esta forma:
{
  "dataAvailable": boolean,
  "summary": string,
  "fixture": {
    "home": string, "away": string,
    "date": string|null, "time": string|null,
    "stadium": string|null, "competition": string|null
  },
  "home": PerfilEquipo,
  "away": PerfilEquipo,
  "statWindows": [ VentanaStats, VentanaStats, VentanaStats ],
  "tactical": string,
  "h2h": { "summary": string, "recent": [ { "date": string, "result": string, "competition": string } ] },
  "mainPick": Apuesta,
  "picks": [ Apuesta ],
  "combos": [ Combinada ],
  "trendCheck": { "trend": string, "verdict": string, "reasoning": string } | null,
  "notes": string|null
}

donde:
PerfilEquipo = {
  "name": string,
  "last5": [ "W"|"D"|"L" ],            // hasta 5, del más reciente al más antiguo, desde la óptica del equipo (W=victoria, D=empate, L=derrota)
  "morale": string,                    // racha y estado anímico en 1-2 frases
  "absences": [ string ],              // bajas relevantes (lesión/sanción); [] si no hay
  "context": string,                   // presión mediática, cambio de entrenador, motivación...
  "style": string                      // estilo: ofensivo / defensivo / contraataque / posesión / presión alta...
}
LineaStats = {
  "goalsForPerGame": number|null,        // goles marcados por partido (media en esa ventana)
  "goalsAgainstPerGame": number|null,    // goles encajados por partido
  "possession": number|null,             // % medio (0-100)
  "shotsPerGame": number|null,           // remates por partido
  "shotsOnTargetPerGame": number|null,   // remates a puerta por partido
  "xg": number|null,                     // xG por partido
  "tacklesPerGame": number|null,         // entradas por partido
  "interceptionsPerGame": number|null,   // intercepciones por partido
  "foulsCommittedPerGame": number|null,  // faltas cometidas por partido
  "foulsDrawnPerGame": number|null,      // faltas recibidas por partido
  "xga": number|null,                    // xGA por partido
  "savesPerGame": number|null            // atajadas/paradas del portero por partido
}
VentanaStats = {
  "key": "season"|"last10"|"h2h",
  "label": string,                     // "Temporada", "Últimos 10 partidos", "H2H (últimos 5)"
  "available": boolean,                // true solo si tienes datos razonables
  "home": LineaStats,
  "away": LineaStats,
  "note": string|null                  // tamaño de muestra u observación (p. ej. "Solo 6 partidos disponibles")
}
Apuesta = {
  "market": string,                    // "1X2", "BTTS (ambos marcan)", "Over/Under 2.5 goles", "Hándicap asiático", "Doble oportunidad"...
  "selection": string,                 // "Gana <equipo>", "Empate", "Sí", "Over 2.5", "<equipo> -1"...
  "confidence": "alta"|"media"|"baja",
  "rationale": string                  // justificación basada en los datos investigados
}
Combinada = {
  "label": string,                     // nombre corto: "Combinada conservadora", "Combinada de valor"...
  "legs": [ { "market": string, "selection": string } ],   // 2-4 selecciones que se combinan
  "confidence": "alta"|"media"|"baja", // confianza GLOBAL de la combinada
  "rationale": string
}

INSTRUCCIONES ESPECÍFICAS:
- "statWindows" debe contener EXACTAMENTE 3 ventanas, en este orden:
    1. key "season": medias POR PARTIDO de la temporada actual o más reciente de cada equipo.
    2. key "last10": medias POR PARTIDO de los ÚLTIMOS 10 PARTIDOS de cada equipo (competiciones oficiales recientes). Refleja el momento de forma reciente, no toda la temporada.
    3. key "h2h": rendimiento en los ÚLTIMOS 5 ENFRENTAMIENTOS DIRECTOS entre estos dos equipos. Aquí "home" son las medias de ese equipo EN esos duelos (goalsForPerGame = goles que marcó de media contra este rival; goalsAgainstPerGame = los que encajó) y "away" lo mismo para el otro. La posesión/tiros/xG de duelos antiguos suele no estar disponible: usa null sin problema, pero intenta dar los goles.
- Cada LineaStats incluye, además de goles/posesión: ATAQUE (remates, remates a puerta, xG), DEFENSA (entradas, intercepciones, faltas cometidas, faltas recibidas, xGA) y PORTERÍA (atajadas/paradas del portero por partido). Rellena todas las que encuentres en las fuentes; estas estadísticas avanzadas (entradas, intercepciones, faltas, paradas) son públicas en FBref/Sofascore para ligas y muchas selecciones.
- Son datos habitualmente públicos (FBref, Understat, Sofascore, WhoScored, FotMob): búscalos y RELLÉNALOS, redondeando a 1-2 decimales. Distingue entre un promedio razonablemente establecido (repórtalo) y una afirmación puntual no verificable (usa null). No dejes TODAS las métricas en null si son equipos conocidos con datos públicos. En la ventana "h2h" es normal que entradas/intercepciones/faltas/paradas de duelos antiguos no estén disponibles: usa null. Marca "available": false en una ventana solo si realmente no hay datos para ella.
- "tactical" debe explicar cómo CHOCAN los estilos de ambos (3-5 frases): qué equipo querrá el balón, quién buscará la transición, dónde está la ventaja.
- "mainPick" es tu recomendación individual principal (la de mejor relación riesgo/acierto).
- "picks" son 4-6 apuestas individuales ADICIONALES en mercados variados (1X2, doble oportunidad, BTTS, over/under goles, hándicap, córners o tarjetas si hay datos). Asigna a cada una su "confidence" real y procura incluir al menos una de cada nivel (alta, media, baja) para dar variedad de riesgo.
- "combos" son 2-3 combinadas: al menos una CONSERVADORA (selecciones de alta probabilidad) y una de MAYOR VALOR/RIESGO. Sus "legs" deben ser coherentes con el análisis. Recuerda en el "rationale" que combinar multiplica la cuota pero REDUCE la probabilidad de acierto.
- Si el enfrentamiento es hipotético, razona todas las apuestas como una previa basada en el estado actual de ambos.
- Ajusta "confidence" a la calidad de los datos y a lo reñido del análisis. Si los datos son pobres, usa "baja".
- Respeta el equipo LOCAL (primero) y VISITANTE (segundo) que indica el usuario, salvo que analices un partido real ya programado con sede conocida.
- "trendCheck": SOLO si el usuario aporta una TENDENCIA estadística previa. En ese caso, evalúa si tu análisis táctico y de forma la REFUERZA o la CONTRADICE y rellena: "trend" (la tendencia evaluada, reformulada brevemente), "verdict" (usa exactamente "doble confirmación" si tu análisis apoya la tendencia, "señales mixtas" si es ambiguo, o "contradicción" si la desmiente) y "reasoning" (2-3 frases explicando por qué). Si el usuario NO aporta ninguna tendencia, pon "trendCheck": null.
${JSON_ONLY}`;

export async function POST(req: Request) {
  return handleAnalysis<MatchAnalysis>(req, (body) => {
    const home = String(body.home ?? "").trim();
    const away = String(body.away ?? "").trim();
    if (!home || !away) {
      return { error: "Indica los dos equipos a analizar." };
    }
    const competition = String(body.competition ?? "").trim();
    const date = String(body.date ?? "").trim();
    const trendContext = String(body.trendContext ?? "").trim();

    const user =
      `Analiza el próximo (o más reciente) enfrentamiento entre "${home}" (local) y "${away}" (visitante).` +
      (competition ? ` Competición: ${competition}.` : "") +
      (date ? ` Fecha aproximada del partido: ${date}.` : "") +
      (trendContext
        ? ` TENDENCIA ESTADÍSTICA PREVIA a contrastar: ${trendContext} Rellena "trendCheck" indicando si tu análisis la refuerza o la contradice.`
        : "") +
      ` Hoy es ${todayStr()}. Prioriza datos de la temporada actual.`;

    return { system: SYSTEM, user, maxTokens: 7000, maxSearches: 8 };
  });
}
