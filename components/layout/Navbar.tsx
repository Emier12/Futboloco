"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Goal,
  Swords,
  Users,
  UserSearch,
  TrendingUp,
  Database,
  LayoutDashboard,
} from "lucide-react";

const links = [
  { href: "/", label: "Inicio", icon: LayoutDashboard },
  { href: "/partido", label: "Partido", icon: Goal },
  { href: "/comparar-jugadores", label: "Jugadores", icon: Users },
  { href: "/choque-estilos", label: "Estilos", icon: Swords },
  { href: "/ficha", label: "Ficha", icon: UserSearch },
  { href: "/tendencias", label: "Tendencias", icon: TrendingUp },
  { href: "/datos", label: "Datos", icon: Database },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-base/80 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 h-16">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent/15 text-accent shadow-glow">
            <Activity className="h-5 w-5" />
          </span>
          <span className="font-display text-lg font-bold tracking-wide">
            FÚTBOL<span className="text-accent">IA</span>
          </span>
        </Link>

        <ul className="flex items-center gap-1 overflow-x-auto">
          {links.map(({ href, label, icon: Icon }) => {
            const active =
              href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition whitespace-nowrap ${
                    active
                      ? "bg-accent/15 text-accent"
                      : "text-muted hover:bg-surface-2 hover:text-ink"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
