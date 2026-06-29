"use client";

import { useCallback, useEffect, useState } from "react";
import { Database, RefreshCw, Clock, Inbox } from "lucide-react";
import type { LeagueData, FDLeagueData } from "@/lib/types";
import { LEAGUE_CATALOG } from "@/lib/apiFootball";
import { FD_CATALOG } from "@/lib/footballData";
import { PageHeader } from "@/components/ui/PageHeader";
import { TableSkeleton } from "@/components/ui/Skeletons";
import { ErrorState, EmptyState } from "@/components/ui/States";
import { LeagueDataView } from "@/components/leaguedata/LeagueDataView";
import { OpenDataView } from "@/components/leaguedata/OpenDataView";
import { useCompetitionTheme } from "@/lib/useCompetitionTheme";
import { CompetitionMotif } from "@/components/ui/CompetitionMotif";

type Source = "api-football" | "open-data";

// Cada fuente ofrece solo las temporadas que soporta de verdad.
// API-Football (plan gratuito) se limita a 2022–2024; football-data cubre la actual y la próxima.
const API_SEASONS = [2024, 2023, 2022];
const OPEN_SEASONS = [2026, 2025, 2024, 2023, 2022, 2021];
const seasonsFor = (s: Source) => (s === "api-football" ? API_SEASONS : OPEN_SEASONS);

const SOURCES: { key: Source; label: string }[] = [
  { key: "api-football", label: "API-Football (en vivo)" },
  { key: "open-data", label: "Datos abiertos (football-data)" },
];

function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const min = Math.floor(diff / 60000);
  if (min < 1) return "hace unos segundos";
  if (min < 60) return `hace ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `hace ${h} h`;
  const d = Math.floor(h / 24);
  return `hace ${d} día${d === 1 ? "" : "s"}`;
}

export default function DatosPage() {
  const [source, setSource] = useState<Source>("open-data");
  // league guarda el id (API-Football) o el code (open-data) según la fuente
  const [league, setLeague] = useState<string>("SP1");
  const [season, setSeason] = useState(2025); // football-data por defecto (temporada actual)

  const [apiData, setApiData] = useState<LeagueData | null>(null);
  const [fdData, setFdData] = useState<FDLeagueData | null>(null);
  const [updatedAt, setUpdatedAt] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingCache, setLoadingCache] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notPersisted, setNotPersisted] = useState(false);

  const endpoint = source === "api-football" ? "/api/league-data" : "/api/open-data";
  const hasData = source === "api-football" ? !!apiData : !!fdData;

  // Tema visual según la liga seleccionada.
  const leagueName =
    source === "api-football"
      ? LEAGUE_CATALOG.find((l) => String(l.id) === league)?.name ?? ""
      : FD_CATALOG.find((l) => l.code === league)?.name ?? "";
  const theme = useCompetitionTheme(leagueName);
  const themed = theme.id !== "default";

  function onSourceChange(s: Source) {
    setSource(s);
    setLeague(s === "api-football" ? "140" : "SP1"); // LaLiga en ambas
    // Ajusta la temporada a una válida para la fuente elegida.
    setSeason((prev) => (seasonsFor(s).includes(prev) ? prev : seasonsFor(s)[0]));
  }

  const loadCache = useCallback(async () => {
    setLoadingCache(true);
    setError(null);
    setApiData(null);
    setFdData(null);
    setUpdatedAt(null);
    setNotPersisted(false);
    try {
      const params = new URLSearchParams({ league, season: String(season) });
      const res = await fetch(`${endpoint}?${params.toString()}`);
      const json = await res.json();
      if (json.cached) {
        if (source === "api-football") setApiData(json.cached.data as LeagueData);
        else setFdData(json.cached.data as FDLeagueData);
        setUpdatedAt(json.cached.updatedAt as number);
      }
    } catch {
      /* sin caché */
    } finally {
      setLoadingCache(false);
    }
  }, [endpoint, league, season, source]);

  useEffect(() => {
    loadCache();
  }, [loadCache]);

  async function refresh() {
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ league, season }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "No se pudieron actualizar los datos.");
      if (source === "api-football") setApiData(json.data as LeagueData);
      else setFdData(json.data as FDLeagueData);
      setUpdatedAt(json.updatedAt as number);
      setNotPersisted(json.persisted === false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al actualizar.");
    } finally {
      setLoading(false);
    }
  }

  const leagueOptions =
    source === "api-football"
      ? LEAGUE_CATALOG.map((l) => ({ value: String(l.id), label: `${l.name} (${l.country})` }))
      : FD_CATALOG.map((l) => ({ value: l.code, label: `${l.name} (${l.country})` }));

  return (
    <div>
      {themed ? (
        <div className="pointer-events-none fixed inset-0 -z-10">
          <CompetitionMotif type={theme.pattern} opacity={0.04} />
        </div>
      ) : null}

      <PageHeader icon={Database} title="Base de Datos">
        Clasificación, resultados y tendencias reales de cada liga. Elige la fuente, pulsa
        “Actualizar” (solo entonces se descargan datos) y usa la información para tus
        análisis. Se guarda en caché para no repetir descargas.
      </PageHeader>

      <div className="panel space-y-4 p-5">
        {/* Selector de fuente */}
        <div className="flex gap-1 rounded-xl border border-line bg-surface-2 p-1">
          {SOURCES.map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => onSourceChange(s.key)}
              className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-medium transition sm:text-sm ${
                source === s.key ? "bg-accent/15 text-accent" : "text-muted hover:text-ink"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wide text-muted">
              Liga / competición
            </label>
            <select
              className="input-field"
              value={league}
              onChange={(e) => setLeague(e.target.value)}
            >
              {leagueOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wide text-muted">
              Temporada <span className="text-faint">(año de inicio)</span>
            </label>
            <select
              className="input-field"
              value={season}
              onChange={(e) => setSeason(Number(e.target.value))}
            >
              {seasonsFor(source).map((s) => (
                <option key={s} value={s}>
                  {s}/{(s + 1).toString().slice(2)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs text-muted">
            <Clock className="h-3.5 w-3.5" />
            {updatedAt
              ? `Última actualización: ${timeAgo(updatedAt)}`
              : "Sin datos guardados para esta combinación."}
          </span>
          <button type="button" onClick={refresh} className="btn-primary" disabled={loading}>
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            {loading ? "Actualizando…" : "Actualizar datos"}
          </button>
        </div>

        {source === "api-football" ? (
          <p className="text-xs text-faint">
            API-Football necesita tu key (API_FOOTBALL_KEY en .env.local). El plan gratuito
            se limita a las temporadas 2022–2024 (archivo histórico). Para la temporada
            actual/próxima, usa “Datos abiertos”.
          </p>
        ) : (
          <p className="text-xs text-faint">
            Datos abiertos de football-data.co.uk: sin key, temporada actual e histórica.
            Cobertura: grandes ligas europeas.
          </p>
        )}

        {notPersisted ? (
          <p className="text-xs text-draw">
            No se pudo escribir la caché en disco (entorno de solo lectura): los datos se
            muestran pero no quedarán guardados entre recargas.
          </p>
        ) : null}
      </div>

      <div className="mt-6 space-y-5">
        {loading ? <TableSkeleton /> : null}
        {!loading && error ? <ErrorState message={error} /> : null}
        {!loading && !error && source === "api-football" && apiData ? (
          <LeagueDataView data={apiData} />
        ) : null}
        {!loading && !error && source === "open-data" && fdData ? (
          <OpenDataView data={fdData} />
        ) : null}
        {!loading && !error && !hasData && !loadingCache ? (
          <EmptyState
            icon={<Inbox className="h-8 w-8" />}
            title="Aún no hay datos para esta combinación"
          >
            Pulsa <strong className="text-accent">Actualizar datos</strong> para descargar
            la clasificación y las tendencias de esta liga.
          </EmptyState>
        ) : null}
      </div>
    </div>
  );
}
