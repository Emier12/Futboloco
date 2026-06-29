/**
 * Rate limiting básico en memoria (ventana fija por clave/IP).
 * Suficiente para uso local o un único proceso. En entornos serverless con
 * múltiples instancias el límite es por instancia.
 */
type Bucket = { count: number; reset: number };

const buckets = new Map<string, Bucket>();

const MAX = Number(process.env.RATE_LIMIT_MAX || 8);
const WINDOW = Number(process.env.RATE_LIMIT_WINDOW_MS || 60000);

export function checkRateLimit(key: string): {
  ok: boolean;
  remaining: number;
  retryAfter: number;
} {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || now > bucket.reset) {
    buckets.set(key, { count: 1, reset: now + WINDOW });
    return { ok: true, remaining: MAX - 1, retryAfter: 0 };
  }

  if (bucket.count >= MAX) {
    return {
      ok: false,
      remaining: 0,
      retryAfter: Math.ceil((bucket.reset - now) / 1000),
    };
  }

  bucket.count++;
  return { ok: true, remaining: MAX - bucket.count, retryAfter: 0 };
}

export function getClientIp(req: Request): string {
  const h = req.headers;
  return (
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip") ||
    "local"
  );
}
