"use client";

import { Crosshair, Sparkles } from "lucide-react";
import type { PlayerPropsAnalysis } from "@/lib/types";
import { useAnalysis } from "@/lib/useAnalysis";
import { SectionCard } from "@/components/ui/Card";
import { ThinkingLoader } from "@/components/ui/ThinkingLoader";
import { ErrorState } from "@/components/ui/States";
import { Sources } from "@/components/ui/Sources";
import { PlayerPropsView } from "@/components/match/PlayerPropsView";

const LOADING_MSGS = [
  "Buscando alineaciones probables…",
  "Recopilando rachas por jugador (faltas, entradas, remates)…",
  "Cruzando con el contexto del partido…",
  "Ajustando la confianza de cada prop…",
];

export function PlayerProps({
  home,
  away,
  competition,
}: {
  home: string;
  away: string;
  competition?: string;
}) {
  const { loading, error, data, meta, run } = useAnalysis<PlayerPropsAnalysis>(
    "/api/player-props",
    "props"
  );

  return (
    <SectionCard title="Props de jugadores" icon={Crosshair}>
      {!data && !loading ? (
        <p className="mb-3 text-sm text-muted">
          Apuestas de jugador (faltas, entradas, remates…) con su racha reciente y un
          análisis de si el contexto del partido favorece que se cumplan. Es una búsqueda
          aparte con la IA (consume saldo), por eso es opcional.
        </p>
      ) : null}

      {!loading ? (
        <button
          type="button"
          className="btn-primary"
          onClick={() => run({ home, away, competition })}
        >
          <Sparkles className="h-4 w-4" />
          {data ? "Volver a buscar props" : "Buscar props de jugadores"}
        </button>
      ) : null}

      <div className="mt-4">
        {loading ? <ThinkingLoader messages={LOADING_MSGS} /> : null}
        {!loading && error ? <ErrorState message={error} /> : null}
        {!loading && data ? (
          <div className="space-y-4">
            <PlayerPropsView data={data} />
            {meta ? <Sources meta={meta} /> : null}
          </div>
        ) : null}
      </div>
    </SectionCard>
  );
}
