"use client";

import { Suspense, useEffect, useRef, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { Goal, Search, Zap, Palette } from "lucide-react";
import { useAnalysis } from "@/lib/useAnalysis";
import { useCompetitionTheme } from "@/lib/useCompetitionTheme";
import { useMatch } from "@/lib/matchContext";
import { COMPETITION_THEMES } from "@/lib/competitionThemes";
import type { MatchAnalysis } from "@/lib/types";
import { PageHeader } from "@/components/ui/PageHeader";
import { ThinkingLoader } from "@/components/ui/ThinkingLoader";
import { ErrorState } from "@/components/ui/States";
import { Sources } from "@/components/ui/Sources";
import { MatchResult } from "@/components/match/MatchResult";
import { PlayerProps } from "@/components/match/PlayerProps";
import { MatchSkeleton } from "@/components/ui/Skeletons";
import { CompetitionBanner } from "@/components/match/CompetitionBanner";
import { CompetitionMotif } from "@/components/ui/CompetitionMotif";

const LOADING_MSGS = [
  "Buscando la forma reciente de ambos equipos…",
  "Recopilando estadísticas, posesión y xG…",
  "Comprobando bajas, sanciones y contexto…",
  "Revisando el historial de enfrentamientos…",
  "Sintetizando la lectura táctica…",
  "Calibrando la recomendación de apuesta…",
];

const EXAMPLES = [
  ["Real Madrid", "Barcelona"],
  ["Manchester City", "Arsenal"],
  ["Inter", "Milan"],
];

function PartidoInner() {
  const params = useSearchParams();
  const { match, setMatch, ready } = useMatch();
  const [home, setHome] = useState("");
  const [away, setAway] = useState("");
  const [competition, setCompetition] = useState("");
  const [date, setDate] = useState("");
  const [trendContext, setTrendContext] = useState("");
  const autoRan = useRef(false);

  const { loading, error, data, meta, run } = useAnalysis<MatchAnalysis>(
    "/api/analyze-match",
    "partido"
  );

  // Precarga desde la URL (al venir de Tendencias) o del partido activo (contexto global).
  // Solo auto-analiza si NO hay resultado en caché (al volver, se conserva sin recalcular).
  useEffect(() => {
    if (autoRan.current || !ready) return;
    const h = params.get("home")?.trim() || match?.home || "";
    const a = params.get("away")?.trim() || match?.away || "";
    const c = params.get("competition")?.trim() || match?.competition || "";
    const t = params.get("trend")?.trim() ?? "";
    if (h) setHome(h);
    if (a) setAway(a);
    if (c) setCompetition(c);
    if (t) setTrendContext(t);
    autoRan.current = true;
    if (h && a && !data) {
      run({ home: h, away: a, competition: c, trendContext: t });
    }
  }, [params, match, ready, data, run]);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!home.trim() || !away.trim() || loading) return;
    setMatch({ home, away, competition }); // fija el partido activo para el resto de la app
    run({ home, away, competition, date, trendContext });
  }

  // Tema visual según la competición (lo que se escribe manda; si no, la del análisis).
  const themeComp = competition.trim() || data?.fixture?.competition || "";
  const theme = useCompetitionTheme(themeComp);
  const themed = theme.id !== "default";

  return (
    <div>
      {/* Ambiente: motivo tenue de la competición sobre toda la página */}
      {themed ? (
        <div className="pointer-events-none fixed inset-0 -z-10">
          <CompetitionMotif type={theme.pattern} opacity={0.04} />
        </div>
      ) : null}

      <PageHeader icon={Goal} title="Analizador de Partidos">
        Introduce dos equipos y obtén forma, estadísticas comparadas, lectura táctica,
        H2H y una recomendación razonada con nivel de confianza.
      </PageHeader>

      {themed ? (
        <div className="mb-6">
          <CompetitionBanner theme={theme} />
        </div>
      ) : null}

      {trendContext ? (
        <div className="panel-2 mb-4 flex items-start gap-2 border-accent/40 p-3 text-sm">
          <Zap className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <p className="text-muted">
            <span className="font-semibold text-accent">Contexto de tendencia precargado:</span>{" "}
            {trendContext}
          </p>
        </div>
      ) : null}

      <form onSubmit={onSubmit} className="panel space-y-4 p-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wide text-muted">
              Equipo local
            </label>
            <input
              className="input-field"
              placeholder="Ej. Real Madrid"
              value={home}
              onChange={(e) => setHome(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wide text-muted">
              Equipo visitante
            </label>
            <input
              className="input-field"
              placeholder="Ej. Barcelona"
              value={away}
              onChange={(e) => setAway(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wide text-muted">
              Competición <span className="text-faint">(opcional)</span>
            </label>
            <input
              className="input-field"
              placeholder="Ej. LaLiga, Champions…"
              value={competition}
              onChange={(e) => setCompetition(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wide text-muted">
              Fecha <span className="text-faint">(opcional)</span>
            </label>
            <input
              className="input-field"
              placeholder="Ej. próxima jornada, 20/06…"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
        </div>

        {/* Temas por competición: al elegir uno, la página se retiñe con su color */}
        <div>
          <div className="mb-1.5 flex items-center gap-1.5 text-xs uppercase tracking-wide text-muted">
            <Palette className="h-3.5 w-3.5" /> Competición (cambia el estilo)
          </div>
          <div className="flex flex-wrap gap-2">
            {COMPETITION_THEMES.map((t) => {
              const active = theme.id === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setCompetition(active ? "" : t.label)}
                  className={`chip transition ${
                    active
                      ? "border-accent/60 text-accent shadow-glow"
                      : "hover:border-accent/50 hover:text-accent"
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ background: `rgb(${t.accent})` }}
                  />
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {EXAMPLES.map(([h, a]) => (
              <button
                key={h}
                type="button"
                onClick={() => {
                  setHome(h);
                  setAway(a);
                }}
                className="chip hover:border-accent/50 hover:text-accent"
              >
                {h} vs {a}
              </button>
            ))}
          </div>
          <button type="submit" className="btn-primary" disabled={loading}>
            <Search className="h-4 w-4" />
            {loading ? "Analizando…" : "Analizar partido"}
          </button>
        </div>
      </form>

      <div className="mt-6">
        {loading ? (
          <div className="space-y-5">
            <ThinkingLoader messages={LOADING_MSGS} />
            <MatchSkeleton />
          </div>
        ) : null}
        {!loading && error ? <ErrorState message={error} /> : null}
        {!loading && data ? (
          <div className="space-y-5">
            <MatchResult a={data} motif={themed ? theme.pattern : undefined} />
            <PlayerProps
              home={data.fixture?.home || home}
              away={data.fixture?.away || away}
              competition={competition || data.fixture?.competition || undefined}
            />
            {meta ? <Sources meta={meta} /> : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default function PartidoPage() {
  return (
    <Suspense fallback={null}>
      <PartidoInner />
    </Suspense>
  );
}
