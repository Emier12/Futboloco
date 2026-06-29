"use client";

import { useState } from "react";
import { History } from "lucide-react";
import type {
  StatWindow,
  StatWindowKey,
  StatLine,
  H2HMatch,
} from "@/lib/types";
import { StatBar } from "@/components/ui/StatBar";

type MetricCfg = {
  key: keyof StatLine;
  label: string;
  higherIsBetter?: boolean;
  suffix?: string;
  decimals?: number;
};

type MetricGroup = { title: string; metrics: MetricCfg[] };

const GROUPS: MetricGroup[] = [
  {
    title: "General",
    metrics: [
      { key: "goalsForPerGame", label: "Goles a favor / partido" },
      { key: "goalsAgainstPerGame", label: "Goles en contra / partido", higherIsBetter: false },
      { key: "possession", label: "Posesión media", suffix: "%", decimals: 0 },
    ],
  },
  {
    title: "Ataque",
    metrics: [
      { key: "shotsPerGame", label: "Remates / partido" },
      { key: "shotsOnTargetPerGame", label: "Remates a puerta / partido" },
      { key: "xg", label: "xG / partido" },
    ],
  },
  {
    title: "Defensa",
    metrics: [
      { key: "tacklesPerGame", label: "Entradas / partido" },
      { key: "interceptionsPerGame", label: "Intercepciones / partido" },
      { key: "foulsCommittedPerGame", label: "Faltas cometidas / partido", higherIsBetter: false },
      { key: "foulsDrawnPerGame", label: "Faltas recibidas / partido" },
      { key: "xga", label: "xGA / partido", higherIsBetter: false },
    ],
  },
  {
    title: "Portería",
    metrics: [{ key: "savesPerGame", label: "Atajadas (paradas) / partido" }],
  },
];

/** ¿Hay al menos un valor (local o visitante) en este grupo? */
function groupHasData(group: MetricGroup, home: StatLine, away: StatLine): boolean {
  return group.metrics.some(
    (m) => home[m.key] !== null || away[m.key] !== null
  );
}

// Orden y etiquetas fijas para los botones (independientes de lo que devuelva la IA).
const TABS: { key: StatWindowKey; label: string }[] = [
  { key: "season", label: "Temporada" },
  { key: "last10", label: "Últimos 10" },
  { key: "h2h", label: "H2H · últimos 5" },
];

const emptyLine: StatLine = {
  goalsForPerGame: null,
  goalsAgainstPerGame: null,
  possession: null,
  shotsPerGame: null,
  shotsOnTargetPerGame: null,
  xg: null,
  tacklesPerGame: null,
  interceptionsPerGame: null,
  foulsCommittedPerGame: null,
  foulsDrawnPerGame: null,
  xga: null,
  savesPerGame: null,
};

export function StatsTabs({
  windows,
  homeName,
  awayName,
  h2h,
}: {
  windows: StatWindow[];
  homeName: string;
  awayName: string;
  h2h?: { summary: string; recent: H2HMatch[] };
}) {
  const [active, setActive] = useState<StatWindowKey>("season");

  const byKey = (k: StatWindowKey) => (windows ?? []).find((w) => w.key === k);
  const current = byKey(active);
  const home = current?.home ?? emptyLine;
  const away = current?.away ?? emptyLine;
  const hasData = current?.available !== false && !!current;

  return (
    <div>
      {/* Selector de ventana */}
      <div className="mb-4 flex gap-1 rounded-xl border border-line bg-surface-2 p-1">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setActive(t.key)}
            className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-medium transition sm:text-sm ${
              active === t.key
                ? "bg-accent/15 text-accent"
                : "text-muted hover:text-ink"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Cabecera local · visitante */}
      <div className="mb-3 flex items-center justify-between text-xs">
        <span className="font-semibold text-accent">{homeName}</span>
        <span className="text-faint">local · visitante</span>
        <span className="font-semibold text-win">{awayName}</span>
      </div>

      {current?.note ? (
        <p className="mb-3 text-center text-xs text-faint">{current.note}</p>
      ) : null}

      {hasData ? (
        <div className="space-y-5">
          {GROUPS.map((group) => {
            if (!groupHasData(group, home, away)) return null;
            return (
              <div key={group.title}>
                <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-accent/80">
                  {group.title}
                </h4>
                <div className="space-y-3">
                  {group.metrics.map((m) => (
                    <StatBar
                      key={m.key}
                      label={m.label}
                      left={home[m.key]}
                      right={away[m.key]}
                      higherIsBetter={m.higherIsBetter ?? true}
                      suffix={m.suffix ?? ""}
                      decimals={m.decimals ?? 1}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="py-4 text-center text-sm text-muted">
          No se encontraron datos suficientes para esta ventana.
        </p>
      )}

      {/* En la pestaña H2H, además, los últimos enfrentamientos */}
      {active === "h2h" && h2h ? (
        <div className="mt-5 border-t border-line/60 pt-4">
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted">
            <History className="h-4 w-4 text-accent" /> Últimos enfrentamientos
          </div>
          {h2h.summary ? (
            <p className="text-sm text-muted">{h2h.summary}</p>
          ) : null}
          {h2h.recent?.length ? (
            <ul className="mt-3 divide-y divide-line/60 text-sm">
              {h2h.recent.map((mt, i) => (
                <li key={i} className="flex items-center justify-between gap-3 py-2">
                  <span className="text-faint">{mt.date}</span>
                  <span className="stat-num font-semibold">{mt.result}</span>
                  <span className="text-xs text-muted">{mt.competition || ""}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-faint">Sin enfrentamientos recientes registrados.</p>
          )}
        </div>
      ) : null}
    </div>
  );
}
