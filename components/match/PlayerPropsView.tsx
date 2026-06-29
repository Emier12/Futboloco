import type { PlayerProp, PlayerPropsAnalysis, TeamProps } from "@/lib/types";
import { ConfidenceGauge } from "@/components/ui/ConfidenceGauge";
import { BettingDisclaimer } from "@/components/ui/BettingDisclaimer";
import { NoDataNote } from "@/components/ui/States";

function rateTone(pct: number): string {
  if (pct >= 80) return "text-win";
  if (pct >= 60) return "text-draw";
  return "text-loss";
}

function PropCard({ prop }: { prop: PlayerProp }) {
  const hasRate = prop.hits !== null && prop.total !== null && prop.total > 0;
  const pct = hasRate ? Math.round((prop.hits! / prop.total!) * 100) : null;

  return (
    <div className="panel-2 p-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="font-display font-semibold text-ink">{prop.player}</div>
          <div className="text-xs text-muted">
            <span className="text-accent">{prop.line}</span> {prop.market}
          </div>
        </div>
        {hasRate ? (
          <div className="text-right">
            <div className={`stat-num text-sm font-bold ${rateTone(pct!)}`}>
              {prop.hits}/{prop.total}
            </div>
            <div className="text-[10px] text-faint">{pct}%</div>
          </div>
        ) : (
          <span className="text-[10px] text-faint">racha s/d</span>
        )}
      </div>
      <div className="mt-2">
        <ConfidenceGauge level={prop.confidence} />
      </div>
      <p className="mt-2 text-xs leading-relaxed text-muted">{prop.reasoning}</p>
    </div>
  );
}

function TeamColumn({ team, color }: { team: TeamProps; color: "accent" | "win" }) {
  return (
    <div>
      <h3
        className={`mb-2 font-display text-sm font-bold ${
          color === "accent" ? "text-accent" : "text-win"
        }`}
      >
        {team.team}
      </h3>
      {team.props?.length ? (
        <div className="space-y-3">
          {team.props.map((p, i) => (
            <PropCard key={i} prop={p} />
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted">Sin props con datos suficientes.</p>
      )}
    </div>
  );
}

/** Render puro de los props (sin lógica de carga). Reutilizable en cualquier vista. */
export function PlayerPropsView({ data }: { data: PlayerPropsAnalysis }) {
  return (
    <div className="space-y-4">
      {!data.dataAvailable ? <NoDataNote note={data.notes ?? undefined} /> : null}

      {data.contextSummary ? (
        <div className="panel-2 border-accent/30 p-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-accent">
            Contexto del partido
          </div>
          <p className="mt-1 text-sm text-ink">{data.contextSummary}</p>
        </div>
      ) : null}

      <div className="grid gap-5 md:grid-cols-2">
        <TeamColumn team={data.home} color="accent" />
        <TeamColumn team={data.away} color="win" />
      </div>

      <BettingDisclaimer />
    </div>
  );
}
