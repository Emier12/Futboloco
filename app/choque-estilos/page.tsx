"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Swords, Search } from "lucide-react";
import { useAnalysis } from "@/lib/useAnalysis";
import { useMatch } from "@/lib/matchContext";
import type { StyleClash } from "@/lib/types";
import { PageHeader } from "@/components/ui/PageHeader";
import { ThinkingLoader } from "@/components/ui/ThinkingLoader";
import { ErrorState } from "@/components/ui/States";
import { Sources } from "@/components/ui/Sources";
import { StyleClashResult } from "@/components/styleclash/StyleClashResult";
import { ActiveMatchHint } from "@/components/match/ActiveMatchHint";

const LOADING_MSGS = [
  "Investigando el estilo de juego de cada equipo…",
  "Buscando PPDA, posesión y métricas tácticas…",
  "Analizando patrones de pressing y transiciones…",
  "Construyendo el radar de perfil táctico…",
  "Redactando el análisis de choque de estilos…",
];

const EXAMPLES: [string, string][] = [
  ["Manchester City", "Liverpool"],
  ["Barcelona", "Atlético de Madrid"],
  ["Bayern Munich", "Borussia Dortmund"],
  ["Inter de Milán", "Napoli"],
];

export default function ChoqueEstilosPage() {
  const { match, setMatch, ready } = useMatch();
  const [teamA, setTeamA] = useState("");
  const [teamB, setTeamB] = useState("");
  const autoRan = useRef(false);
  const { loading, error, data, meta, run } = useAnalysis<StyleClash>(
    "/api/team-style",
    "estilos"
  );

  // Si hay partido activo, precarga sus equipos y analiza el choque (salvo que ya esté
  // en caché, en cuyo caso se conserva sin recalcular).
  useEffect(() => {
    if (autoRan.current || !ready) return;
    autoRan.current = true;
    if (!match) return;
    setTeamA(match.home);
    setTeamB(match.away);
    if (!data) run({ teamA: match.home, teamB: match.away });
  }, [match, ready, data, run]);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!teamA.trim() || !teamB.trim() || loading) return;
    setMatch({ home: teamA.trim(), away: teamB.trim(), competition: match?.competition });
    run({ teamA: teamA.trim(), teamB: teamB.trim() });
  }

  return (
    <div>
      <PageHeader icon={Swords} title="Choque de Estilos">
        Compara el perfil táctico de dos equipos: posesión, pressing, métricas
        defensivas y ofensivas, con radar y análisis de quién impone su juego. Sin
        necesidad de que haya un partido programado entre ellos.
      </PageHeader>

      <ActiveMatchHint note="Choque de estilos del partido activo:" />

      <form onSubmit={onSubmit} className="panel space-y-4 p-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wide text-muted">
              Equipo A
            </label>
            <input
              className="input-field"
              placeholder="Ej. Manchester City"
              value={teamA}
              onChange={(e) => setTeamA(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wide text-muted">
              Equipo B
            </label>
            <input
              className="input-field"
              placeholder="Ej. Liverpool"
              value={teamB}
              onChange={(e) => setTeamB(e.target.value)}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {EXAMPLES.map(([a, b]) => (
              <button
                key={a}
                type="button"
                onClick={() => {
                  setTeamA(a);
                  setTeamB(b);
                }}
                className="chip hover:border-accent/50 hover:text-accent"
              >
                {a} vs {b}
              </button>
            ))}
          </div>
          <button type="submit" className="btn-primary" disabled={loading}>
            <Search className="h-4 w-4" />
            {loading ? "Analizando…" : "Comparar estilos"}
          </button>
        </div>
      </form>

      <div className="mt-6">
        {loading ? <ThinkingLoader messages={LOADING_MSGS} /> : null}
        {!loading && error ? <ErrorState message={error} /> : null}
        {!loading && data ? (
          <div className="space-y-5">
            <StyleClashResult a={data} />
            {meta ? <Sources meta={meta} /> : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
