/**
 * Extrae y parsea un objeto JSON de la respuesta del modelo de forma robusta.
 * Maneja bloques ```json, texto antes/después del objeto, comillas tipográficas
 * y comas finales.
 */
export function extractJson<T = unknown>(raw: string): T {
  if (!raw || !raw.trim()) {
    throw new Error("La IA devolvió una respuesta vacía.");
  }

  let candidate = raw.trim();

  // 1) Bloque cercado ```json ... ```
  const fence = candidate.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) candidate = fence[1].trim();

  // 2) Recortar al objeto más externo { ... }
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start !== -1 && end !== -1 && end > start) {
    candidate = candidate.slice(start, end + 1);
  }

  try {
    return JSON.parse(candidate) as T;
  } catch {
    // 3) Limpieza de errores comunes y reintento
    const cleaned = candidate
      .replace(/,\s*([}\]])/g, "$1") // comas finales
      .replace(/[“”]/g, '"') // comillas curvas dobles
      .replace(/[‘’]/g, "'"); // comillas curvas simples
    return JSON.parse(cleaned) as T;
  }
}
