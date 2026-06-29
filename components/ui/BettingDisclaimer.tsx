import { ShieldAlert } from "lucide-react";

export function BettingDisclaimer() {
  return (
    <div className="panel-2 flex items-start gap-2.5 border-draw/30 p-4 text-xs leading-relaxed text-muted">
      <ShieldAlert className="h-4 w-4 shrink-0 text-draw" />
      <p>
        <strong className="text-draw">Juego responsable.</strong> Estas recomendaciones son
        un análisis informativo generado por IA, <strong>no</strong> una predicción garantizada.
        Apostar conlleva riesgo de pérdida económica. Solo para mayores de 18 años. Si crees que
        el juego es un problema para ti, busca ayuda (España: 900 200 225 · jugarbien.es).
      </p>
    </div>
  );
}
