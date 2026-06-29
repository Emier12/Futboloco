"use client";

import { useEffect } from "react";
import { themeForCompetition, DEFAULT_THEME } from "./competitionThemes";

/**
 * Aplica el tema de color de la competición a toda la página (vía variables CSS en
 * <html>). Al desmontar o cambiar a algo sin tema, restaura el acento por defecto.
 * Devuelve el tema resuelto por si la UI quiere mostrar su etiqueta.
 */
export function useCompetitionTheme(competition?: string | null) {
  const theme = themeForCompetition(competition);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--accent", theme.accent);
    root.style.setProperty("--accent-soft", theme.accentSoft);
    root.style.setProperty("--accent-dim", theme.accentDim);
    return () => {
      root.style.setProperty("--accent", DEFAULT_THEME.accent);
      root.style.setProperty("--accent-soft", DEFAULT_THEME.accentSoft);
      root.style.setProperty("--accent-dim", DEFAULT_THEME.accentDim);
    };
  }, [theme.accent, theme.accentSoft, theme.accentDim]);

  return theme;
}
