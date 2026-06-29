import { promises as fs } from "fs";
import path from "path";
import type { TrendsTable, TrendsCacheEntry } from "./types";

const CACHE_DIR = path.join(process.cwd(), "data", "trends-cache");

/** Convierte liga+mercado en un nombre de archivo seguro y estable. */
function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // quita acentos
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

function cacheFile(league: string, market: string): string {
  return path.join(CACHE_DIR, `${slugify(league)}__${slugify(market)}.json`);
}

/** Lee la entrada cacheada para una combinación liga+mercado, o null si no existe. */
export async function readCache(
  league: string,
  market: string
): Promise<TrendsCacheEntry | null> {
  try {
    const raw = await fs.readFile(cacheFile(league, market), "utf-8");
    const parsed = JSON.parse(raw) as TrendsCacheEntry;
    if (parsed && parsed.data && typeof parsed.updatedAt === "number") {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Guarda la tabla de tendencias en disco con timestamp.
 * Devuelve la entrada escrita; si el FS es de solo lectura (p. ej. serverless),
 * devuelve la entrada en memoria sin lanzar error y marca `persisted: false`.
 */
export async function writeCache(
  league: string,
  market: string,
  data: TrendsTable
): Promise<{ entry: TrendsCacheEntry; persisted: boolean }> {
  const entry: TrendsCacheEntry = { data, updatedAt: Date.now() };
  try {
    await fs.mkdir(CACHE_DIR, { recursive: true });
    await fs.writeFile(
      cacheFile(league, market),
      JSON.stringify(entry, null, 2),
      "utf-8"
    );
    return { entry, persisted: true };
  } catch {
    // Entorno de solo lectura: seguimos devolviendo los datos al cliente.
    return { entry, persisted: false };
  }
}
