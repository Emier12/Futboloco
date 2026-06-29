"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { IndivCategory, IndivPlayer } from "@/lib/types";

function ratingTone(r: number | null): string {
  if (r === null) return "bg-surface-3 text-muted";
  if (r >= 7.5) return "bg-accent/20 text-accent";
  if (r >= 7.0) return "bg-win/20 text-win";
  if (r >= 6.5) return "bg-draw/20 text-draw";
  return "bg-loss/20 text-loss";
}

function initials(name: string): string {
  return name
    .replace(/[.]/g, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

export function IndividualStatsTable({
  categories,
  homeName,
  awayName,
}: {
  categories: IndivCategory[];
  homeName: string;
  awayName: string;
}) {
  const [catIdx, setCatIdx] = useState(0);
  const [teamFilter, setTeamFilter] = useState<"all" | "home" | "away">("all");
  const [sortDesc, setSortDesc] = useState(true);

  const cat = categories[catIdx];

  if (!categories.length) {
    return (
      <p className="text-center text-sm text-muted">
        Sin estadísticas individuales para este partido.
      </p>
    );
  }

  const players = (cat.players ?? [])
    .filter((p) => (teamFilter === "all" ? true : p.team === teamFilter))
    .slice()
    .sort((a, b) => {
      const ra = a.rating ?? -1;
      const rb = b.rating ?? -1;
      return sortDesc ? rb - ra : ra - rb;
    });

  return (
    <div className="space-y-3">
      {/* Sub-pestañas de categoría */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {categories.map((c, i) => (
          <button
            key={c.category}
            type="button"
            onClick={() => setCatIdx(i)}
            className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              i === catIdx
                ? "bg-accent/15 text-accent"
                : "bg-surface-2 text-muted hover:text-ink"
            }`}
          >
            {c.category}
          </button>
        ))}
      </div>

      {/* Filtro por equipo */}
      <select
        className="input-field max-w-[220px] py-2 text-sm"
        value={teamFilter}
        onChange={(e) => setTeamFilter(e.target.value as "all" | "home" | "away")}
      >
        <option value="all">Todos</option>
        <option value="home">{homeName}</option>
        <option value="away">{awayName}</option>
      </select>

      {cat.players?.length ? (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-muted">
                <th className="sticky left-0 bg-surface-2 py-2 pr-3 font-medium">Jugador</th>
                <th className="px-2 py-2 text-center font-medium">
                  <button
                    type="button"
                    onClick={() => setSortDesc((s) => !s)}
                    className="inline-flex items-center gap-1 hover:text-ink"
                  >
                    Rating
                    <ChevronDown
                      className={`h-3 w-3 transition-transform ${sortDesc ? "" : "rotate-180"}`}
                    />
                  </button>
                </th>
                {cat.columns.map((col) => (
                  <th key={col} className="whitespace-nowrap px-2 py-2 text-center font-medium">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {players.map((p, i) => (
                <PlayerRow key={i} p={p} />
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="py-6 text-center text-sm text-muted">
          Datos de “{cat.category}” no disponibles en este prototipo.
        </p>
      )}
    </div>
  );
}

function PlayerRow({ p }: { p: IndivPlayer }) {
  return (
    <tr className="border-b border-line/40 transition-colors hover:bg-surface-2/40">
      <td className="sticky left-0 bg-surface py-2 pr-3">
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-surface-3 text-[10px] font-bold text-ink">
            {initials(p.name)}
          </span>
          <span
            className={`h-1.5 w-1.5 shrink-0 rounded-full ${
              p.team === "home" ? "bg-accent" : "bg-win"
            }`}
          />
          <div className="min-w-0">
            <div className="truncate font-medium text-ink">{p.name}</div>
            <div className="truncate text-[11px] text-faint">{p.position}</div>
          </div>
        </div>
      </td>
      <td className="px-2 py-2 text-center">
        <span
          className={`stat-num inline-block min-w-[34px] rounded px-1.5 py-0.5 text-xs font-bold ${ratingTone(
            p.rating
          )}`}
        >
          {p.rating !== null ? p.rating.toFixed(1) : "-"}
        </span>
      </td>
      {p.values.map((v, i) => (
        <td key={i} className="stat-num whitespace-nowrap px-2 py-2 text-center text-ink">
          {v === null || v === "" ? "-" : v}
        </td>
      ))}
    </tr>
  );
}
