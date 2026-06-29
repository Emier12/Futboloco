"use client";

import { Suspense, useEffect, useRef, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { UserSearch, Search } from "lucide-react";
import { useAnalysis } from "@/lib/useAnalysis";
import { useMatch } from "@/lib/matchContext";
import type { ScoutingReport } from "@/lib/types";
import { PageHeader } from "@/components/ui/PageHeader";
import { ThinkingLoader } from "@/components/ui/ThinkingLoader";
import { ErrorState } from "@/components/ui/States";
import { Sources } from "@/components/ui/Sources";
import { ScoutResult } from "@/components/scout/ScoutResult";

const LOADING_MSGS = [
  "Buscando información del sujeto…",
  "Recopilando estadísticas de la temporada…",
  "Revisando forma y partidos recientes…",
  "Interpretando fortalezas y debilidades…",
  "Redactando la ficha de scouting…",
];

type Kind = "auto" | "jugador" | "equipo";

const KINDS: { value: Kind; label: string }[] = [
  { value: "auto", label: "Auto" },
  { value: "jugador", label: "Jugador" },
  { value: "equipo", label: "Equipo" },
];

const EXAMPLES = ["Lamine Yamal", "Real Madrid", "Florian Wirtz", "Bayer Leverkusen"];

function FichaInner() {
  const params = useSearchParams();
  const { match } = useMatch();
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<Kind>("auto");
  const autoRan = useRef(false);
  const { loading, error, data, meta, run } = useAnalysis<ScoutingReport>(
    "/api/scout"
  );

  function scoutTeam(name: string) {
    setQuery(name);
    setKind("equipo");
    run({ query: name, kind: "equipo" });
  }

  // Precarga desde el buscador central del dashboard (?q=...) y auto-analiza.
  useEffect(() => {
    if (autoRan.current) return;
    const q = params.get("q")?.trim() ?? "";
    const k = params.get("kind")?.trim();
    const validKind: Kind =
      k === "jugador" || k === "equipo" ? (k as Kind) : "auto";
    if (k) setKind(validKind);
    if (q) {
      setQuery(q);
      autoRan.current = true;
      run({ query: q, kind: validKind });
    }
  }, [params, run]);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!query.trim() || loading) return;
    run({ query: query.trim(), kind });
  }

  return (
    <div>
      <PageHeader icon={UserSearch} title="Ficha Individual">
        Informe tipo scouting de un jugador o un equipo: datos generales,
        estadísticas de la temporada, forma reciente y un análisis de fortalezas y
        debilidades interpretado por la IA.
      </PageHeader>

      {match ? (
        <div className="panel-2 mb-4 flex flex-wrap items-center gap-2 border-accent/30 p-3 text-sm">
          <span className="text-muted">Equipos del partido activo:</span>
          <button
            type="button"
            onClick={() => scoutTeam(match.home)}
            className="chip hover:border-accent/50 hover:text-accent"
          >
            Ficha de {match.home}
          </button>
          <button
            type="button"
            onClick={() => scoutTeam(match.away)}
            className="chip hover:border-accent/50 hover:text-accent"
          >
            Ficha de {match.away}
          </button>
        </div>
      ) : null}

      <form onSubmit={onSubmit} className="panel space-y-4 p-5">
        <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wide text-muted">
              Jugador o equipo
            </label>
            <input
              className="input-field"
              placeholder="Ej. Lamine Yamal o Real Madrid"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wide text-muted">
              Tipo
            </label>
            <div className="flex gap-1 rounded-xl border border-line bg-surface-2 p-1">
              {KINDS.map((k) => (
                <button
                  key={k.value}
                  type="button"
                  onClick={() => setKind(k.value)}
                  className={`flex-1 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    kind === k.value
                      ? "bg-accent/15 text-accent"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  {k.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {EXAMPLES.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => setQuery(ex)}
                className="chip hover:border-accent/50 hover:text-accent"
              >
                {ex}
              </button>
            ))}
          </div>
          <button type="submit" className="btn-primary" disabled={loading}>
            <Search className="h-4 w-4" />
            {loading ? "Generando…" : "Generar ficha"}
          </button>
        </div>
      </form>

      <div className="mt-6">
        {loading ? <ThinkingLoader messages={LOADING_MSGS} /> : null}
        {!loading && error ? <ErrorState message={error} /> : null}
        {!loading && data ? (
          <div className="space-y-5">
            <ScoutResult r={data} />
            {meta ? <Sources meta={meta} /> : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default function FichaPage() {
  return (
    <Suspense fallback={null}>
      <FichaInner />
    </Suspense>
  );
}
