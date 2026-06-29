import { AlertTriangle, SearchX, Info } from "lucide-react";
import type { ReactNode } from "react";

export function ErrorState({ message }: { message: string }) {
  return (
    <div className="panel flex items-start gap-3 border-loss/40 p-5">
      <AlertTriangle className="h-5 w-5 shrink-0 text-loss" />
      <div>
        <p className="font-display font-semibold text-loss">No se pudo completar el análisis</p>
        <p className="mt-1 text-sm text-muted">{message}</p>
      </div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  children,
}: {
  icon?: ReactNode;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="panel flex flex-col items-center gap-2 p-10 text-center">
      <div className="text-faint">{icon ?? <SearchX className="h-8 w-8" />}</div>
      <p className="font-display text-lg font-semibold">{title}</p>
      {children ? <div className="max-w-md text-sm text-muted">{children}</div> : null}
    </div>
  );
}

/** Aviso cuando la búsqueda no encontró datos suficientes (no inventar). */
export function NoDataNote({ note }: { note?: string }) {
  return (
    <div className="panel-2 flex items-start gap-2 border-draw/30 p-4 text-sm">
      <Info className="h-4 w-4 shrink-0 text-draw" />
      <p className="text-muted">
        {note ||
          "No se encontraron datos recientes suficientes para esta consulta. Los resultados pueden estar incompletos."}
      </p>
    </div>
  );
}
