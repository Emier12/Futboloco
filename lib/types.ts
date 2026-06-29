// ===== Tipos compartidos entre API y frontend =====

export type Source = { url: string; title: string };

export type Meta = {
  sources: Source[];
  searchRequests: number;
  usage: { input: number; output: number };
};

export type ApiResponse<T> = { data: T; meta: Meta };

export type FormResult = "W" | "D" | "L";
export type Confidence = "alta" | "media" | "baja";

// ---------- Módulo 1: Analizador de Partidos ----------
export type TeamMatchProfile = {
  name: string;
  last5: FormResult[];
  morale: string;
  absences: string[];
  context: string;
  style: string;
};

/** Conjunto de métricas comparables (por partido) de un equipo en una ventana dada. */
export type StatLine = {
  // General
  goalsForPerGame: number | null;
  goalsAgainstPerGame: number | null;
  possession: number | null;
  // Ataque
  shotsPerGame: number | null; // remates
  shotsOnTargetPerGame: number | null; // remates a puerta
  xg: number | null;
  // Defensa
  tacklesPerGame: number | null; // entradas
  interceptionsPerGame: number | null; // intercepciones
  foulsCommittedPerGame: number | null; // faltas cometidas
  foulsDrawnPerGame: number | null; // faltas recibidas
  xga: number | null;
  // Portería
  savesPerGame: number | null; // atajadas / paradas del portero
};

export type StatWindowKey = "season" | "last10" | "h2h";

/** Una ventana estadística (temporada / últimos 10 / últimos 5 H2H) con local y visitante. */
export type StatWindow = {
  key: StatWindowKey;
  label: string;
  available: boolean;
  home: StatLine;
  away: StatLine;
  note?: string | null;
};

export type BetPick = {
  market: string;
  selection: string;
  confidence: Confidence;
  rationale: string;
};

export type ComboLeg = { market: string; selection: string };

export type ComboPick = {
  label: string;
  legs: ComboLeg[];
  confidence: Confidence;
  rationale: string;
};

export type H2HMatch = {
  date: string;
  result: string;
  competition?: string;
};

/** Contraste entre una tendencia estadística precargada (Módulo 5) y el análisis. */
export type TrendCheck = {
  trend: string;
  verdict: string; // "doble confirmación" | "señales mixtas" | "contradicción"
  reasoning: string;
};

export type MatchAnalysis = {
  dataAvailable: boolean;
  summary: string;
  fixture: {
    home: string;
    away: string;
    date: string | null;
    time: string | null;
    stadium: string | null;
    competition: string | null;
  };
  home: TeamMatchProfile;
  away: TeamMatchProfile;
  statWindows: StatWindow[];
  tactical: string;
  h2h: { summary: string; recent: H2HMatch[] };
  mainPick: BetPick;
  picks: BetPick[];
  combos: ComboPick[];
  trendCheck?: TrendCheck | null;
  notes?: string;
};

// ---------- Props de jugadores (dentro del Analizador de Partidos) ----------
export type PlayerProp = {
  player: string;
  market: string; // "Faltas cometidas" | "Faltas recibidas" | "Entradas" | "Remates" | "Remates a puerta"...
  line: string; // "1+" | "2+"
  hits: number | null; // X (partidos en los que se cumplió)
  total: number | null; // Y (partidos considerados)
  confidence: Confidence; // confianza ajustada al contexto del partido
  reasoning: string; // por qué el contexto del partido favorece o pone en riesgo el prop
};

export type TeamProps = {
  team: string;
  props: PlayerProp[];
};

export type PlayerPropsAnalysis = {
  dataAvailable: boolean;
  contextSummary: string; // factores del partido que influyen en los props
  home: TeamProps;
  away: TeamProps;
  notes?: string;
};

// ---------- Módulo 3: Comparador de Jugadores ----------
export type PlayerMeta = {
  name: string;
  team: string | null;
  position: string | null;
  age: number | null;
  league: string | null;
  dataAvailable: boolean;
  notes?: string;
};

/** Un stat con un valor por jugador (alineado para tabla comparativa). */
export type ComparedStat = {
  label: string;
  per90?: boolean;
  values: { player: string; value: number | null }[];
};

export type ComparedCategory = {
  category: string;
  stats: ComparedStat[];
};

export type RadarAxis = { key: string; label: string };

export type PlayersComparison = {
  players: PlayerMeta[];
  categories: ComparedCategory[];
  radar: {
    axes: RadarAxis[];
    values: { player: string; scores: { key: string; value: number }[] }[];
  };
  verdict: string;
};

// ---------- Módulo 2: Choque de Estilos ----------
export type StyleMetric = { label: string; value: string | number | null };
export type StyleAxis = { key: string; label: string; value: number };

export type TeamStyle = {
  name: string;
  dataAvailable: boolean;
  styleLabel: string;
  descriptors: string[];
  metrics: StyleMetric[];
  axes: StyleAxis[];
  notes?: string;
};

export type StyleClash = {
  teamA: TeamStyle;
  teamB: TeamStyle;
  interpretation: string;
  whoImposes: { team: string; reasoning: string };
};

// ---------- Módulo 4: Ficha individual ----------
export type ScoutKV = { label: string; value: string };
export type ScoutStat = { label: string; value: string | number | null };

export type ScoutingReport = {
  type: "jugador" | "equipo";
  name: string;
  dataAvailable: boolean;
  general: ScoutKV[];
  seasonStats: ScoutStat[];
  form: {
    summary: string;
    recent: {
      date?: string;
      opponent?: string;
      result?: string;
      note?: string;
    }[];
  };
  strengths: string[];
  weaknesses: string[];
  marketContext?: string;
  notes?: string;
};

// ---------- Módulo 5: Filtros de Tendencias por Liga ----------
export type TrendNextMatch = {
  opponent: string | null;
  date: string | null;
  home: boolean | null; // true si el equipo juega en casa el próximo partido
};

export type TrendRow = {
  team: string;
  streak: string; // texto legible "8/10"
  hits: number | null; // partidos que cumplieron el filtro
  total: number | null; // partidos considerados
  pct: number | null; // % de cumplimiento (0-100)
  nextMatch: TrendNextMatch;
};

/** Par de equipos de la tabla que se enfrentan entre sí en su próximo partido. */
export type TrendMatchup = {
  home: string;
  away: string;
  date: string | null;
  note: string;
};

export type TrendsTable = {
  league: string;
  market: string;
  dataAvailable: boolean;
  rows: TrendRow[];
  matchups: TrendMatchup[];
  notes?: string;
};

export type TrendsCacheEntry = {
  data: TrendsTable;
  updatedAt: number; // epoch ms
};

// ---------- Integración API-Football (Base de datos en vivo) ----------
export type LeagueStandingRow = {
  rank: number;
  team: string;
  logo: string | null;
  played: number;
  win: number;
  draw: number;
  lose: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDiff: number;
  points: number;
  form: string | null; // "WWDLW" (último a la derecha)
};

export type LeagueFixture = {
  id: number;
  date: string; // ISO
  status: string; // "FT", "NS", "1H"...
  home: string;
  away: string;
  homeLogo: string | null;
  awayLogo: string | null;
  homeGoals: number | null;
  awayGoals: number | null;
  round: string | null;
};

export type LeagueData = {
  league: string;
  country: string | null;
  season: number;
  standings: LeagueStandingRow[];
  recent: LeagueFixture[]; // últimos resultados
  upcoming: LeagueFixture[]; // próximos partidos
  notes?: string | null;
};

export type LeagueDataCacheEntry = {
  data: LeagueData;
  updatedAt: number; // epoch ms
};

// ---------- Integración football-data.co.uk (datos abiertos, CSV) ----------
export type FDStandingRow = {
  rank: number;
  team: string;
  played: number;
  win: number;
  draw: number;
  lose: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDiff: number;
  points: number;
};

/** Tendencias deterministas por equipo, calculadas a partir de resultados reales. */
export type FDTeamTrend = {
  team: string;
  played: number;
  over15Pct: number;
  over25Pct: number;
  bttsPct: number;
  cleanSheetPct: number;
  avgGoalsFor: number;
  avgGoalsAgainst: number;
  avgCorners: number;
  avgCards: number;
};

export type FDLeagueData = {
  league: string;
  country: string;
  season: string;
  matchesPlayed: number;
  standings: FDStandingRow[];
  trends: FDTeamTrend[];
  notes?: string | null;
};

export type FDLeagueCacheEntry = {
  data: FDLeagueData;
  updatedAt: number; // epoch ms
};

// ---------- Estadísticas detalladas de un partido jugado (para el H2H desplegable) ----------
export type StatCompareRow = {
  label: string;
  home: string; // valor mostrado (ej. "60%", "88% (463/524)")
  away: string;
  homeVal: number; // valor numérico para dimensionar la barra
  awayVal: number;
  lowerBetter?: boolean; // true si menos es mejor (faltas, tarjetas…)
};

export type StatCategory = { category: string; rows: StatCompareRow[] };

export type H2HPlayedMatch = {
  date: string;
  competition?: string;
  home: string;
  away: string;
  homeScore: number;
  awayScore: number;
  homeLogo?: string | null;
  awayLogo?: string | null;
  categories: StatCategory[]; // estadísticas completas del partido ([] si no hay)
};

// ---------- Estadísticas individuales (por jugador) de un partido ----------
export type IndivPlayer = {
  name: string;
  position: string;
  team: "home" | "away";
  rating: number | null;
  values: (string | number | null)[]; // alineados con las columnas de su categoría
};

export type IndivCategory = {
  category: string; // "Principales", "Remates", ...
  columns: string[]; // etiquetas de columna (además de Jugador y Rating)
  players: IndivPlayer[]; // [] si no hay datos para esa categoría
};
