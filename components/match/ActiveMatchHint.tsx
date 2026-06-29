"use client";

import { Info } from "lucide-react";
import { useMatch } from "@/lib/matchContext";

/** Aviso inline que confirma que la página muestra datos del partido activo. */
export function ActiveMatchHint({ note }: { note?: string }) {
  const { match, ready } = useMatch();
  if (!ready || !match) return null;

  return (
    <div className="panel-2 mb-4 flex items-center gap-2 border-accent/30 p-3 text-sm">
      <Info className="h-4 w-4 shrink-0 text-accent" />
      <p className="text-muted">
        {note ?? "Mostrando datos del partido activo:"}{" "}
        <span className="font-semibold text-ink">
          {match.home} vs {match.away}
        </span>
        {match.competition ? <span className="text-faint"> · {match.competition}</span> : null}
      </p>
    </div>
  );
}
