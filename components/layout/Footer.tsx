import { ShieldAlert, Info } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-line/70 bg-base/60">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6 space-y-3 text-xs text-muted">
        <div className="flex items-start gap-2">
          <Info className="h-4 w-4 mt-0.5 shrink-0 text-accent/80" />
          <p>
            Los datos se obtienen mediante <strong>búsqueda web en tiempo real</strong> y
            pueden no ser 100% exactos ni estar verificados. Esto no es una base de datos
            oficial tipo FBref: contrasta siempre con fuentes primarias.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <ShieldAlert className="h-4 w-4 mt-0.5 shrink-0 text-draw" />
          <p>
            <strong className="text-draw">Juego responsable.</strong> Las recomendaciones de
            apuesta son análisis informativos, no garantías. Apostar implica riesgo de
            pérdida económica. Prohibido para menores de 18 años. Si el juego es un problema,
            busca ayuda (España: 900 200 225).
          </p>
        </div>
        <p className="pt-1 text-faint">
          Fútbol IA · Centro de Análisis — proyecto educativo. Hecho con Next.js y la API de
          Anthropic.
        </p>
      </div>
    </footer>
  );
}
