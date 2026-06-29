import type { ReactNode } from "react";

type Variant = "default" | "accent" | "win" | "draw" | "loss" | "outline";

const styles: Record<Variant, string> = {
  default: "bg-surface-2 text-muted border-line",
  accent: "bg-accent/15 text-accent border-accent/30",
  win: "bg-win/15 text-win border-win/30",
  draw: "bg-draw/15 text-draw border-draw/30",
  loss: "bg-loss/15 text-loss border-loss/30",
  outline: "bg-transparent text-ink border-line",
};

export function Badge({
  children,
  variant = "default",
  className = "",
}: {
  children: ReactNode;
  variant?: Variant;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
