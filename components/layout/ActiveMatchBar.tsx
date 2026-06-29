"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Goal, Swords, Users, TrendingUp, UserSearch, Repeat } from "lucide-react";
import { useMatch } from "@/lib/matchContext";

const SECTIONS = [
  { href: "/partido", label: "Partido", icon: Goal },
  { href: "/choque-estilos", label: "Estilos", icon: Swords },
  { href: "/comparar-jugadores", label: "Jugadores", icon: Users },
  { href: "/tendencias", label: "Tendencias", icon: TrendingUp },
  { href: "/ficha", label: "Ficha", icon: UserSearch },
];

/** Barra persistente con el partido activo: visible en todas las páginas. */
export function ActiveMatchBar() {
  const { match, ready } = useMatch();
  const pathname = usePathname();

  if (!ready || !match) return null;

  return (
    <div className="sticky top-16 z-30 border-b border-line/70 bg-surface/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2 sm:px-6">
        <span className="inline-flex items-center gap-1.5 text-sm">
          <Goal className="h-4 w-4 text-accent" />
          <span className="font-display font-bold text-accent">{match.home}</span>
          <span className="text-xs text-muted">vs</span>
          <span className="font-display font-bold text-win">{match.away}</span>
          {match.competition ? (
            <span className="ml-1 hidden text-xs text-faint sm:inline">· {match.competition}</span>
          ) : null}
        </span>

        <nav className="flex flex-wrap items-center gap-1">
          {SECTIONS.map(({ href, label, icon: Icon }) => {
            const active = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  active
                    ? "bg-accent/15 text-accent"
                    : "text-muted hover:bg-surface-2 hover:text-ink"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{label}</span>
              </Link>
            );
          })}
        </nav>

        <Link
          href="/"
          className="ml-auto inline-flex items-center gap-1 rounded-lg border border-line bg-surface-2 px-2.5 py-1 text-xs font-medium text-muted transition hover:border-accent/50 hover:text-accent"
          title="Buscar otro partido"
        >
          <Repeat className="h-3.5 w-3.5" /> Cambiar partido
        </Link>
      </div>
    </div>
  );
}
