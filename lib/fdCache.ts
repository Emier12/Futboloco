import { promises as fs } from "fs";
import path from "path";
import type { FDLeagueData, FDLeagueCacheEntry } from "./types";

const CACHE_DIR = path.join(process.cwd(), "data", "opendata-cache");

function cacheFile(code: string, startYear: number): string {
  return path.join(CACHE_DIR, `${code}-${startYear}.json`);
}

export async function readFdCache(
  code: string,
  startYear: number
): Promise<FDLeagueCacheEntry | null> {
  try {
    const raw = await fs.readFile(cacheFile(code, startYear), "utf-8");
    const parsed = JSON.parse(raw) as FDLeagueCacheEntry;
    if (parsed && parsed.data && typeof parsed.updatedAt === "number") return parsed;
    return null;
  } catch {
    return null;
  }
}

export async function writeFdCache(
  code: string,
  startYear: number,
  data: FDLeagueData
): Promise<{ entry: FDLeagueCacheEntry; persisted: boolean }> {
  const entry: FDLeagueCacheEntry = { data, updatedAt: Date.now() };
  try {
    await fs.mkdir(CACHE_DIR, { recursive: true });
    await fs.writeFile(cacheFile(code, startYear), JSON.stringify(entry, null, 2), "utf-8");
    return { entry, persisted: true };
  } catch {
    return { entry, persisted: false };
  }
}
