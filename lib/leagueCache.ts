import { promises as fs } from "fs";
import path from "path";
import type { LeagueData, LeagueDataCacheEntry } from "./types";

const CACHE_DIR = path.join(process.cwd(), "data", "league-cache");

function cacheFile(leagueId: number, season: number): string {
  return path.join(CACHE_DIR, `${leagueId}-${season}.json`);
}

/** Lee la entrada cacheada para una liga+temporada, o null si no existe. */
export async function readLeagueCache(
  leagueId: number,
  season: number
): Promise<LeagueDataCacheEntry | null> {
  try {
    const raw = await fs.readFile(cacheFile(leagueId, season), "utf-8");
    const parsed = JSON.parse(raw) as LeagueDataCacheEntry;
    if (parsed && parsed.data && typeof parsed.updatedAt === "number") {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

/** Guarda los datos de liga en disco con timestamp. Degrada si el FS es de solo lectura. */
export async function writeLeagueCache(
  leagueId: number,
  season: number,
  data: LeagueData
): Promise<{ entry: LeagueDataCacheEntry; persisted: boolean }> {
  const entry: LeagueDataCacheEntry = { data, updatedAt: Date.now() };
  try {
    await fs.mkdir(CACHE_DIR, { recursive: true });
    await fs.writeFile(
      cacheFile(leagueId, season),
      JSON.stringify(entry, null, 2),
      "utf-8"
    );
    return { entry, persisted: true };
  } catch {
    return { entry, persisted: false };
  }
}
