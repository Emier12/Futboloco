import Link from "next/link";
import { Table2, History, CalendarClock, ArrowRight } from "lucide-react";
import type { LeagueData, LeagueFixture } from "@/lib/types";
import { SectionCard } from "@/components/ui/Card";
import { NoDataNote } from "@/components/ui/States";
import { Crest } from "@/components/ui/Crest";

function fmtDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("es-ES", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Borde de color izquierdo según zona (orientativo): Champions / Europa / descenso. */
function zoneBorder(rank: number, total: number): string {
  if (rank <= 4) return "border-l-2 border-l-accent";
  if (rank === 5 || rank === 6) return "border-l-2 border-l-draw";
  if (total >= 6 && rank > total - 3) return "border-l-2 border-l-loss";
  return "border-l-2 border-l-transparent";
}

function FormMini({ form }: { form: string | null }) {
  if (!form) return <span className="text-faint">—</span>;
  const letters = form.replace(/[^WDL]/g, "").slice(-5).split("");
  const tone: Record<string, string> = {
    W: "bg-win/20 text-win",
    D: "bg-draw/20 text-draw",
    L: "bg-loss/20 text-loss",
  };
  return (
    <span className="inline-flex gap-0.5">
      {letters.map((c, i) => (
        <span
          key={i}
          className={`grid h-4 w-4 place-items-center rounded text-[10px] font-bold ${tone[c] ?? "bg-surface-2 text-muted"}`}
        >
          {c === "W" ? "V" : c === "L" ? "D" : "E"}
        </span>
      ))}
    </span>
  );
}

function FixtureRow({ f, action }: { f: LeagueFixture; action?: React.ReactNode }) {
  const done = f.homeGoals !== null && f.awayGoals !== null;
  return (
    <li className="flex items-center gap-2 py-2 text-sm">
      <span className="w-20 shrink-0 text-xs text-faint">{fmtDate(f.date)}</span>
      <span className="flex flex-1 items-center justify-end gap-2 text-right text-ink">
        {f.home}
        <Crest url={f.homeLogo} size={18} />
      </span>
      <span className="stat-num min-w-[44px] text-center font-bold">
        {done ? `${f.homeGoals}-${f.awayGoals}` : "vs"}
      </span>
      <span className="flex flex-1 items-center gap-2 text-ink">
        <Crest url={f.awayLogo} size={18} />
        {f.away}
      </span>
      {action}
    </li>
  );
}

export function LeagueDataView({ data }: { data: LeagueData }) {
  const standings = data.standings ?? [];
  const total = standings.length;
  const recent = (data.recent ?? []).filter((f) => f.homeGoals !== null);
  const upcoming = data.upcoming ?? [];

  return (
    <div className="space-y-5">
      {data.notes ? <NoDataNote note={data.notes} /> : null}

      {/* Clasificación */}
      {standings.length ? (
        <SectionCard title={`Clasificación · ${data.league} ${data.season}`} icon={Table2}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-muted">
                  <th className="py-2 pl-2 pr-2 text-center font-medium">#</th>
                  <th className="py-2 pr-2 font-medium">Equipo</th>
                  <th className="py-2 px-1 text-center font-medium" title="Partidos jugados">PJ</th>
                  <th className="py-2 px-1 text-center font-medium" title="Ganados">G</th>
                  <th className="py-2 px-1 text-center font-medium" title="Empatados">E</th>
                  <th className="py-2 px-1 text-center font-medium" title="Perdidos">P</th>
                  <th className="py-2 px-1 text-center font-medium" title="Diferencia de goles">DG</th>
                  <th className="py-2 px-1 text-center font-semibold text-ink" title="Puntos">Pts</th>
                  <th className="py-2 pl-2 font-medium">Forma</th>
                </tr>
              </thead>
              <tbody>
                {standings.map((r) => (
                  <tr
                    key={r.rank}
                    className={`border-b border-line/40 transition-colors hover:bg-surface-2/40 ${zoneBorder(
                      r.rank,
                      total
                    )}`}
                  >
                    <td className="py-2 pl-2 pr-2 text-center text-muted">{r.rank}</td>
                    <td className="py-2 pr-2">
                      <span className="flex items-center gap-2 font-medium text-ink">
                        <Crest url={r.logo} size={18} />
                        {r.team}
                      </span>
                    </td>
                    <td className="stat-num py-2 px-1 text-center text-muted">{r.played}</td>
                    <td className="stat-num py-2 px-1 text-center text-win">{r.win}</td>
                    <td className="stat-num py-2 px-1 text-center text-draw">{r.draw}</td>
                    <td className="stat-num py-2 px-1 text-center text-loss">{r.lose}</td>
                    <td className="stat-num py-2 px-1 text-center text-muted">
                      {r.goalDiff > 0 ? `+${r.goalDiff}` : r.goalDiff}
                    </td>
                    <td className="stat-num py-2 px-1 text-center font-bold text-accent">{r.points}</td>
                    <td className="py-2 pl-2">
                      <FormMini form={r.form} />
                    </td>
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

      {/* Próximos partidos: enlazan al Analizador con datos reales */}
      {upcoming.length ? (
        <SectionCard title="Próximos partidos" icon={CalendarClock}>
          <ul className="divide-y divide-line/50">
            {upcoming.map((f) => (
              <FixtureRow
                key={f.id}
                f={f}
                action={
                  <Link
                    href={`/partido?home=${encodeURIComponent(f.home)}&away=${encodeURIComponent(
                      f.away
                    )}&competition=${encodeURIComponent(data.league)}`}
                    className="btn-ghost shrink-0 px-2 py-1 text-xs"
                    title="Analizar este partido con la IA"
                  >
                    Analizar <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                }
              />
            ))}
          </ul>
        </SectionCard>
      ) : null}

      {/* Últimos resultados */}
      {recent.length ? (
        <SectionCard title="Últimos resultados" icon={History}>
          <ul className="divide-y divide-line/50">
            {recent.map((f) => (
              <FixtureRow key={f.id} f={f} />
            ))}
          </ul>
        </SectionCard>
      ) : null}
    </div>
  );
}
