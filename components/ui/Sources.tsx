import { Globe, ExternalLink } from "lucide-react";
import type { Meta } from "@/lib/types";

export function Sources({ meta }: { meta: Meta }) {
  const { sources, searchRequests } = meta;
  return (
    <div className="panel-2 p-4">
      <div className="mb-2 flex items-center gap-2 text-xs uppercase tracking-wide text-muted">
        <Globe className="h-3.5 w-3.5 text-accent" />
        Datos vía búsqueda web en tiempo real
        {searchRequests > 0 ? ` · ${searchRequests} búsqueda(s)` : ""}
      </div>
      {sources.length === 0 ? (
        <p className="text-xs text-faint">No se registraron fuentes citadas.</p>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {sources.slice(0, 12).map((s, i) => (
            <li key={i}>
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="chip max-w-[260px] truncate hover:border-accent/50 hover:text-accent"
                title={s.title}
              >
                <ExternalLink className="h-3 w-3 shrink-0" />
                <span className="truncate">{s.title}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-3 text-[11px] leading-relaxed text-faint">
        Información orientativa generada por IA a partir de fuentes públicas. Puede contener
        imprecisiones; no es una base de datos verificada.
      </p>
    </div>
  );
}
