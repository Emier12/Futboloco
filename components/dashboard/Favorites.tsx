"use client";

import Link from "next/link";
import { Star, X, User, Shield } from "lucide-react";
import { useShortlist } from "@/lib/useShortlist";

export function Favorites() {
  const { items, ready, remove } = useShortlist();

  // No renderizamos nada hasta hidratar ni si no hay favoritos.
  if (!ready || items.length === 0) return null;

  return (
    <section>
      <h2 className="mb-4 flex items-center gap-2 font-display text-sm font-semibold uppercase tracking-wider text-muted">
        <Star className="h-4 w-4 text-draw" /> Tus favoritos
      </h2>
      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <div
            key={item.id}
            className="group flex items-center gap-1 rounded-full border border-line bg-surface-2 pl-1 pr-1"
          >
            <Link
              href={`/ficha?q=${encodeURIComponent(item.label)}&kind=${item.type}`}
              className="flex items-center gap-1.5 rounded-full px-2.5 py-1 text-sm text-ink hover:text-accent"
            >
              {item.type === "equipo" ? (
                <Shield className="h-3.5 w-3.5 text-muted" />
              ) : (
                <User className="h-3.5 w-3.5 text-muted" />
              )}
              {item.label}
            </Link>
            <button
              type="button"
              onClick={() => remove(item.id)}
              title="Quitar"
              className="grid h-5 w-5 place-items-center rounded-full text-faint hover:bg-loss/15 hover:text-loss"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
