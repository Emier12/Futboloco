import { Layers, ArrowRight } from "lucide-react";
import type { ComboPick } from "@/lib/types";
import { ConfidenceGauge } from "@/components/ui/ConfidenceGauge";

export function ComboCard({ combo }: { combo: ComboPick }) {
  return (
    <div className="panel-2 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 font-display font-semibold text-ink">
          <Layers className="h-4 w-4 text-accent" />
          {combo.label}
          <span className="text-xs font-normal text-faint">
            · {combo.legs.length} selecciones
          </span>
        </span>
        <ConfidenceGauge level={combo.confidence} />
      </div>

      <ul className="mt-3 space-y-1.5">
        {combo.legs.map((leg, i) => (
          <li key={i} className="flex items-center gap-2 text-sm">
            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-accent/70" />
            <span className="text-xs uppercase tracking-wide text-muted">{leg.market}:</span>
            <span className="font-semibold text-ink">{leg.selection}</span>
          </li>
        ))}
      </ul>

      <p className="mt-3 text-xs leading-relaxed text-muted">{combo.rationale}</p>
    </div>
  );
}
