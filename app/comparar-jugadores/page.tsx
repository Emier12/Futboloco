"use client";

import { useState, type FormEvent } from "react";
import { Users, Search } from "lucide-react";
import { useAnalysis } from "@/lib/useAnalysis";
import type { PlayersComparison } from "@/lib/types";
import { PageHeader } from "@/components/ui/PageHeader";
import { ThinkingLoader } from "@/components/ui/ThinkingLoader";
import { ErrorState } from "@/components/ui/States";
import { Sources } from "@/components/ui/Sources";
import { PlayersResult } from "@/components/players/PlayersResult";
import { ActiveMatchHint } from "@/components/match/ActiveMatchHint";

const LOADING_MSGS = [
  "Buscando estadísticas de cada jugador…",
  "Recopilando datos por 90 minutos…",
  "Comparando facetas ofensivas y defensivas…",
  "Normalizando perfiles para el radar…",
  "Redactando el veredicto del scout…",
];

const EXAMPLES = [
  ["Lamine Yamal", "Vinícius Júnior"],
  ["Jude Bellingham", "Pedri"],
  ["Erling Haaland", "Kylian Mbappé"],
];

export default function CompararJugadoresPage() {
  const [p1, setP1] = useState("");
  const [p2, setP2] = useState("");
  const [p3, setP3] = useState("");
  const { loading, error, data, meta, run } = useAnalysis<PlayersComparison>(
    "/api/compare-players"
  );

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const players = [p1, p2, p3].map((p) => p.trim()).filter(Boolean);
    if (players.length < 2 || loading) return;
    run({ players });
  }

  return (
    <div>
      <PageHeader icon={Users} title="Comparador de Jugadores">
        Compara 2 o 3 jugadores por categorías (ofensivo, defensivo, disciplina,
        creación), con gráfico de radar y veredicto razonado. Datos por 90 minutos cuando
        están disponibles.
      </PageHeader>

      <ActiveMatchHint note="Partido activo (compara jugadores de estos equipos):" />

      <form onSubmit={onSubmit} className="panel space-y-4 p-5">
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wide text-muted">
              Jugador 1
            </label>
            <input
              className="input-field"
              placeholder="Ej. Lamine Yamal"
              value={p1}
              onChange={(e) => setP1(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wide text-muted">
              Jugador 2
            </label>
            <input
              className="input-field"
              placeholder="Ej. Vinícius Júnior"
              value={p2}
              onChange={(e) => setP2(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wide text-muted">
              Jugador 3 <span className="text-faint">(opcional)</span>
            </label>
            <input
              className="input-field"
              placeholder="Ej. Pedri"
              value={p3}
              onChange={(e) => setP3(e.target.value)}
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
                  setP1(a);
                  setP2(b);
                  setP3("");
                }}
                className="chip hover:border-accent/50 hover:text-accent"
              >
                {a} vs {b}
              </button>
            ))}
          </div>
          <button type="submit" className="btn-primary" disabled={loading}>
            <Search className="h-4 w-4" />
            {loading ? "Comparando…" : "Comparar"}
          </button>
        </div>
      </form>

      <div className="mt-6">
        {loading ? <ThinkingLoader messages={LOADING_MSGS} /> : null}
        {!loading && error ? <ErrorState message={error} /> : null}
        {!loading && data ? (
          <div className="space-y-5">
            <PlayersResult c={data} />
            {meta ? <Sources meta={meta} /> : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
