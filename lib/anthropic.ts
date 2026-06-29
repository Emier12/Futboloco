import Anthropic from "@anthropic-ai/sdk";

const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-6";
const DEFAULT_MAX_SEARCHES = Number(process.env.MAX_WEB_SEARCHES || 6);

export type Source = { url: string; title: string };

export type AnalysisResult = {
  text: string;
  sources: Source[];
  searchRequests: number;
  usage: { input: number; output: number };
};

/**
 * Traduce errores comunes de la API de Anthropic a mensajes claros en español
 * y asigna el código HTTP adecuado. Para usar en los catch de las rutas.
 */
export function mapAnthropicError(e: unknown): { message: string; status: number } {
  const raw =
    e instanceof Error ? e.message : typeof e === "string" ? e : "Error desconocido al contactar con la IA.";
  const low = raw.toLowerCase();

  if (low.includes("anthropic_api_key")) {
    return {
      message:
        "Falta la API key. Copia .env.local.example a .env.local y añade tu ANTHROPIC_API_KEY de console.anthropic.com.",
      status: 500,
    };
  }
  if (low.includes("credit balance is too low") || low.includes("plans & billing")) {
    return {
      message:
        "Tu cuenta de Anthropic no tiene saldo suficiente. Añade créditos en console.anthropic.com → Plans & Billing y reintenta.",
      status: 402,
    };
  }
  if (
    low.includes("authentication") ||
    low.includes("invalid x-api-key") ||
    low.includes("\"type\":\"authentication_error\"") ||
    low.includes("401")
  ) {
    return {
      message:
        "API key inválida o revocada. Revisa el valor de ANTHROPIC_API_KEY en tu .env.local.",
      status: 401,
    };
  }
  if (low.includes("rate_limit") || low.includes("429")) {
    return {
      message:
        "Anthropic está limitando las peticiones (rate limit). Espera unos segundos y reintenta.",
      status: 429,
    };
  }
  if (low.includes("overloaded") || low.includes("529")) {
    return {
      message:
        "Los servidores de Anthropic están sobrecargados ahora mismo. Reintenta en un momento.",
      status: 503,
    };
  }
  return { message: raw, status: 502 };
}

let client: Anthropic | null = null;

function getClient(): Anthropic {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error(
      "Falta ANTHROPIC_API_KEY. Copia .env.local.example a .env.local y añade tu API key de console.anthropic.com."
    );
  }
  if (!client) client = new Anthropic({ apiKey });
  return client;
}

/**
 * Llama a Claude con la herramienta de búsqueda web activada y devuelve el
 * texto generado + las fuentes consultadas + el coste en búsquedas/tokens.
 */
export async function runAnalysis(opts: {
  system: string;
  user: string;
  maxTokens?: number;
  maxSearches?: number;
}): Promise<AnalysisResult> {
  const anthropic = getClient();

  const message = await anthropic.messages.create({
    model: MODEL,
    max_tokens: opts.maxTokens ?? 6000,
    system: opts.system,
    messages: [{ role: "user", content: opts.user }],
    tools: [
      {
        type: "web_search_20250305",
        name: "web_search",
        max_uses: opts.maxSearches ?? DEFAULT_MAX_SEARCHES,
      } as unknown as Anthropic.Messages.Tool,
    ],
  });

  let text = "";
  const sources: Source[] = [];
  const seen = new Set<string>();

  const pushSource = (url?: string, title?: string) => {
    if (url && !seen.has(url)) {
      seen.add(url);
      sources.push({ url, title: title || url });
    }
  };

  for (const block of message.content as unknown as Array<Record<string, unknown>>) {
    if (block.type === "text" && typeof block.text === "string") {
      text += block.text;
      const citations = block.citations as Array<Record<string, string>> | undefined;
      if (Array.isArray(citations)) {
        for (const c of citations) pushSource(c.url, c.title);
      }
    } else if (block.type === "web_search_tool_result") {
      const results = block.content as Array<Record<string, string>> | undefined;
      if (Array.isArray(results)) {
        for (const r of results) pushSource(r.url, r.title);
      }
    }
  }

  const usageAny = message.usage as unknown as {
    input_tokens: number;
    output_tokens: number;
    server_tool_use?: { web_search_requests?: number };
  };

  return {
    text,
    sources,
    searchRequests: usageAny.server_tool_use?.web_search_requests ?? 0,
    usage: { input: usageAny.input_tokens, output: usageAny.output_tokens },
  };
}
