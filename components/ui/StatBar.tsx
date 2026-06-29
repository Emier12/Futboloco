/**
 * Barra de comparación horizontal entre dos valores (p. ej. local vs visitante).
 * El lado con mayor valor se resalta. Maneja valores nulos como "s/d".
 */
function fmt(v: number | null, decimals: number, suffix: string): string {
  if (v === null || v === undefined || Number.isNaN(v)) return "s/d";
  return `${Number.isInteger(v) ? v : v.toFixed(decimals)}${suffix}`;
}

export function StatBar({
  label,
  left,
  right,
  decimals = 1,
  suffix = "",
  higherIsBetter = true,
}: {
  label: string;
  left: number | null;
  right: number | null;
  decimals?: number;
  suffix?: string;
  higherIsBetter?: boolean;
}) {
  const l = left ?? 0;
  const r = right ?? 0;
  const total = l + r;
  const leftPct = total > 0 ? (l / total) * 100 : 50;
  const rightPct = 100 - leftPct;

  const bothPresent = left !== null && right !== null;
  let leftWins = false;
  let rightWins = false;
  if (bothPresent && left !== right) {
    const leftBigger = left > right;
    leftWins = higherIsBetter ? leftBigger : !leftBigger;
    rightWins = !leftWins;
  }

  return (
    <div>
      <div className="flex items-center justify-between text-sm">
        <span className={`stat-num font-semibold ${leftWins ? "text-accent" : "text-ink"}`}>
          {fmt(left, decimals, suffix)}
        </span>
        <span className="text-xs uppercase tracking-wide text-muted">{label}</span>
        <span className={`stat-num font-semibold ${rightWins ? "text-win" : "text-ink"}`}>
          {fmt(right, decimals, suffix)}
        </span>
      </div>
      <div className="mt-1.5 flex h-2 overflow-hidden rounded-full bg-base">
        <div
          className={`h-full transition-all ${leftWins ? "bg-accent" : "bg-accent/40"}`}
          style={{ width: `${leftPct}%` }}
        />
        <div className="w-px bg-base" />
        <div
          className={`h-full transition-all ${rightWins ? "bg-win" : "bg-win/40"}`}
          style={{ width: `${rightPct}%` }}
        />
      </div>
    </div>
  );
}
