import { Swords, Radar as RadarIcon, BarChart2, Lightbulb, Crown } from "lucide-react";
import type { StyleClash, TeamStyle } from "@/lib/types";
import { SectionCard } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { NoDataNote } from "@/components/ui/States";
import { CompareRadar, SERIES_COLORS, type RadarSeries } from "@/components/charts/CompareRadar";

function fmt(v: string | number | null): string {
  if (v === null || v === undefined) return "s/d";
  if (typeof v === "number") {
    return Number.isInteger(v) ? String(v) : v.toFixed(2);
  }
  return String(v);
}

function TeamCard({
  team,
  colorIdx,
}: {
  team: TeamStyle;
  colorIdx: number;
}) {
  const color = SERIES_COLORS[colorIdx % SERIES_COLORS.length];
  return (
    <div className="panel-2 p-5 animate-fade-up">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3
          className="font-display text-xl font-bold"
          style={{ color }}
        >
          {team.name}
        </h3>
        <Badge variant={colorIdx === 0 ? "accent" : "win"}>
          {team.styleLabel || "Estilo n/d"}
        </Badge>
      </div>

      {!team.dataAvailable ? (
        <p className="mt-2 text-xs text-draw">{team.notes || "Datos limitados."}</p>
      ) : null}

      {team.descriptors?.length ? (
        <ul className="mt-4 space-y-1.5">
          {team.descriptors.map((d, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-muted">
              <span
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                style={{ background: color }}
              />
              {d}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export function StyleClashResult({ a }: { a: StyleClash }) {
  const { teamA, teamB } = a;
  const neitherHasData = !teamA.dataAvailable && !teamB.dataAvailable;

  // Build radar
  const axes = (teamA.axes ?? []).map((ax) => ({ key: ax.key, label: ax.label }));
  const series: RadarSeries[] = [
    {
      name: teamA.name,
      values: Object.fromEntries((teamA.axes ?? []).map((ax) => [ax.key, ax.value])),
    },
    {
      name: teamB.name,
      values: Object.fromEntries((teamB.axes ?? []).map((ax) => [ax.key, ax.value])),
    },
  ];

  // Combine metrics into aligned rows
  const metricsA = teamA.metrics ?? [];
  const metricsB = teamB.metrics ?? [];
  const allLabels = Array.from(
    new Set([...metricsA.map((m) => m.label), ...metricsB.map((m) => m.label)])
  );

  return (
    <div className="space-y-5">
      {/* Fichas de equipo */}
      <div className="grid gap-4 md:grid-cols-2">
        <TeamCard team={teamA} colorIdx={0} />
        <TeamCard team={teamB} colorIdx={1} />
      </div>

      {neitherHasData ? (
        <NoDataNote note="No se encontraron datos tácticos fiables. Comprueba los nombres (usa el nombre oficial del club)." />
      ) : null}

      {/* Radar comparativo */}
      {axes.length > 0 ? (
        <SectionCard title="Perfil táctico comparado" icon={RadarIcon}>
          <CompareRadar axes={axes} series={series} />
          <p className="mt-2 text-center text-xs text-faint">
            Valores 0-100 normalizados por la IA (100 ≈ nivel élite en esa dimensión).
          </p>
        </SectionCard>
      ) : null}

      {/* Tabla de métricas */}
      {allLabels.length > 0 ? (
        <SectionCard title="Métricas clave de la temporada" icon={BarChart2}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left">
                  <th className="py-2 pr-4 font-medium text-muted">Métrica</th>
                  <th
                    className="py-2 px-2 text-right font-semibold"
                    style={{ color: SERIES_COLORS[0] }}
                  >
                    {teamA.name}
                  </th>
                  <th
                    className="py-2 pl-2 text-right font-semibold"
                    style={{ color: SERIES_COLORS[1] }}
                  >
                    {teamB.name}
                  </th>
                </tr>
              </thead>
              <tbody>
                {allLabels.map((label) => {
                  const vA = metricsA.find((m) => m.label === label)?.value ?? null;
                  const vB = metricsB.find((m) => m.label === label)?.value ?? null;
                  return (
                    <tr key={label} className="border-b border-line/40">
                      <td className="py-2 pr-4 text-muted">{label}</td>
                      <td className="stat-num py-2 px-2 text-right text-ink">{fmt(vA)}</td>
                      <td className="stat-num py-2 pl-2 text-right text-ink">{fmt(vB)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </SectionCard>
      ) : null}

      {/* Interpretación táctica */}
      <SectionCard title="Choque de estilos: lectura táctica" icon={Swords}>
        <p className="text-sm leading-relaxed text-ink">{a.interpretation}</p>
      </SectionCard>

      {/* ¿Quién impone su estilo? */}
      {a.whoImposes?.team ? (
        <div className="panel relative overflow-hidden p-5 animate-fade-up">
          <div className="pointer-events-none absolute inset-0 bg-radial-glow opacity-60" />
          <div className="relative">
            <div className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-draw" />
              <span className="text-xs font-semibold uppercase tracking-wider text-draw">
                ¿Quién impone su estilo?
              </span>
            </div>
            <p className="mt-2 font-display text-2xl font-bold text-ink">
              {a.whoImposes.team}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {a.whoImposes.reasoning}
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
