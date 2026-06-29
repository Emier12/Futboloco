export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`skeleton rounded-lg ${className}`} />;
}

export function AnalysisSkeleton({ message }: { message?: string }) {
  return (
    <div className="space-y-5">
      {message ? (
        <div className="flex items-center gap-3 text-sm text-accent">
          <span className="h-2 w-2 animate-ping rounded-full bg-accent" />
          {message}
        </div>
      ) : null}
      <Skeleton className="h-24 w-full" />
      <div className="grid gap-5 md:grid-cols-2">
        <Skeleton className="h-56 w-full" />
        <Skeleton className="h-56 w-full" />
      </div>
      <Skeleton className="h-40 w-full" />
    </div>
  );
}
