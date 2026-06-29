import type { FDLeagueData, FDStandingRow, FDTeamTrend } from "./types";

const BASE = "https://www.football-data.co.uk/mmz4281";

/** Catálogo de divisiones de football-data.co.uk (código → nombre). */
export const FD_CATALOG: { code: string; name: string; country: string }[] = [
  { code: "E0", name: "Premier League", country: "Inglaterra" },
  { code: "E1", name: "Championship", country: "Inglaterra" },
  { code: "SP1", name: "LaLiga", country: "España" },
  { code: "SP2", name: "LaLiga 2", country: "España" },
  { code: "I1", name: "Serie A", country: "Italia" },
  { code: "D1", name: "Bundesliga", country: "Alemania" },
  { code: "F1", name: "Ligue 1", country: "Francia" },
  { code: "N1", name: "Eredivisie", country: "Países Bajos" },
  { code: "P1", name: "Primeira Liga", country: "Portugal" },
  { code: "SC0", name: "Scottish Premiership", country: "Escocia" },
  { code: "T1", name: "Süper Lig", country: "Turquía" },
  { code: "B1", name: "Pro League", country: "Bélgica" },
];

export function fdName(code: string): string {
  return FD_CATALOG.find((l) => l.code === code)?.name ?? code;
}

/** Año de inicio (2025) → código de temporada de la web ("2526"). */
export function seasonCode(startYear: number): string {
  const a = String(startYear % 100).padStart(2, "0");
  const b = String((startYear + 1) % 100).padStart(2, "0");
  return a + b;
}

/* ---------- Parseo CSV ---------- */

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const cells: string[] = [];
    let cur = "";
    let inQ = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (inQ) {
        if (ch === '"') {
          if (line[i + 1] === '"') {
            cur += '"';
            i++;
          } else inQ = false;
        } else cur += ch;
      } else if (ch === ",") {
        cells.push(cur);
        cur = "";
      } else if (ch === '"') {
        inQ = true;
      } else cur += ch;
    }
    cells.push(cur);
    rows.push(cells);
  }
  return rows;
}

function num(v: string | undefined): number | null {
  if (v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

type FDMatch = {
  home: string;
  away: string;
  fthg: number | null;
  ftag: number | null;
  ftr: string | null; // H/D/A
  hc: number | null; // córners local
  ac: number | null;
  hy: number | null; // amarillas local
  ay: number | null;
  hr: number | null; // rojas local
  ar: number | null;
};

/* ---------- Acumuladores por equipo ---------- */

type Acc = {
  played: number;
  win: number;
  draw: number;
  lose: number;
  gf: number;
  ga: number;
  over15: number;
  over25: number;
  btts: number;
  cleanSheet: number;
  corners: number;
  cards: number;
};

function blank(): Acc {
  return {
    played: 0, win: 0, draw: 0, lose: 0, gf: 0, ga: 0,
    over15: 0, over25: 0, btts: 0, cleanSheet: 0, corners: 0, cards: 0,
  };
}

const pct = (n: number, d: number) => (d > 0 ? Math.round((n / d) * 100) : 0);
const avg = (n: number, d: number) => (d > 0 ? Math.round((n / d) * 100) / 100 : 0);

/** Descarga el CSV de una liga/temporada y calcula clasificación + tendencias. */
export async function getOpenLeagueData(
  code: string,
  startYear: number
): Promise<FDLeagueData> {
  const sc = seasonCode(startYear);
  const url = `${BASE}/${sc}/${code}.csv`;

  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(
      `No se pudo descargar la temporada (${code} ${sc}). Puede que aún no exista en football-data.co.uk (HTTP ${res.status}).`
    );
  }
  const text = await res.text();
  const rows = parseCsv(text);
  if (rows.length < 2) {
    throw new Error("El archivo de datos llegó vacío o con formato inesperado.");
  }

  const header = rows[0];
  const idx: Record<string, number> = {};
  header.forEach((h, i) => (idx[h.trim()] = i));
  const get = (r: string[], key: string) =>
    idx[key] !== undefined ? r[idx[key]] : undefined;

  const matches: FDMatch[] = [];
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const home = (get(r, "HomeTeam") ?? "").trim();
    const away = (get(r, "AwayTeam") ?? "").trim();
    if (!home || !away) continue;
    matches.push({
      home,
      away,
      fthg: num(get(r, "FTHG")),
      ftag: num(get(r, "FTAG")),
      ftr: (get(r, "FTR") ?? "").trim() || null,
      hc: num(get(r, "HC")),
      ac: num(get(r, "AC")),
      hy: num(get(r, "HY")),
      ay: num(get(r, "AY")),
      hr: num(get(r, "HR")),
      ar: num(get(r, "AR")),
    });
  }

  const acc = new Map<string, Acc>();
  const ensure = (t: string) => {
    if (!acc.has(t)) acc.set(t, blank());
    return acc.get(t)!;
  };

  let played = 0;
  for (const m of matches) {
    if (m.fthg === null || m.ftag === null || !m.ftr) continue; // solo jugados
    played++;
    const h = ensure(m.home);
    const a = ensure(m.away);
    h.played++; a.played++;
    h.gf += m.fthg; h.ga += m.ftag;
    a.gf += m.ftag; a.ga += m.fthg;

    if (m.ftr === "H") { h.win++; a.lose++; }
    else if (m.ftr === "A") { a.win++; h.lose++; }
    else { h.draw++; a.draw++; }

    const totalGoals = m.fthg + m.ftag;
    const over15 = totalGoals > 1.5 ? 1 : 0;
    const over25 = totalGoals > 2.5 ? 1 : 0;
    const btts = m.fthg > 0 && m.ftag > 0 ? 1 : 0;
    h.over15 += over15; a.over15 += over15;
    h.over25 += over25; a.over25 += over25;
    h.btts += btts; a.btts += btts;
    if (m.ftag === 0) h.cleanSheet++;
    if (m.fthg === 0) a.cleanSheet++;

    if (m.hc !== null) h.corners += m.hc;
    if (m.ac !== null) a.corners += m.ac;
    h.cards += (m.hy ?? 0) + (m.hr ?? 0);
    a.cards += (m.ay ?? 0) + (m.ar ?? 0);
  }

  const standings: FDStandingRow[] = [...acc.entries()]
    .map(([team, s]) => ({
      rank: 0,
      team,
      played: s.played,
      win: s.win,
      draw: s.draw,
      lose: s.lose,
      goalsFor: s.gf,
      goalsAgainst: s.ga,
      goalDiff: s.gf - s.ga,
      points: s.win * 3 + s.draw,
    }))
    .sort(
      (x, y) =>
        y.points - x.points ||
        y.goalDiff - x.goalDiff ||
        y.goalsFor - x.goalsFor ||
        x.team.localeCompare(y.team)
    )
    .map((row, i) => ({ ...row, rank: i + 1 }));

  const trends: FDTeamTrend[] = [...acc.entries()]
    .map(([team, s]) => ({
      team,
      played: s.played,
      over15Pct: pct(s.over15, s.played),
      over25Pct: pct(s.over25, s.played),
      bttsPct: pct(s.btts, s.played),
      cleanSheetPct: pct(s.cleanSheet, s.played),
      avgGoalsFor: avg(s.gf, s.played),
      avgGoalsAgainst: avg(s.ga, s.played),
      avgCorners: avg(s.corners, s.played),
      avgCards: avg(s.cards, s.played),
    }))
    .sort((x, y) => y.over25Pct - x.over25Pct || x.team.localeCompare(y.team));

  return {
    league: fdName(code),
    country: FD_CATALOG.find((l) => l.code === code)?.country ?? "",
    season: `${startYear}/${String((startYear + 1) % 100).padStart(2, "0")}`,
    matchesPlayed: played,
    standings,
    trends,
    notes:
      played === 0
        ? "No hay partidos jugados todavía en esta temporada (o aún no hay datos publicados)."
        : null,
  };
}
