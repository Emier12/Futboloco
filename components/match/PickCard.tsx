import type { BetPick } from "@/lib/types";
import { ConfidenceGauge } from "@/components/ui/ConfidenceGauge";

export function PickCard({
  pick,
  showConfidence = true,
}: {
  pick: BetPick;
  showConfidence?: boolean;
}) {
  return (
    <div className="panel-2 p-4">
      <div className="text-xs uppercase tracking-wide text-muted">{pick.market}</div>
      <div className="stat-num mt-0.5 text-lg font-bold text-ink">{pick.selection}</div>
      {showConfidence ? (
        <div className="mt-2">
          <ConfidenceGauge level={pick.confidence} />
        </div>
      ) : null}
      <p className="mt-2 text-xs leading-relaxed text-muted">{pick.rationale}</p>
    </div>
  );
}
