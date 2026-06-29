import {
  IdCard,
  BarChart3,
  Activity,
  ThumbsUp,
  ThumbsDown,
  TrendingUp,
  User,
  Shield,
} from "lucide-react";
import type { ScoutingReport } from "@/lib/types";
import { SectionCard } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { NoDataNote } from "@/components/ui/States";
import { FavoriteButton } from "@/components/ui/FavoriteButton";

function fmt(v: string | number | null): string {
  if (v === null || v === undefined) return "s/d";
  if (typeof v === "number") {
    return Number.isInteger(v) ? String(v) : v.toFixed(2);
  }
  return String(v);
}

export function ScoutResult({ r }: { r: ScoutingReport }) {
  const isPlayer = r.type === "jugador";
  const general = r.general ?? [];
  const stats = r.seasonStats ?? [];
  const recent = r.form?.recent ?? [];

  return (
    <div className="space-y-5">
      {/* Cabecera */}
      <div className="panel relative overflow-hidden p-6 animate-fade-up">
        <div className="pointer-events-none absolute inset-0 bg-radial-glow" />
        <div className="relative flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-accent/15 text-accent">
              {isPlayer ? <User className="h-6 w-6" /> : <Shield className="h-6 w-6" />}
            </span>
            <div>
              <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">
                {r.name}
              </h2>
              <span className="text-xs uppercase tracking-wide text-muted">
                Ficha de {isPlayer ? "jugador" : "equipo"}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <FavoriteButton label={r.name} type={isPlayer ? "jugador" : "equipo"} />
            <Badge variant="accent">{isPlayer ? "Jugador" : "Equipo"}</Badge>
          </div>
        </div>
      </div>

      {!r.dataAvailable ? (
        <NoDataNote note={r.notes ?? undefined} />
      ) : null}

      {/* Datos generales */}
      {general.length ? (
        <SectionCard title="Datos generales" icon={IdCard}>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
            {general.map((kv, i) => (
              <div key={i}>
                <dt className="text-xs uppercase tracking-wide text-muted">{kv.label}</dt>
                <dd className="mt-0.5 text-sm font-medium text-ink">{kv.value}</dd>
              </div>
            ))}
          </dl>
        </SectionCard>
      ) : null}

      {/* Estadísticas de temporada */}
      {stats.length ? (
        <SectionCard title="Estadísticas de la temporada" icon={BarChart3}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {stats.map((s, i) => (
              <div key={i} className="panel-2 p-3">
                <div className="text-xs uppercase tracking-wide text-muted">{s.label}</div>
                <div className="stat-num mt-1 text-xl font-bold text-ink">
                  {fmt(s.value)}
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      ) : null}

      {/* Forma reciente */}
      <SectionCard title="Forma reciente" icon={Activity}>
        <p className="text-sm text-muted">{r.form?.summary || "Sin datos de forma reciente."}</p>
        {recent.length ? (
          <ul className="mt-3 divide-y divide-line/60 text-sm">
            {recent.map((m, i) => (
              <li key={i} className="flex items-center justify-between gap-3 py-2">
                <span className="w-20 shrink-0 text-faint">{m.date || ""}</span>
                <span className="flex-1 text-ink">{m.opponent || ""}</span>
                {m.result ? (
                  <span className="stat-num font-semibold text-accent">{m.result}</span>
                ) : null}
                {m.note ? (
                  <span className="hidden flex-1 text-right text-xs text-muted sm:block">
                    {m.note}
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        ) : null}
      </SectionCard>

      {/* Fortalezas / Debilidades */}
      <div className="grid gap-5 md:grid-cols-2">
        <SectionCard title="Fortalezas" icon={ThumbsUp}>
          {r.strengths?.length ? (
            <ul className="space-y-2">
              {r.strengths.map((s, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-ink">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-win" />
                  {s}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">Sin datos suficientes.</p>
          )}
        </SectionCard>

        <SectionCard title="Debilidades" icon={ThumbsDown}>
          {r.weaknesses?.length ? (
            <ul className="space-y-2">
              {r.weaknesses.map((w, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-ink">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-loss" />
                  {w}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">Sin datos suficientes.</p>
          )}
        </SectionCard>
      </div>

      {/* Contexto de mercado */}
      {r.marketContext ? (
        <SectionCard title="Contexto de mercado" icon={TrendingUp}>
          <p className="text-sm leading-relaxed text-ink">{r.marketContext}</p>
        </SectionCard>
      ) : null}
    </div>
  );
}
