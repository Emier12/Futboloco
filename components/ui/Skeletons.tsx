/** Bloques de carga (skeleton) con shimmer, para imitar el layout mientras llega el dato. */

function Bar({ className = "" }: { className?: string }) {
  return <div className={`skeleton rounded ${className}`} />;
}

/** Skeleton de una tabla (clasificación, tendencias). */
export function TableSkeleton({ rows = 10 }: { rows?: number }) {
  return (
    <div className="panel p-5">
      <Bar className="mb-4 h-4 w-48" />
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center gap-3">
            <Bar className="h-4 w-5" />
            <Bar className="h-4 flex-1" />
            <Bar className="h-4 w-10" />
            <Bar className="h-4 w-16" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Skeleton del resultado de un partido (cabecera + barras + paneles). */
export function MatchSkeleton() {
  return (
    <div className="space-y-5">
      <div className="panel p-6">
        <Bar className="mx-auto h-3 w-40" />
        <div className="mt-4 flex items-center justify-center gap-4">
          <Bar className="h-8 flex-1" />
          <Bar className="h-5 w-10" />
          <Bar className="h-8 flex-1" />
        </div>
        <Bar className="mx-auto mt-4 h-3 w-3/4" />
      </div>
      <div className="panel p-5">
        <Bar className="mb-4 h-4 w-44" />
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Bar key={i} className="h-6 w-full" />
          ))}
        </div>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <Bar className="h-40 w-full rounded-xl" />
        <Bar className="h-40 w-full rounded-xl" />
      </div>
    </div>
  );
}

/** Skeleton de rejilla de tarjetas (jugadores, fichas). */
export function CardsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {Array.from({ length: count }).map((_, i) => (
        <Bar key={i} className="h-28 w-full rounded-xl" />
      ))}
    </div>
  );
}
