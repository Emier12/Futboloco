"use client";

import Link from "next/link";
import {
  Goal,
  Users,
  Swords,
  UserSearch,
  TrendingUp,
  ArrowRight,
  Activity,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Favorites } from "@/components/dashboard/Favorites";
import { MatchSearchForm } from "@/components/match/MatchSearchForm";

type ModuleCard = {
  href: string;
  icon: LucideIcon;
  title: string;
  desc: string;
};

const MODULES: ModuleCard[] = [
  {
    href: "/partido",
    icon: Goal,
    title: "Analizador de Partidos",
    desc: "Forma, stats comparadas, lectura táctica, H2H y apuestas razonadas por nivel de confianza.",
  },
  {
    href: "/choque-estilos",
    icon: Swords,
    title: "Choque de Estilos",
    desc: "Perfil táctico de los dos equipos: posesión, pressing, métricas y quién impone su juego.",
  },
  {
    href: "/comparar-jugadores",
    icon: Users,
    title: "Comparador de Jugadores",
    desc: "Hasta 3 jugadores enfrentados por categorías, con radar y veredicto del scout.",
  },
  {
    href: "/tendencias",
    icon: TrendingUp,
    title: "Tendencias por Liga",
    desc: "Rachas por mercado (over, BTTS…) con caché manual y cruces de doble tendencia.",
  },
  {
    href: "/ficha",
    icon: UserSearch,
    title: "Ficha Individual",
    desc: "Scouting report de un jugador o equipo: stats, forma, fortalezas y debilidades.",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-10">
      {/* Hero + búsqueda de partido (centro de todo) */}
      <section className="panel relative overflow-hidden p-8 sm:p-12 animate-fade-up">
        <div className="pointer-events-none absolute inset-0 bg-radial-glow" />
        <div className="pointer-events-none absolute inset-0 bg-grid-faint opacity-40" />
        <div className="relative mx-auto max-w-2xl">
          <div className="text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface-2 px-3 py-1 text-xs text-muted">
              <Activity className="h-3.5 w-3.5 text-accent" /> Análisis con IA y datos en
              tiempo real
            </span>
            <h1 className="mt-4 font-display text-3xl font-bold leading-tight sm:text-5xl">
              ¿Qué <span className="text-accent">partido</span> quieres analizar?
            </h1>
            <p className="mt-3 text-sm text-muted sm:text-base">
              Busca un enfrentamiento una vez y <strong className="text-ink">todas</strong>{" "}
              las secciones (partido, estilos, jugadores, tendencias…) trabajarán sobre él.
            </p>
          </div>

          <div className="mt-6">
            <MatchSearchForm />
          </div>

          <p className="mt-4 text-center text-xs text-faint">
            ¿Solo quieres ver un jugador o equipo suelto?{" "}
            <Link href="/ficha" className="text-accent hover:underline">
              Ir a Ficha individual
            </Link>
          </p>
        </div>
      </section>

      {/* Favoritos guardados (localStorage) */}
      <Favorites />

      {/* Accesos a secciones */}
      <section>
        <h2 className="mb-4 font-display text-sm font-semibold uppercase tracking-wider text-muted">
          Secciones de análisis
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MODULES.map(({ href, icon: Icon, title, desc }) => (
            <Link
              key={href}
              href={href}
              className="panel group p-5 transition hover:border-accent/40 hover:shadow-glow"
            >
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent/15 text-accent">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="font-display text-lg font-bold">{title}</h3>
              </div>
              <p className="mt-3 text-sm text-muted">{desc}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-accent">
                Abrir
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Aviso de datos */}
      <section className="panel-2 p-5 text-center text-xs text-muted">
        Todos los análisis se generan con IA a partir de búsquedas web en tiempo real. Los
        datos pueden no ser 100% exactos ni coincidir con bases verificadas como FBref.
        Cada análisis consume cuota de tu API de Anthropic.
      </section>
    </div>
  );
}
