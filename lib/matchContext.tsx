"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

export type ActiveMatch = {
  home: string;
  away: string;
  competition?: string;
};

export type CachedResult = { data: unknown; meta: unknown };

type MatchContextValue = {
  match: ActiveMatch | null;
  ready: boolean; // true cuando ya se ha leído localStorage (evita parpadeos)
  setMatch: (m: ActiveMatch) => void;
  clearMatch: () => void;
  /** Lee un resultado cacheado de una sección (solo si es del partido activo). */
  getResult: (key: string) => CachedResult | null;
  /** Guarda el resultado de una sección para el partido activo (en memoria). */
  setResult: (key: string, data: unknown, meta: unknown) => void;
};

const MatchContext = createContext<MatchContextValue | null>(null);
const STORAGE_KEY = "futbolia:activeMatch";

function sigOf(m: ActiveMatch | null): string {
  return m ? `${m.home}|${m.away}|${m.competition ?? ""}` : "";
}

/** Provee el "partido activo" + caché de resultados por sección a toda la app. */
export function MatchProvider({ children }: { children: ReactNode }) {
  const [match, setMatchState] = useState<ActiveMatch | null>(null);
  const [ready, setReady] = useState(false);

  // Caché en memoria: clave de sección -> { sig, data, meta }. No se persiste
  // (los resultados pueden ser grandes); sobrevive a la navegación entre páginas.
  const cacheRef = useRef<Record<string, { sig: string } & CachedResult>>({});

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setMatchState(JSON.parse(raw) as ActiveMatch);
    } catch {
      /* sin persistencia */
    }
    setReady(true);
  }, []);

  const setMatch = useCallback((m: ActiveMatch) => {
    const clean: ActiveMatch = {
      home: m.home.trim(),
      away: m.away.trim(),
      competition: m.competition?.trim() || undefined,
    };
    setMatchState((prev) => {
      // Si cambia el partido, invalida la caché de resultados.
      if (sigOf(prev) !== sigOf(clean)) cacheRef.current = {};
      return clean;
    });
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    } catch {
      /* ignore */
    }
  }, []);

  const clearMatch = useCallback(() => {
    cacheRef.current = {};
    setMatchState(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }, []);

  const getResult = useCallback(
    (key: string): CachedResult | null => {
      const e = cacheRef.current[key];
      if (e && e.sig === sigOf(match)) return { data: e.data, meta: e.meta };
      return null;
    },
    [match]
  );

  const setResult = useCallback(
    (key: string, data: unknown, meta: unknown) => {
      cacheRef.current[key] = { sig: sigOf(match), data, meta };
    },
    [match]
  );

  return (
    <MatchContext.Provider
      value={{ match, ready, setMatch, clearMatch, getResult, setResult }}
    >
      {children}
    </MatchContext.Provider>
  );
}

export function useMatch(): MatchContextValue {
  const ctx = useContext(MatchContext);
  if (!ctx) throw new Error("useMatch debe usarse dentro de <MatchProvider>");
  return ctx;
}
