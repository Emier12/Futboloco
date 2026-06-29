import { Table2, Percent } from "lucide-react";
import type { FDLeagueData } from "@/lib/types";
import { SectionCard } from "@/components/ui/Card";
import { NoDataNote } from "@/components/ui/States";

function pctTone(p: number): string {
  if (p >= 65) return "text-win";
  if (p >= 45) return "text-draw";
  return "text-loss";
}

function zoneBorder(rank: number, total: number): string {
  if (rank <= 4) return "border-l-2 border-l-accent";
  if (rank === 5 || rank === 6) return "border-l-2 border-l-draw";
  if (total >= 6 && rank > total - 3) return "border-l-2 border-l-loss";
  return "border-l-2 border-l-transparent";
}

export function OpenDataView({ data }: { data: FDLeagueData }) {
  const standings = data.standings ?? [];
  const trends = data.trends ?? [];

  return (
    <div className="space-y-5">
      {data.notes ? <NoDataNote note={data.notes} /> : null}

      <p className="text-xs text-faint">
        Datos deterministas calculados a partir de {data.matchesPlayed} partidos reales de{" "}
        {data.league} {data.season} (fuente: football-data.co.uk).
      </p>

      {/* Clasificación */}
      {standings.length ? (
        <SectionCard title={`Clasificación · ${data.league} ${data.season}`} icon={Table2}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-muted">
                  <th className="py-2 pr-2 text-center font-medium">#</th>
                  <th className="py-2 pr-2 font-medium">Equipo</th>
                  <th className="py-2 px-1 text-center font-medium">PJ</th>
                  <th className="py-2 px-1 text-center font-medium">G</th>
                  <th className="py-2 px-1 text-center font-medium">E</th>
                  <th className="py-2 px-1 text-center font-medium">P</th>
                  <th className="py-2 px-1 text-center font-medium">GF</th>
                  <th className="py-2 px-1 text-center font-medium">GC</th>
                  <th className="py-2 px-1 text-center font-medium">DG</th>
                  <th className="py-2 px-1 text-center font-semibold text-ink">Pts</th>
                </tr>
              </thead>
              <tbody>
                {standings.map((r) => (
                  <tr
                    key={r.team}
                    className={`border-b border-line/40 transition-colors hover:bg-surface-2/40 ${zoneBorder(
                      r.rank,
                      standings.length
                    )}`}
                  >
                    <td className="py-2 pl-2 pr-2 text-center text-muted">{r.rank}</td>
                    <td className="py-2 pr-2 font-medium text-ink">{r.team}</td>
                    <td className="stat-num py-2 px-1 text-center text-muted">{r.played}</td>
                    <td className="stat-num py-2 px-1 text-center text-win">{r.win}</td>
                    <td className="stat-num py-2 px-1 text-center text-draw">{r.draw}</td>
                    <td className="stat-num py-2 px-1 text-center text-loss">{r.lose}</td>
                    <td className="stat-num py-2 px-1 text-center text-muted">{r.goalsFor}</td>
                    <td className="stat-num py-2 px-1 text-center text-muted">{r.goalsAgainst}</td>
                    <td className="stat-num py-2 px-1 text-center text-muted">
                      {r.goalDiff > 0 ? `+${r.goalDiff}` : r.goalDiff}
                    </td>
                    <td className="stat-num py-2 px-1 text-center font-bold text-accent">{r.points}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-faint">
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-accent" /> Champions
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-draw" /> Europa
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-loss" /> Descenso
            </span>
            <span>· zonas orientativas (varían según competición)</span>
          </div>
        </SectionCard>
      ) : null}

      {/* Tendencias de mercado deterministas */}
      {trends.length ? (
        <SectionCard title="Tendencias de mercado (calculadas)" icon={Percent}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-muted">
                  <th className="py-2 pr-2 font-medium">Equipo</th>
                  <th className="py-2 px-1 text-center font-medium" title="Partidos">PJ</th>
                  <th className="py-2 px-1 text-center font-medium">+1.5</th>
                  <th className="py-2 px-1 text-center font-medium">+2.5</th>
                  <th className="py-2 px-1 text-center font-medium">BTTS</th>
                  <th className="py-2 px-1 text-center font-medium" title="Portería a cero">P.0</th>
                  <th className="py-2 px-1 text-center font-medium" title="Goles a favor / partido">GF/p</th>
                  <th className="py-2 px-1 text-center font-medium" title="Goles en contra / partido">GC/p</th>
                  <th className="py-2 px-1 text-center font-medium" title="Córners / partido">Córn</th>
                  <th className="py-2 px-1 text-center font-medium" title="Tarjetas / partido">Tarj</th>
                </tr>
              </thead>
              <tbody>
                {trends.map((t) => (
                  <tr
                    key={t.team}
                    className="border-b border-line/40 transition-colors hover:bg-surface-2/40"
                  >
                    <td className="py-2 pr-2 font-medium text-ink">{t.team}</td>
                    <td className="stat-num py-2 px-1 text-center text-faint">{t.played}</td>
                    <td className={`stat-num py-2 px-1 text-center font-semibold ${pctTone(t.over15Pct)}`}>{t.over15Pct}%</td>
                    <td className={`stat-num py-2 px-1 text-center font-semibold ${pctTone(t.over25Pct)}`}>{t.over25Pct}%</td>
                    <td className={`stat-num py-2 px-1 text-center font-semibold ${pctTone(t.bttsPct)}`}>{t.bttsPct}%</td>
                    <td className={`stat-num py-2 px-1 text-center font-semibold ${pctTone(t.cleanSheetPct)}`}>{t.cleanSheetPct}%</td>
                    <td className="stat-num py-2 px-1 text-center text-ink">{t.avgGoalsFor}</td>
                    <td className="stat-num py-2 px-1 text-center text-ink">{t.avgGoalsAgainst}</td>
                    <td className="stat-num py-2 px-1 text-center text-muted">{t.avgCorners}</td>
                    <td className="stat-num py-2 px-1 text-center text-muted">{t.avgCards}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-faint">
            +1.5/+2.5 = % de sus partidos que superaron esos goles · BTTS = ambos marcan ·
            P.0 = porterías a cero. Todo calculado sobre resultados reales, sin estimaciones.
          </p>
        </SectionCard>
      ) : null}
    </div>
  );
}
