"use client";

import { useCallback, useState } from "react";
import { analyze } from "./client";
import { useMatch } from "./matchContext";
import type { Meta } from "./types";

/**
 * Hook de estado para ejecutar un análisis contra una API route.
 * Si se pasa `cacheKey`, el resultado se guarda/lee de la caché del partido activo,
 * de modo que al volver a la sección no se vuelve a llamar a la IA.
 */
export function useAnalysis<T>(endpoint: string, cacheKey?: string) {
  const { getResult, setResult } = useMatch();
  // Semilla inicial desde la caché (solo en el primer render del montaje).
  const [seed] = useState(() => (cacheKey ? getResult(cacheKey) : null));

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<T | null>((seed?.data as T) ?? null);
  const [meta, setMeta] = useState<Meta | null>((seed?.meta as Meta) ?? null);

  const run = useCallback(
    async (payload: unknown) => {
      setLoading(true);
      setError(null);
      setData(null);
      setMeta(null);
      try {
        const res = await analyze<T>(endpoint, payload);
        setData(res.data);
        setMeta(res.meta);
        if (cacheKey) setResult(cacheKey, res.data, res.meta);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Error inesperado.");
      } finally {
        setLoading(false);
      }
    },
    [endpoint, cacheKey, setResult]
  );

  const reset = useCallback(() => {
    setError(null);
    setData(null);
    setMeta(null);
  }, []);

  return { loading, error, data, meta, run, reset };
}
