"use client";

import { Star } from "lucide-react";
import { useShortlist, makeId, type ShortlistItem } from "@/lib/useShortlist";

export function FavoriteButton({
  label,
  type,
}: {
  label: string;
  type: ShortlistItem["type"];
}) {
  const { has, toggle, ready } = useShortlist();
  const id = makeId(label, type);
  const active = has(id);

  return (
    <button
      type="button"
      onClick={() => toggle({ id, label, type })}
      aria-pressed={active}
      title={active ? "Quitar de favoritos" : "Guardar en favoritos"}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
        active
          ? "border-draw/40 bg-draw/15 text-draw"
          : "border-line bg-surface-2 text-muted hover:text-ink"
      } ${ready ? "" : "opacity-0"}`}
    >
      <Star className={`h-3.5 w-3.5 ${active ? "fill-draw" : ""}`} />
      {active ? "Guardado" : "Guardar"}
    </button>
  );
}
