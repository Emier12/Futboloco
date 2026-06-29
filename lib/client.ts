import type { ApiResponse } from "./types";

/**
 * Helper de cliente para llamar a las API routes de análisis.
 * Lanza un Error con mensaje legible si la respuesta no es OK.
 */
export async function analyze<T>(
  endpoint: string,
  payload: unknown
): Promise<ApiResponse<T>> {
  let res: Response;
  try {
    res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error("No se pudo conectar con el servidor. ¿Está la app en marcha?");
  }

  let json: unknown = null;
  try {
    json = await res.json();
  } catch {
    // sin cuerpo JSON
  }

  if (!res.ok) {
    const msg =
      (json as { error?: string })?.error ||
      `Error ${res.status} al generar el análisis.`;
    throw new Error(msg);
  }

  return json as ApiResponse<T>;
}
