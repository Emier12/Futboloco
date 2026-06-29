"use client";

import { Trophy } from "lucide-react";
import type { ResolvedTheme } from "@/lib/competitionThemes";
import { CompetitionMotif } from "@/components/ui/CompetitionMotif";

/** Cabecera temática al elegir competición: imagen de fondo + velo + lema. */
export function CompetitionBanner({ theme }: { theme: ResolvedTheme }) {
  return (
    <div className="panel relative min-h-[120px] overflow-hidden p-5 animate-fade-up sm:p-6">
      {/* Fondo: imagen de la competición o, si falta, el motivo */}
      {theme.image ? (
        <div
          className="pointer-events-none absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url("${theme.image}")` }}
        />
      ) : (
        <CompetitionMotif type={theme.pattern} opacity={0.16} />
      )}

      {/* Velo oscuro para que el texto sea legible sobre cualquier imagen */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(110deg, rgb(10 14 26 / 0.94) 0%, rgb(10 14 26 / 0.74) 45%, rgb(10 14 26 / 0.42) 100%)",
        }}
      />
      {/* Tinte de acento sutil */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ backgroundImage: "linear-gradient(0deg, rgb(var(--accent) / 0.14), transparent 65%)" }}
      />

      <div className="relative flex items-center gap-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-accent/40 bg-accent/15 text-accent shadow-glow">
          <Trophy className="h-6 w-6" />
        </span>
        <div className="min-w-0">
          <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">
            Modo competición
          </div>
          <h2
            className="font-display text-2xl font-bold leading-tight drop-shadow sm:text-3xl"
            style={{
              backgroundImage:
                "linear-gradient(90deg, rgb(var(--accent)), rgb(var(--accent-soft)))",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
            }}
          >
            {theme.label}
          </h2>
          {theme.tagline ? (
            <p className="mt-0.5 text-sm text-muted">{theme.tagline}</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
