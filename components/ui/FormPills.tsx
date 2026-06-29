import type { FormResult } from "@/lib/types";

const map: Record<FormResult, { cls: string; letter: string; title: string }> = {
  W: { cls: "bg-win/20 text-win border-win/40", letter: "V", title: "Victoria" },
  D: { cls: "bg-draw/20 text-draw border-draw/40", letter: "E", title: "Empate" },
  L: { cls: "bg-loss/20 text-loss border-loss/40", letter: "D", title: "Derrota" },
};

export function FormPills({ form }: { form: FormResult[] }) {
  if (!form?.length) {
    return <span className="text-sm text-faint">Sin datos de forma</span>;
  }
  return (
    <div className="flex items-center gap-1.5">
      {form.map((r, i) => {
        const m = map[r] ?? map.D;
        return (
          <span
            key={i}
            title={m.title}
            className={`grid h-7 w-7 place-items-center rounded-md border text-xs font-bold ${m.cls}`}
          >
            {m.letter}
          </span>
        );
      })}
    </div>
  );
}
