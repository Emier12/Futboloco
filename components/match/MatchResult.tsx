import {
  CalendarDays,
  MapPin,
  Trophy,
  Swords,
  Activity,
  TrendingUp,
  UserX,
  Megaphone,
  Sparkles,
  Dices,
  CheckCircle2,
  AlertCircle,
  XCircle,
} from "lucide-react";
import type { MatchAnalysis, TeamMatchProfile, Confidence, TrendCheck } from "@/lib/types";
import type { MotifType } from "@/lib/competitionThemes";
import { CompetitionMotif } from "@/components/ui/CompetitionMotif";
import { SectionCard } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { FormPills } from "@/components/ui/FormPills";
import { ConfidenceGauge } from "@/components/ui/ConfidenceGauge";
import { BettingDisclaimer } from "@/components/ui/BettingDisclaimer";
import { NoDataNote } from "@/components/ui/States";
import { PickCard } from "@/components/match/PickCard";
import { ComboCard } from "@/components/match/ComboCard";
import { StatsTabs } from "@/components/match/StatsTabs";

const CONFIDENCE_ORDER: Confidence[] = ["alta", "media", "baja"];

function TrendCheckPanel({ tc }: { tc: TrendCheck }) {
  const v = (tc.verdict || "").toLowerCase();
  const confirm = v.includes("doble") || v.includes("confirm");
  const contra = v.includes("contrad");
  const Icon = confirm ? CheckCircle2 : contra ? XCircle : AlertCircle;
  const tone = confirm
    ? { text: "text-win", border: "border-win/40", bg: "bg-win/10" }
    : contra
    ? { text: "text-loss", border: "border-loss/40", bg: "bg-loss/10" }
    : { text: "text-draw", border: "border-draw/40", bg: "bg-draw/10" };

  return (
    <div className={`panel-2 ${tone.border} p-4 animate-fade-up`}>
      <div className="flex items-center gap-2">
        <Icon className={`h-5 w-5 ${tone.text}`} />
        <span className="text-xs font-semibold uppercase tracking-wider text-muted">
          Contraste con la tendencia estadística
        </span>
      </div>
      <div className={`mt-2 inline-flex rounded-lg px-2.5 py-1 text-sm font-bold ${tone.bg} ${tone.text}`}>
        {tc.verdict}
      </div>
      {tc.trend ? <p className="mt-2 text-xs text-faint">Tendencia: {tc.trend}</p> : null}
      <p className="mt-2 text-sm leading-relaxed text-ink">{tc.reasoning}</p>
    </div>
  );
}

function TeamContext({
  team,
  color,
}: {
  team: TeamMatchProfile;
  color: "accent" | "win";
}) {
  return (
    <div className="panel-2 p-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className={`font-display font-bold ${color === "accent" ? "text-accent" : "text-win"}`}>
          {team.name}
        </h3>
        <Badge variant={color}>{team.style || "Estilo n/d"}</Badge>
      </div>
      <div className="mt-3">
        <FormPills form={team.last5} />
      </div>
      <dl className="mt-4 space-y-3 text-sm">
        <div className="flex gap-2">
          <Activity className="h-4 w-4 shrink-0 text-muted" />
          <div>
            <dt className="text-xs uppercase tracking-wide text-muted">Momento / moral</dt>
            <dd className="text-ink">{team.morale || "Sin datos."}</dd>
          </div>
        </div>
        <div className="flex gap-2">
          <UserX className="h-4 w-4 shrink-0 text-muted" />
          <div>
            <dt className="text-xs uppercase tracking-wide text-muted">Bajas</dt>
            <dd className="text-ink">
              {team.absences?.length ? team.absences.join(", ") : "Sin bajas reseñables."}
            </dd>
          </div>
        </div>
        <div className="flex gap-2">
          <Megaphone className="h-4 w-4 shrink-0 text-muted" />
          <div>
            <dt className="text-xs uppercase tracking-wide text-muted">Contexto</dt>
            <dd className="text-ink">{team.context || "Sin datos."}</dd>
          </div>
        </div>
      </dl>
    </div>
  );
}

export function MatchResult({ a, motif }: { a: MatchAnalysis; motif?: MotifType }) {
  const { fixture, home, away } = a;
  const picks = a.picks ?? [];
  const combos = a.combos ?? [];

  return (
    <div className="space-y-5">
      {/* Cabecera del partido */}
      <div className="panel relative overflow-hidden p-6 animate-fade-up">
        <div className="pointer-events-none absolute inset-0 bg-radial-glow" />
        {motif ? <CompetitionMotif type={motif} opacity={0.1} /> : null}
        <div className="relative">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
            {fixture.competition ? (
              <span className="inline-flex items-center gap-1">
                <Trophy className="h-3.5 w-3.5 text-draw" /> {fixture.competition}
              </span>
            ) : null}
            {fixture.date ? (
              <span className="inline-flex items-center gap-1">
                <CalendarDays className="h-3.5 w-3.5" /> {fixture.date}
                {fixture.time ? ` · ${fixture.time}` : ""}
              </span>
            ) : null}
            {fixture.stadium ? (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" /> {fixture.stadium}
              </span>
            ) : null}
          </div>
          <div className="mt-3 flex items-center justify-center gap-3 text-center sm:gap-4">
            <span className="flex-1 font-display text-2xl font-bold text-accent sm:text-3xl">
              {fixture.home || home.name}
            </span>
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-surface-2 font-display text-xs font-semibold text-muted">
              VS
            </span>
            <span className="flex-1 font-display text-2xl font-bold text-win sm:text-3xl">
              {fixture.away || away.name}
            </span>
          </div>
          <div className="mx-auto mt-3 h-px max-w-md bg-gradient-to-r from-accent/60 via-line to-win/60" />
          <p className="mt-4 text-center text-sm leading-relaxed text-muted">{a.summary}</p>
        </div>
      </div>

      {!a.dataAvailable ? <NoDataNote note={a.notes ?? undefined} /> : null}

      {a.trendCheck ? <TrendCheckPanel tc={a.trendCheck} /> : null}

      {/* Estadísticas comparadas (3 ventanas: temporada / últimos 10 / H2H) */}
      <SectionCard title="Estadísticas comparadas" icon={TrendingUp}>
        <StatsTabs
          windows={a.statWindows ?? []}
          homeName={home.name}
          awayName={away.name}
          h2h={a.h2h}
        />
      </SectionCard>

      {/* Sensaciones / contexto por equipo */}
      <div className="grid gap-5 md:grid-cols-2">
        <TeamContext team={home} color="accent" />
        <TeamContext team={away} color="win" />
      </div>

      {/* Análisis táctico */}
      <SectionCard title="Choque de estilos (lectura táctica)" icon={Swords}>
        <p className="text-sm leading-relaxed text-ink">{a.tactical}</p>
      </SectionCard>

      {/* Recomendación de apuesta */}
      <SectionCard title="Recomendación de apuesta" icon={Dices}>
        <div className="space-y-5">
          {/* Apuesta principal destacada */}
          <div className="panel-2 border-accent/30 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-1.5 text-xs uppercase tracking-wide text-accent">
                  <Sparkles className="h-3.5 w-3.5" /> Apuesta principal · {a.mainPick.market}
                </div>
                <div className="stat-num mt-1 text-2xl font-bold text-ink">
                  {a.mainPick.selection}
                </div>
              </div>
              <ConfidenceGauge level={a.mainPick.confidence} />
            </div>
            <p className="mt-3 text-sm text-muted">{a.mainPick.rationale}</p>
          </div>

          {/* Individuales agrupadas por nivel de confianza */}
          {picks.length ? (
            <div className="space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                Apuestas individuales por nivel de confianza
              </h3>
              {CONFIDENCE_ORDER.map((level) => {
                const items = picks.filter((p) => p.confidence === level);
                if (!items.length) return null;
                return (
                  <div key={level}>
                    <div className="mb-2">
                      <ConfidenceGauge level={level} />
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {items.map((p, i) => (
                        <PickCard key={i} pick={p} showConfidence={false} />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : null}

          {/* Combinadas */}
          {combos.length ? (
            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                Combinadas sugeridas
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {combos.map((c, i) => (
                  <ComboCard key={i} combo={c} />
                ))}
              </div>
            </div>
          ) : null}

          <BettingDisclaimer />
        </div>
      </SectionCard>
    </div>
  );
}
