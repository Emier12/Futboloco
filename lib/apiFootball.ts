import type { LeagueData, LeagueFixture, LeagueStandingRow } from "./types";

const BASE = "https://v3.football.api-sports.io";

/** Catálogo de ligas con sus IDs de API-Football (estables). */
export const LEAGUE_CATALOG: { id: number; name: string; country: string }[] = [
  { id: 39, name: "Premier League", country: "Inglaterra" },
  { id: 140, name: "LaLiga", country: "España" },
  { id: 135, name: "Serie A", country: "Italia" },
  { id: 78, name: "Bundesliga", country: "Alemania" },
  { id: 61, name: "Ligue 1", country: "Francia" },
  { id: 94, name: "Primeira Liga", country: "Portugal" },
  { id: 88, name: "Eredivisie", country: "Países Bajos" },
  { id: 2, name: "Champions League", country: "Europa" },
  { id: 3, name: "Europa League", country: "Europa" },
  { id: 1, name: "Copa del Mundo", country: "Mundial" },
];

export function leagueName(id: number): string {
  return LEAGUE_CATALOG.find((l) => l.id === id)?.name ?? `Liga ${id}`;
}

function getKey(): string {
  const k = process.env.API_FOOTBALL_KEY;
  if (!k) {
    throw new Error(
      "Falta API_FOOTBALL_KEY. Crea una key gratis en dashboard.api-football.com y añádela a tu .env.local."
    );
  }
  return k;
}

/** Llama a un endpoint de API-Football y detecta los errores lógicos (que llegan con HTTP 200). */
async function af<T = unknown>(pathQuery: string): Promise<T[]> {
  const res = await fetch(`${BASE}${pathQuery}`, {
    headers: { "x-apisports-key": getKey() },
    cache: "no-store",
  });

  let json: {
    response?: T[];
    errors?: unknown;
  };
  try {
    json = (await res.json()) as typeof json;
  } catch {
    throw new Error(`API-Football devolvió una respuesta no válida (HTTP ${res.status}).`);
  }

  const errs = json.errors;
  const hasErr =
    errs &&
    (Array.isArray(errs) ? errs.length > 0 : Object.keys(errs as object).length > 0);
  if (hasErr) {
    const msg = Array.isArray(errs)
      ? errs.join("; ")
      : Object.values(errs as Record<string, string>).join("; ");
    throw new Error(`API-Football: ${msg}`);
  }

  return json.response ?? [];
}

/* ---------- Mapeo de respuestas crudas a nuestros tipos ---------- */

interface RawStanding {
  rank: number;
  team: { name: string; logo: string | null };
  all: {
    played: number;
    win: number;
    draw: number;
    lose: number;
    goals: { for: number; against: number };
  };
  goalsDiff: number;
  points: number;
  form: string | null;
}

interface RawFixture {
  fixture: { id: number; date: string; status: { short: string } };
  teams: {
    home: { name: string; logo: string | null };
    away: { name: string; logo: string | null };
  };
  goals: { home: number | null; away: number | null };
  league: { round: string | null };
}

function mapFixture(f: RawFixture): LeagueFixture {
  return {
    id: f.fixture.id,
    date: f.fixture.date,
    status: f.fixture.status.short,
    home: f.teams.home.name,
    away: f.teams.away.name,
    homeLogo: f.teams.home.logo,
    awayLogo: f.teams.away.logo,
    homeGoals: f.goals.home,
    awayGoals: f.goals.away,
    round: f.league.round,
  };
}

/** Descarga clasificación + últimos resultados + próximos partidos de una liga/temporada. */
export async function getLeagueData(
  leagueId: number,
  season: number
): Promise<LeagueData> {
  // La clasificación es el dato núcleo: si falla (p. ej. temporada fuera del plan), propaga el error.
  const standingsResp = await af<{
    league: { name: string; country: string; standings: RawStanding[][] };
  }>(`/standings?league=${leagueId}&season=${season}`);

  const leagueObj = standingsResp[0]?.league;
  const table = leagueObj?.standings?.[0] ?? [];
  const standings: LeagueStandingRow[] = table.map((r) => ({
    rank: r.rank,
    team: r.team.name,
    logo: r.team.logo,
    played: r.all.played,
    win: r.all.win,
    draw: r.all.draw,
    lose: r.all.lose,
    goalsFor: r.all.goals.for,
    goalsAgainst: r.all.goals.against,
    goalDiff: r.goalsDiff,
    points: r.points,
    form: r.form,
  }));

  // Resultados y próximos partidos: best-effort. Pedimos TODOS los partidos de la
  // temporada en una sola llamada (los parámetros last/next no están en el plan gratuito)
  // y los repartimos nosotros entre jugados (recientes) y pendientes (próximos).
  let recent: LeagueFixture[] = [];
  let upcoming: LeagueFixture[] = [];
  try {
    const all = (
      await af<RawFixture>(`/fixtures?league=${leagueId}&season=${season}`)
    ).map(mapFixture);
    all.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const played = all.filter((f) => f.homeGoals !== null && f.awayGoals !== null);
    const pending = all.filter((f) => f.homeGoals === null || f.awayGoals === null);
    recent = played.slice(-15).reverse(); // más reciente primero
    upcoming = pending.slice(0, 10); // cronológico
  } catch {
    /* sin fixtures (p. ej. plan o temporada limitada) */
  }

  return {
    league: leagueObj?.name ?? leagueName(leagueId),
    country: leagueObj?.country ?? null,
    season,
    standings,
    recent,
    upcoming,
    notes:
      standings.length === 0
        ? "No se encontró clasificación para esta liga/temporada (puede no estar incluida en tu plan gratuito)."
        : null,
  };
}
