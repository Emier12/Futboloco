import { Radar as RadarIcon, Table2, Trophy } from "lucide-react";
import type { PlayersComparison } from "@/lib/types";
import { SectionCard } from "@/components/ui/Card";
import { NoDataNote } from "@/components/ui/States";
import { CompareRadar, SERIES_COLORS } from "@/components/charts/CompareRadar";

function fmt(v: number | null): string {
  if (v === null || v === undefined || Number.isNaN(v)) return "s/d";
  return Number.isInteger(v) ? String(v) : v.toFixed(2);
}

const colorFor = (i: number) => SERIES_COLORS[i % SERIES_COLORS.length];

export function PlayersResult({ c }: { c: PlayersComparison }) {
  const players = c.players ?? [];

  const series = players.map((p) => {
    const rv = c.radar?.values?.find((v) => v.player === p.name);
    return {
      name: p.name,
      values: rv
        ? Object.fromEntries(rv.scores.map((s) => [s.key, s.value]))
        : {},
    };
  });

  const missing = players.filter((p) => !p.dataAvailable);

  return (
    <div className="space-y-5">
      {/* Fichas de cabecera */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {players.map((p, i) => (
          <div key={p.name} className="panel-2 p-4 animate-fade-up">
            <div className="flex items-center gap-2">
              <span
                className="h-3 w-3 rounded-full"
                style={{ background: colorFor(i) }}
              />
              <h3 className="font-display text-lg font-bold" style={{ color: colorFor(i) }}>
                {p.name}
              </h3>
            </div>
            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
              {p.team ? <span>{p.team}</span> : null}
              {p.position ? <span>· {p.position}</span> : null}
              {p.age ? <span>· {p.age} años</span> : null}
              {p.league ? <span>· {p.league}</span> : null}
            </div>
            {!p.dataAvailable ? (
              <p className="mt-2 text-xs text-draw">
                {p.notes || "Datos limitados para este jugador."}
              </p>
            ) : null}
          </div>
        ))}
      </div>

      {missing.length === players.length ? (
        <NoDataNote note="No se encontraron datos fiables para los jugadores indicados. Revisa los nombres (incluye apellidos o club)." />
      ) : null}

      {/* Radar */}
      <SectionCard title="Perfil comparado (radar)" icon={RadarIcon}>
        <CompareRadar axes={c.radar?.axes ?? []} series={series} />
        <p className="mt-2 text-center text-xs text-faint">
          Valores 0-100 normalizados por la IA (100 ≈ nivel élite en esa faceta).
        </p>
      </SectionCard>

      {/* Tablas por categoría */}
      <SectionCard title="Estadísticas detalladas" icon={Table2}>
        <div className="space-y-6">
          {(c.categories ?? []).map((cat) => (
            <div key={cat.category}>
              <h3 className="mb-2 font-display text-sm font-semibold text-accent">
                {cat.category}
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-line text-left">
                      <th className="py-2 pr-2 font-medium text-muted">Estadística</th>
                      {players.map((p, i) => (
                        <th
                          key={p.name}
                          className="py-2 pl-2 text-right font-semibold"
                          style={{ color: colorFor(i) }}
                        >
                          {p.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {cat.stats.map((stat) => (
                      <tr key={stat.label} className="border-b border-line/40">
                        <td className="py-2 pr-2 text-muted">
                          {stat.label}
                          {stat.per90 ? (
                            <span className="ml-1 text-[10px] text-faint">/90</span>
                          ) : null}
                        </td>
                        {players.map((p) => {
                          const val =
                            stat.values.find((v) => v.player === p.name)?.value ?? null;
                          return (
                            <td
                              key={p.name}
                              className="stat-num py-2 pl-2 text-right text-ink"
                            >
                              {fmt(val)}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Veredicto */}
      <SectionCard title="Veredicto del scout" icon={Trophy}>
        <p className="text-sm leading-relaxed text-ink">{c.verdict}</p>
      </SectionCard>
    </div>
  );
}
