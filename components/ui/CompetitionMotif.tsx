"use client";

import { useId, type ReactNode } from "react";
import type { MotifType } from "@/lib/competitionThemes";

/** Patrón decorativo que se repite, teñido con el acento actual (variable CSS). */
export function CompetitionMotif({
  type,
  className = "",
  opacity = 0.15,
}: {
  type: MotifType;
  className?: string;
  opacity?: number;
}) {
  const rawId = useId().replace(/[^a-zA-Z0-9]/g, "");
  const pid = `motif-${type}-${rawId}`;

  let size = 40;
  let transform: string | undefined;
  let tile: ReactNode;

  switch (type) {
    case "stars":
      size = 52;
      tile = (
        <path
          d="M14 4l1.9 4.1 4.5.5-3.4 3 1 4.4L14 17.7 9.9 16l1-4.4-3.4-3 4.5-.5z"
          fill="currentColor"
        />
      );
      break;
    case "stripes":
      size = 14;
      transform = "rotate(45)";
      tile = <line x1="0" y1="0" x2="0" y2="14" stroke="currentColor" strokeWidth="2" />;
      break;
    case "dots":
      size = 22;
      tile = <circle cx="3" cy="3" r="2" fill="currentColor" />;
      break;
    case "hex":
      size = 46;
      tile = (
        <path
          d="M12 2l10 6v12l-10 6L2 20V8z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
        />
      );
      break;
    case "rings":
      size = 50;
      tile = (
        <>
          <circle cx="25" cy="25" r="9" fill="none" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="25" cy="25" r="18" fill="none" stroke="currentColor" strokeWidth="1" />
        </>
      );
      break;
    case "globe":
      size = 64;
      tile = (
        <>
          <circle cx="32" cy="32" r="22" fill="none" stroke="currentColor" strokeWidth="1" />
          <ellipse cx="32" cy="32" rx="9" ry="22" fill="none" stroke="currentColor" strokeWidth="1" />
          <line x1="10" y1="32" x2="54" y2="32" stroke="currentColor" strokeWidth="1" />
          <path d="M14 20 Q32 28 50 20 M14 44 Q32 36 50 44" fill="none" stroke="currentColor" strokeWidth="1" />
        </>
      );
      break;
  }

  return (
    <svg
      aria-hidden
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      style={{ color: "rgb(var(--accent))", opacity }}
    >
      <defs>
        <pattern
          id={pid}
          width={size}
          height={size}
          patternUnits="userSpaceOnUse"
          patternTransform={transform}
        >
          {tile}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${pid})`} />
    </svg>
  );
}
