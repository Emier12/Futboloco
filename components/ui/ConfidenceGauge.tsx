import type { Confidence } from "@/lib/types";

const cfg: Record<
  Confidence,
  { segments: number; color: string; track: string; label: string }
> = {
  alta: { segments: 3, color: "bg-win", track: "text-win", label: "Confianza alta" },
  media: { segments: 2, color: "bg-draw", track: "text-draw", label: "Confianza media" },
  baja: { segments: 1, color: "bg-loss", track: "text-loss", label: "Confianza baja" },
};

// Barras de altura creciente (tipo "intensidad de señal").
const HEIGHTS = ["h-2", "h-3", "h-4"];

export function ConfidenceGauge({
  level,
  className = "",
}: {
  level: Confidence;
  className?: string;
}) {
  const c = cfg[level] ?? cfg.media;
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="flex items-end gap-0.5" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className={`w-1.5 rounded-sm transition-colors ${HEIGHTS[i]} ${
              i < c.segments ? c.color : "bg-line"
            }`}
          />
        ))}
      </div>
      <span className={`text-xs font-semibold uppercase tracking-wide ${c.track}`}>
        {c.label}
      </span>
    </div>
  );
}
