import type { StatCategory, StatCompareRow } from "@/lib/types";

function Row({ r }: { r: StatCompareRow }) {
  const total = r.homeVal + r.awayVal;
  const lp = total > 0 ? (r.homeVal / total) * 100 : 50;
  const tie = r.homeVal === r.awayVal;
  const homeWins = !tie && (r.lowerBetter ? r.homeVal < r.awayVal : r.homeVal > r.awayVal);
  const awayWins = !tie && !homeWins;

  return (
    <div className="py-2">
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className={`stat-num font-semibold ${homeWins ? "text-accent" : "text-ink"}`}>
          {r.home}
        </span>
        <span className="px-2 text-center text-xs text-muted">{r.label}</span>
        <span className={`stat-num font-semibold ${awayWins ? "text-win" : "text-ink"}`}>
          {r.away}
        </span>
      </div>
      <div className="mt-1 flex h-1.5 overflow-hidden rounded-full bg-base">
        <div
          className={`h-full transition-all ${homeWins ? "bg-accent" : "bg-accent/40"}`}
          style={{ width: `${lp}%` }}
        />
        <div className="w-px bg-base" />
        <div
          className={`h-full transition-all ${awayWins ? "bg-win" : "bg-win/40"}`}
          style={{ width: `${100 - lp}%` }}
        />
      </div>
    </div>
  );
}

export function MatchStatsTable({ categories }: { categories: StatCategory[] }) {
  if (!categories?.length) {
    return (
      <p className="text-center text-sm text-muted">
        Sin estadísticas detalladas para este partido.
      </p>
    );
  }
  return (
    <div className="space-y-5">
      {categories.map((cat) => (
        <div key={cat.category}>
          <h4 className="mb-1.5 text-center text-[11px] font-semibold uppercase tracking-wider text-accent/80">
            {cat.category}
          </h4>
          <div className="divide-y divide-line/40">
            {cat.rows.map((r, i) => (
              <Row key={i} r={r} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
