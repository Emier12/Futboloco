"use client";

import { useState, type ReactNode } from "react";

const TABS = [
  "Resumen",
  "Estadísticas",
  "Alineaciones",
  "Estadísticas individuales",
  "Comentarios",
];

/** Fila de botones de secciones (estilo FlashScore). */
export function MatchSectionTabs({
  resumen,
  estadisticas,
  individuales,
  defaultTab = "Resumen",
}: {
  resumen?: ReactNode;
  estadisticas: ReactNode;
  individuales?: ReactNode;
  defaultTab?: string;
}) {
  const [active, setActive] = useState(defaultTab);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setActive(t)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
              active === t
                ? "border-accent/60 bg-accent/15 text-accent"
                : "border-line bg-surface-2 text-muted hover:text-ink"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div>
        {active === "Resumen" && resumen ? (
          resumen
        ) : active === "Estadísticas" ? (
          estadisticas
        ) : active === "Estadísticas individuales" && individuales ? (
          individuales
        ) : (
          <div className="panel p-10 text-center text-sm text-muted">
            Sección “{active}” — próximamente.
          </div>
        )}
      </div>
    </div>
  );
}
