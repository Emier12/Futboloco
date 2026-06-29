import { NextResponse } from "next/server";
import { runAnalysis, mapAnthropicError } from "./anthropic";
import { extractJson } from "./json";
import { checkRateLimit, getClientIp } from "./ratelimit";

type Built = {
  system: string;
  user: string;
  maxTokens?: number;
  maxSearches?: number;
};

type BuildResult = Built | { error: string };

/**
 * Wrapper común para las rutas de análisis:
 *  - rate limiting por IP
 *  - parseo y validación del cuerpo (vía callback `build`)
 *  - llamada a Claude con web_search
 *  - extracción robusta del JSON
 *  - respuesta uniforme { data, meta } o { error }
 */
export async function handleAnalysis<T>(
  req: Request,
  build: (body: Record<string, unknown>) => BuildResult
): Promise<NextResponse> {
  const ip = getClientIp(req);
  const rl = checkRateLimit(ip);
  if (!rl.ok) {
    return NextResponse.json(
      {
        error: `Demasiadas peticiones seguidas. Espera ${rl.retryAfter}s para proteger tu cuota de API.`,
      },
      { status: 429, headers: { "Retry-After": String(rl.retryAfter) } }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Cuerpo de la petición inválido (se esperaba JSON)." },
      { status: 400 }
    );
  }

  const built = build(body);
  if ("error" in built) {
    return NextResponse.json({ error: built.error }, { status: 400 });
  }

  try {
    const result = await runAnalysis(built);

    let data: T;
    try {
      data = extractJson<T>(result.text);
    } catch {
      return NextResponse.json(
        {
          error:
            "La IA no devolvió los datos en el formato esperado. Reintenta o reformula la consulta.",
          raw: result.text.slice(0, 600),
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      data,
      meta: {
        sources: result.sources,
        searchRequests: result.searchRequests,
        usage: result.usage,
      },
    });
  } catch (e: unknown) {
    const { message, status } = mapAnthropicError(e);
    return NextResponse.json({ error: message }, { status });
  }
}
