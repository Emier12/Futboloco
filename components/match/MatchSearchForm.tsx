"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Goal, Search } from "lucide-react";
import { useMatch } from "@/lib/matchContext";
import { COMPETITION_THEMES } from "@/lib/competitionThemes";

const EXAMPLES: [string, string, string][] = [
  ["Real Madrid", "Barcelona", "LaLiga"],
  ["Manchester City", "Arsenal", "Premier League"],
  ["Países Bajos", "Japón", "Mundial"],
];

/**
 * Búsqueda central de partido: fija el partido activo (contexto global) y lleva al
 * análisis. A partir de ahí, todas las secciones trabajan sobre ese partido.
 */
export function MatchSearchForm({ redirectTo = "/partido" }: { redirectTo?: string }) {
  const router = useRouter();
  const { setMatch } = useMatch();
  const [home, setHome] = useState("");
  const [away, setAway] = useState("");
  const [competition, setCompetition] = useState("");

  function submit(h: string, a: string, comp: string) {
    if (!h.trim() || !a.trim()) return;
    setMatch({ home: h, away: a, competition: comp });
    router.push(redirectTo);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    submit(home, away, competition);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <input
          className="input-field"
          placeholder="Equipo local — ej. Real Madrid"
          value={home}
          onChange={(e) => setHome(e.target.value)}
        />
        <input
          className="input-field"
          placeholder="Equipo visitante — ej. Barcelona"
          value={away}
          onChange={(e) => setAway(e.target.value)}
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <select
          className="input-field sm:max-w-[260px]"
          value={competition}
          onChange={(e) => setCompetition(e.target.value)}
        >
          <option value="">Competición (opcional)</option>
          {COMPETITION_THEMES.map((t) => (
            <option key={t.id} value={t.label}>
              {t.label}
            </option>
          ))}
        </select>
        <button type="submit" className="btn-primary justify-center">
          <Search className="h-4 w-4" />
          Analizar partido
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {EXAMPLES.map(([h, a, c]) => (
          <button
            key={h}
            type="button"
            onClick={() => submit(h, a, c)}
            className="chip hover:border-accent/50 hover:text-accent"
          >
            <Goal className="h-3.5 w-3.5" /> {h} vs {a}
          </button>
        ))}
      </div>
    </form>
  );
}
