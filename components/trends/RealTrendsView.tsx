import { Flame } from "lucide-react";
import type { FDLeagueData } from "@/lib/types";
import { SectionCard } from "@/components/ui/Card";

export type RealMarketKey = "over15Pct" | "over25Pct" | "bttsPct" | "cleanSheetPct";

function tone(p: number): string {
  if (p >= 65) return "text-win";
  if (p >= 45) return "text-draw";
  return "text-loss";
}
function barTone(p: number): string {
  if (p >= 65) return "bg-win";
  if (p >= 45) return "bg-draw";
  return "bg-loss";
}

export function RealTrendsView({
  data,
  marketKey,
  marketLabel,
}: {
  data: FDLeagueData;
  marketKey: RealMarketKey;
  marketLabel: string;
}) {
  const rows = [...(data.trends ?? [])].sort((a, b) => b[marketKey] - a[marketKey]);

  return (
    <SectionCard title={`${data.league} ${data.season} · ${marketLabel}`} icon={Flame}>
      <p className="mb-3 text-xs text-faint">
        Ranking determinista calculado sobre {data.matchesPlayed} partidos reales de la
        temporada (fuente: football-data.co.uk). El % es la proporción de partidos de cada
        equipo que cumplieron “{marketLabel}”.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-muted">
              <th className="py-2 pr-2 text-center font-medium">#</th>
              <th className="py-2 pr-2 font-medium">Equipo</th>
              <th className="py-2 px-2 text-center font-medium">Racha</th>
              <th className="py-2 px-2 font-medium">% cumplimiento</th>
              <th className="py-2 px-1 text-center font-medium" title="Goles a favor / partido">GF/p</th>
              <th className="py-2 px-1 text-center font-medium" title="Goles en contra / partido">GC/p</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((t, i) => {
              const pct = t[marketKey];
              const hits = Math.round((pct / 100) * t.played);
              return (
                <tr
                  key={t.team}
                  className="border-b border-line/40 transition-colors hover:bg-surface-2/40"
                >
                  <td className="py-2 pr-2 text-center text-muted">{i + 1}</td>
                  <td className="py-2 pr-2 font-medium text-ink">{t.team}</td>
                  <td className="stat-num py-2 px-2 text-center text-muted">
                    {hits}/{t.played}
                  </td>
                  <td className="py-2 px-2">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-surface-2">
                        <div
                          className={`h-full rounded-full ${barTone(pct)}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className={`stat-num text-sm font-semibold ${tone(pct)}`}>
                        {pct}%
                      </span>
                    </div>
                  </td>
                  <td className="stat-num py-2 px-1 text-center text-ink">{t.avgGoalsFor}</td>
                  <td className="stat-num py-2 px-1 text-center text-ink">{t.avgGoalsAgainst}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </SectionCard>
  );
}
