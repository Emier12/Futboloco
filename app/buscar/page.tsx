"use client";

import { Search } from "lucide-react";
import type {
  H2HPlayedMatch,
  StatCompareRow,
  IndivCategory,
  IndivPlayer,
  PlayerPropsAnalysis,
} from "@/lib/types";
import { PageHeader } from "@/components/ui/PageHeader";
import { MatchHeader } from "@/components/match/MatchHeader";
import { MatchSectionTabs } from "@/components/match/MatchSectionTabs";
import { H2HMatchRow } from "@/components/match/H2HMatchRow";
import { IndividualStatsTable } from "@/components/match/IndividualStatsTable";
import { PlayerPropsView } from "@/components/match/PlayerPropsView";
import { useCompetitionTheme } from "@/lib/useCompetitionTheme";
import { CompetitionMotif } from "@/components/ui/CompetitionMotif";

const r = (
  label: string,
  home: string,
  away: string,
  homeVal: number,
  awayVal: number,
  lowerBetter = false
): StatCompareRow => ({ label, home, away, homeVal, awayVal, lowerBetter });

// Partido 1: datos REALES de las capturas (Países Bajos 2-2 Japón).
const REAL_MATCH: H2HPlayedMatch = {
  date: "14.06.26",
  competition: "Mundial 2026 · Campeonato del Mundo",
  home: "Países Bajos",
  away: "Japón",
  homeScore: 2,
  awayScore: 2,
  categories: [
    {
      category: "Principales",
      rows: [
        r("Goles esperados (xG)", "0.79", "0.59", 0.79, 0.59),
        r("Posesión", "60%", "40%", 60, 40),
        r("Remates totales", "10", "10", 10, 10),
        r("Remates a puerta", "6", "3", 6, 3),
        r("Grandes ocasiones", "0", "0", 0, 0),
        r("Córneres", "5", "4", 5, 4),
        r("Pases", "88% (463/524)", "84% (286/341)", 88, 84),
        r("Tarjetas amarillas", "3", "0", 3, 0, true),
      ],
    },
    {
      category: "Remates",
      rows: [
        r("Goles esperados (xG)", "0.79", "0.59", 0.79, 0.59),
        r("xG a puerta (xGOT)", "2.16", "1.32", 2.16, 1.32),
        r("Remates totales", "10", "10", 10, 10),
        r("Remates a puerta", "6", "3", 6, 3),
        r("Remates fuera", "3", "6", 3, 6, true),
        r("Remates rechazados", "1", "1", 1, 1),
        r("Remates dentro del área", "10", "6", 10, 6),
        r("Remates fuera del área", "0", "4", 0, 4),
        r("Al palo", "0", "0", 0, 0),
        r("Goles de cabeza", "1", "0", 1, 0),
      ],
    },
    {
      category: "Ataque",
      rows: [
        r("Grandes ocasiones", "0", "0", 0, 0),
        r("Córneres", "5", "4", 5, 4),
        r("Toques en el área rival", "33", "19", 33, 19),
        r("Pases entre líneas completados", "0", "1", 0, 1),
        r("Fueras de juego", "1", "0", 1, 0, true),
        r("Tiros libres", "7", "7", 7, 7),
      ],
    },
    {
      category: "Pases",
      rows: [
        r("Pases", "88% (463/524)", "84% (286/341)", 88, 84),
        r("Pases largos", "46% (16/35)", "35% (13/37)", 46, 35),
        r("Pases en el tercio final", "82% (134/164)", "71% (81/114)", 82, 71),
        r("Centros", "38% (8/21)", "26% (6/23)", 38, 26),
        r("Asistencias esperadas (xA)", "1.29", "0.58", 1.29, 0.58),
        r("Saques de banda", "21", "19", 21, 19),
      ],
    },
    {
      category: "Defensa",
      rows: [
        r("Faltas", "7", "7", 7, 7, true),
        r("Entradas", "45% (5/11)", "91% (10/11)", 45, 91),
        r("Duelos ganados", "44", "29", 44, 29),
        r("Despejes", "23", "33", 23, 33),
        r("Interceptaciones", "7", "4", 7, 4),
        r("Errores conducentes a remate", "0", "0", 0, 0, true),
        r("Errores conducentes a gol", "0", "0", 0, 0, true),
      ],
    },
    {
      category: "Portería",
      rows: [
        r("Paradas", "1", "4", 1, 4),
        r("xGOT enfrentados", "1.32", "2.16", 1.32, 2.16, true),
        r("Goles evitados", "-0.68", "0.16", -0.68, 0.16),
      ],
    },
  ],
};

// Partidos 2-5: datos de ejemplo (solo categoría Principales) para mostrar el desplegable.
function sample(
  date: string,
  hs: number,
  as: number,
  rows: StatCompareRow[]
): H2HPlayedMatch {
  return {
    date,
    competition: "Mundial 2026 · clasificación / amistoso",
    home: "Países Bajos",
    away: "Japón",
    homeScore: hs,
    awayScore: as,
    categories: [{ category: "Principales", rows }],
  };
}

const H2H: H2HPlayedMatch[] = [
  REAL_MATCH,
  sample("11.10.25", 1, 0, [
    r("Goles esperados (xG)", "1.42", "0.71", 1.42, 0.71),
    r("Posesión", "63%", "37%", 63, 37),
    r("Remates totales", "14", "6", 14, 6),
    r("Remates a puerta", "5", "2", 5, 2),
    r("Córneres", "7", "2", 7, 2),
    r("Tarjetas amarillas", "1", "2", 1, 2, true),
  ]),
  sample("26.03.25", 2, 3, [
    r("Goles esperados (xG)", "1.88", "2.05", 1.88, 2.05),
    r("Posesión", "55%", "45%", 55, 45),
    r("Remates totales", "12", "11", 12, 11),
    r("Remates a puerta", "5", "6", 5, 6),
    r("Córneres", "6", "5", 6, 5),
    r("Tarjetas amarillas", "2", "1", 2, 1, true),
  ]),
  sample("09.09.24", 0, 0, [
    r("Goles esperados (xG)", "0.94", "0.88", 0.94, 0.88),
    r("Posesión", "58%", "42%", 58, 42),
    r("Remates totales", "9", "8", 9, 8),
    r("Remates a puerta", "2", "2", 2, 2),
    r("Córneres", "4", "3", 4, 3),
    r("Tarjetas amarillas", "1", "1", 1, 1, true),
  ]),
  sample("15.11.23", 3, 1, [
    r("Goles esperados (xG)", "2.31", "0.97", 2.31, 0.97),
    r("Posesión", "61%", "39%", 61, 39),
    r("Remates totales", "16", "7", 16, 7),
    r("Remates a puerta", "8", "3", 8, 3),
    r("Córneres", "8", "2", 8, 2),
    r("Tarjetas amarillas", "0", "3", 0, 3, true),
  ]),
];

// ---- Estadísticas individuales (por jugador) ----
const PCOLS = [
  "Remates totales",
  "xG",
  "Pases completados",
  "Toques",
  "Toques área rival",
  "Regates",
];

const ip = (
  name: string,
  position: string,
  team: "home" | "away",
  rating: number,
  values: (string | number | null)[]
): IndivPlayer => ({ name, position, team, rating, values });

const emptyCat = (c: string): IndivCategory => ({ category: c, columns: [], players: [] });
const SUBCATS = ["Remates", "Ataque", "Pases", "Defensa", "Portería", "General"];

// Partido 1: datos REALES de tu captura (principales).
const MATCH1_INDIV: IndivCategory[] = [
  {
    category: "Principales",
    columns: PCOLS,
    players: [
      ip("van Hecke J. P.", "Defensa central", "home", 7.8, [1, 0.12, "87/95 (92%)", 106, 2, "-"]),
      ip("Kamada D.", "Centrocampista", "away", 7.7, [1, 0.14, "48/59 (81%)", 73, 3, "1/2 (50%)"]),
      ip("Summerville C.", "Extremo", "home", 7.7, [1, 0.02, "25/29 (86%)", 39, 3, "1/1 (100%)"]),
      ip("van Dijk V.", "Defensa central", "home", 7.7, [1, 0.06, "95/103 (92%)", 114, 2, "0/1 (0%)"]),
      ip("de Jong F.", "Centrocampista", "home", 7.6, ["-", "-", "69/73 (95%)", 85, "-", "1/1 (100%)"]),
      ip("Gravenberch R.", "Centrocampista", "home", 7.3, ["-", "-", "22/25 (88%)", 37, 2, "2/3 (66%)"]),
      ip("Nakamura K.", "Carrilero", "away", 7.2, [3, 0.08, "28/31 (90%)", 50, 3, "1/1 (100%)"]),
      ip("Dumfries D.", "Lateral", "home", 7.1, ["-", "-", "33/38 (87%)", 57, 3, "-"]),
    ],
  },
  ...SUBCATS.map(emptyCat),
];

function sampleIndiv(players: IndivPlayer[]): IndivCategory[] {
  return [{ category: "Principales", columns: PCOLS, players }, ...SUBCATS.map(emptyCat)];
}

const INDIV: IndivCategory[][] = [
  MATCH1_INDIV,
  sampleIndiv([
    ip("Gakpo C.", "Extremo", "home", 7.6, [4, 0.51, "29/34 (85%)", 52, 5, "2/4 (50%)"]),
    ip("Endo W.", "Pivote", "away", 7.1, [0, 0.0, "41/47 (87%)", 66, 1, "0/1 (0%)"]),
    ip("Depay M.", "Delantero", "home", 7.0, [3, 0.62, "18/26 (69%)", 31, 4, "1/2 (50%)"]),
  ]),
  sampleIndiv([
    ip("Mitoma K.", "Extremo", "away", 7.9, [3, 0.44, "31/38 (82%)", 55, 6, "5/7 (71%)"]),
    ip("Reijnders T.", "Centrocampista", "home", 7.0, [1, 0.10, "55/61 (90%)", 72, 2, "1/1 (100%)"]),
    ip("Ueda A.", "Delantero", "away", 7.3, [4, 0.88, "12/18 (67%)", 24, 5, "0/1 (0%)"]),
  ]),
  sampleIndiv([
    ip("Frimpong J.", "Carrilero", "home", 6.9, [1, 0.07, "27/33 (82%)", 44, 3, "2/3 (66%)"]),
    ip("Kubo T.", "Extremo", "away", 7.4, [2, 0.21, "26/30 (87%)", 48, 4, "3/5 (60%)"]),
  ]),
  sampleIndiv([
    ip("Xavi S.", "Delantero", "home", 8.1, [5, 1.12, "20/24 (83%)", 35, 7, "1/2 (50%)"]),
    ip("Doan R.", "Extremo", "away", 6.8, [1, 0.09, "22/27 (81%)", 39, 2, "1/3 (33%)"]),
  ]),
];

// ---- Props de jugador (se generan AUTOMÁTICAMENTE al buscar el partido) ----
const PROPS_DATA: PlayerPropsAnalysis = {
  dataAvailable: true,
  contextSummary:
    "Partido con dos selecciones que generan muchos remates; Países Bajos domina la posesión y Japón corre al espacio. Buen escenario para props ofensivos de los extremos.",
  home: {
    team: "Países Bajos",
    props: [
      {
        player: "Cody Gakpo",
        market: "Remates a puerta",
        line: "1+",
        hits: 9,
        total: 10,
        confidence: "alta",
        reasoning:
          "Acumula tiros entre líneas; ante un bloque que concede remates, su 9/10 reciente se sostiene.",
      },
      {
        player: "Memphis Depay",
        market: "Remates",
        line: "2+",
        hits: 8,
        total: 10,
        confidence: "alta",
        reasoning: "Es el principal rematador; dispara desde fuera del área con frecuencia.",
      },
      {
        player: "Denzel Dumfries",
        market: "Faltas recibidas",
        line: "1+",
        hits: 6,
        total: 10,
        confidence: "media",
        reasoning: "Sus subidas por banda suelen acabar en falta, aunque depende del rival directo.",
      },
    ],
  },
  away: {
    team: "Japón",
    props: [
      {
        player: "Kaoru Mitoma",
        market: "Remates a puerta",
        line: "1+",
        hits: 7,
        total: 10,
        confidence: "media",
        reasoning: "Encara y dispara, pero ante una defensa alta como la neerlandesa puede tener menos espacio.",
      },
      {
        player: "Wataru Endo",
        market: "Faltas cometidas",
        line: "1+",
        hits: 8,
        total: 10,
        confidence: "alta",
        reasoning: "Pivote de corte; comete faltas tácticas con regularidad para frenar transiciones.",
      },
    ],
  },
};

export default function BuscarPage() {
  const theme = useCompetitionTheme("Mundial");

  const estadisticas = (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-sm font-semibold text-ink">
          Últimos 5 enfrentamientos directos
        </h3>
        <span className="text-xs text-faint">Toca una fila para ver sus estadísticas</span>
      </div>
      {H2H.map((m, i) => (
        <H2HMatchRow key={i} match={m} defaultOpen={i === 0} />
      ))}
    </div>
  );

  const resumen = (
    <div className="space-y-4">
      <div className="panel-2 p-4">
        <h3 className="font-display text-sm font-semibold text-ink">Props de jugador</h3>
        <p className="mt-1 text-xs text-muted">
          Se generan automáticamente al buscar el partido: apuestas de jugador con su racha
          reciente y el contexto que favorece (o no) que se cumplan.
        </p>
      </div>
      <PlayerPropsView data={PROPS_DATA} />
    </div>
  );

  const individuales = (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-sm font-semibold text-ink">
          Estadísticas individuales · últimos 5 enfrentamientos
        </h3>
        <span className="text-xs text-faint">Toca una fila para ver los jugadores</span>
      </div>
      {H2H.map((m, i) => (
        <H2HMatchRow
          key={i}
          match={m}
          defaultOpen={i === 0}
          body={
            <IndividualStatsTable
              categories={INDIV[i]}
              homeName={m.home}
              awayName={m.away}
            />
          }
        />
      ))}
    </div>
  );

  return (
    <div>
      <div className="pointer-events-none fixed inset-0 -z-10">
        <CompetitionMotif type={theme.pattern} opacity={0.04} />
      </div>

      <PageHeader icon={Search} title="Buscar Partido">
        Prototipo de la vista unificada. El partido de mañana arriba; al pulsar
        “Estadísticas”, sus últimos 5 enfrentamientos directos, cada uno desplegable con
        las estadísticas completas del partido.
      </PageHeader>

      <div className="space-y-5">
        {/* El partido de mañana (aún no jugado → 0-0) */}
        <MatchHeader
          competition="Campeonato del Mundo"
          stage="Jornada 2 · mañana"
          home="Países Bajos"
          away="Japón"
          homeRank="FIFA: 8"
          awayRank="FIFA: 18"
          homeScore={null}
          awayScore={null}
          date="20.06.2026"
          time="21:00"
          status="Programado"
        />

        {/* Botones de sección + contenido (Resumen por defecto, con props automáticos) */}
        <MatchSectionTabs
          resumen={resumen}
          estadisticas={estadisticas}
          individuales={individuales}
        />
      </div>

      <p className="mt-6 text-center text-xs text-faint">
        Prototipo: el 1.er partido usa datos reales de tus capturas; los demás son de
        ejemplo. En la versión final, la IA traerá los 5 H2H reales con sus estadísticas.
      </p>
    </div>
  );
}
