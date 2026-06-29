// Fragmentos de prompt reutilizables entre módulos.

export function todayStr(): string {
  return new Date().toLocaleDateString("es-ES", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/** Reglas de salida JSON que se añaden al final de cada system prompt. */
export const JSON_ONLY = `
REGLAS DE SALIDA (OBLIGATORIas):
- Responde EXCLUSIVAMENTE con el objeto JSON especificado: sin texto antes ni después, sin comentarios, sin markdown fuera del JSON.
- Usa null para cualquier dato numérico que no encuentres con seguridad. NUNCA inventes ni estimes cifras concretas como si fueran reales.
- Si la búsqueda web no aporta datos recientes suficientes, marca "dataAvailable": false y explícalo en "notes". Es preferible admitir que faltan datos a rellenar con invenciones.
- Todo el texto (descripciones, razonamientos) en español.
- Sé prudente y honesto sobre la incertidumbre.`;

/** Rol base: investigar con web_search antes de responder. */
export const RESEARCH_ROLE = `Usas la herramienta de búsqueda web (web_search) para obtener datos REALES y ACTUALES antes de responder. No te fías de tu memoria para datos que cambian con el tiempo (resultados, estadísticas, lesiones, mercado); los verificas con búsquedas concretas. Tras investigar, sintetizas un análisis estructurado y honesto.`;
