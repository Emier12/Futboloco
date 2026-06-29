import Link from "next/link";
import { Flame, Home, Plane, ArrowRight, Zap } from "lucide-react";
import type { TrendsTable, TrendRow } from "@/lib/types";
import { SectionCard } from "@/components/ui/Card";
import { NoDataNote } from "@/components/ui/States";

function pctColor(pct: number | null): string {
  if (pct === null) return "text-muted";
  if (pct >= 70) return "text-win";
  if (pct >= 50) return "text-draw";
  return "text-loss";
}

function pctBarColor(pct: number | null): string {
  if (pct === null) return "bg-line";
  if (pct >= 70) return "bg-win";
  if (pct >= 50) return "bg-draw";
  return "bg-loss";
}

function NextMatchCell({ row }: { row: TrendRow }) {
  const nm = row.nextMatch;
  if (!nm || !nm.opponent) {
    return <span className="text-faint">s/d</span>;
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-ink">
      {nm.home === true ? (
        <Home className="h-3.5 w-3.5 text-accent" />
      ) : nm.home === false ? (
        <Plane className="h-3.5 w-3.5 text-muted" />
      ) : null}
      {nm.opponent}
      {nm.date ? <span className="text-xs text-faint">· {nm.date}</span> : null}
    </span>
  );
}

/** Construye el enlace al Módulo 1 con el contexto de tendencia precargado. */
function buildMatchLink(
  home: string,
  away: string,
  league: string,
  market: string
): string {
  const trend = `Ambos equipos cumplen el filtro "${market}" en ${league} según sus últimos partidos. Indica si tu análisis táctico y de forma refuerza (doble confirmación) o contradice (señales mixtas) esta tendencia.`;
  const params = new URLSearchParams({
    home,
    away,
    competition: league,
    trend,
  });
  return `/partido?${params.toString()}`;
}

export function TrendsView({ data }: { data: TrendsTable }) {
  const rows = data.rows ?? [];
  const matchups = data.matchups ?? [];
  const highlighted = new Set<string>();
  matchups.forEach((m) => {
    highlighted.add(m.home);
    highlighted.add(m.away);
  });

  return (
    <div className="space-y-5">
      {!data.dataAvailable ? <NoDataNote note={data.notes ?? undefined} /> : null}

      {/* Cruces detectados (doble tendencia) */}
      {matchups.length ? (
        <SectionCard title="Partidos con doble tendencia" icon={Zap}>
          <p className="mb-3 text-xs text-muted">
            Estos equipos cumplen el filtro y además se enfrentan entre sí próximamente.
            Analiza el partido para ver si la tendencia se confirma o no.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {matchups.map((m, i) => (
              <div
                key={i}
                className="panel-2 border-accent/40 p-4 shadow-glow"
              >
                <div className="flex items-center justify-center gap-3 text-center">
                  <span className="flex-1 font-display font-bold text-accent">
                    {m.home}
                  </span>
                  <span className="text-xs text-muted">vs</span>
                  <span className="flex-1 font-display font-bold text-win">
                    {m.away}
                  </span>
                </div>
                {m.date ? (
                  <p className="mt-1 text-center text-xs text-faint">{m.date}</p>
                ) : null}
                {m.note ? (
                  <p className="mt-2 text-center text-xs text-muted">{m.note}</p>
                ) : null}
                <Link
                  href={buildMatchLink(m.home, m.away, data.league, data.market)}
                  className="btn-primary mt-3 w-full justify-center"
                >
                  Analizar este partido <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ))}
          </div>
        </SectionCard>
      ) : null}

      {/* Tabla de equipos */}
      <SectionCard
        title={`${data.league} · ${data.market}`}
        icon={Flame}
      >
        {rows.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-muted">
                  <th className="py-2 pr-2 font-medium">Equipo</th>
                  <th className="py-2 px-2 text-center font-medium">Racha</th>
                  <th className="py-2 px-2 font-medium">% cumplimiento</th>
                  <th className="py-2 pl-2 font-medium">Próximo partido</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => {
                  const isHot = highlighted.has(row.team);
                  return (
                    <tr
                      key={i}
                      className={`border-b border-line/40 ${
                        isHot ? "bg-accent/5" : ""
                      }`}
                    >
                      <td className="py-2.5 pr-2">
                        <span className="flex items-center gap-2">
                          {isHot ? (
                            <Zap className="h-3.5 w-3.5 shrink-0 text-accent" />
                          ) : null}
                          <span className="font-medium text-ink">{row.team}</span>
                        </span>
                      </td>
                      <td className="stat-num py-2.5 px-2 text-center text-muted">
                        {row.streak || "s/d"}
                      </td>
                      <td className="py-2.5 px-2">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-20 overflow-hidden rounded-full bg-surface-2">
                            <div
                              className={`h-full rounded-full ${pctBarColor(row.pct)}`}
                              style={{ width: `${row.pct ?? 0}%` }}
                            />
                          </div>
                          <span
                            className={`stat-num text-sm font-semibold ${pctColor(
                              row.pct
                            )}`}
                          >
                            {row.pct !== null ? `${row.pct}%` : "s/d"}
                          </span>
                        </div>
                      </td>
                      <td className="py-2.5 pl-2">
                        <NextMatchCell row={row} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-muted">No hay equipos que mostrar.</p>
        )}
      </SectionCard>
    </div>
  );
}
