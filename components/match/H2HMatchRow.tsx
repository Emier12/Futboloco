"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import type { H2HPlayedMatch } from "@/lib/types";
import { Crest } from "@/components/ui/Crest";
import { MatchStatsTable } from "./MatchStatsTable";

export function H2HMatchRow({
  match,
  defaultOpen = false,
  body,
}: {
  match: H2HPlayedMatch;
  defaultOpen?: boolean;
  body?: ReactNode; // contenido personalizado del desplegable (si no, tabla de equipo)
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="panel-2 overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center gap-2 p-3 text-left transition hover:bg-surface-2/60 sm:gap-3"
      >
        <span className="w-16 shrink-0 text-xs text-faint">{match.date}</span>
        <span className="flex flex-1 items-center justify-end gap-2 truncate text-sm text-ink">
          <span className="truncate">{match.home}</span>
          <Crest url={match.homeLogo} size={18} />
        </span>
        <span className="stat-num min-w-[52px] rounded-md bg-base px-2 py-0.5 text-center font-bold text-ink">
          {match.homeScore}-{match.awayScore}
        </span>
        <span className="flex flex-1 items-center gap-2 truncate text-sm text-ink">
          <Crest url={match.awayLogo} size={18} />
          <span className="truncate">{match.away}</span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-accent transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open ? (
        <div className="border-t border-line/60 p-4">
          {match.competition ? (
            <div className="mb-3 text-center text-xs text-faint">{match.competition}</div>
          ) : null}
          {body ?? <MatchStatsTable categories={match.categories} />}
        </div>
      ) : null}
    </div>
  );
}
