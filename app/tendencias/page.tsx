"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { TrendingUp, RefreshCw, Clock, Inbox } from "lucide-react";
import type { TrendsTable, TrendsCacheEntry, Meta, FDLeagueData } from "@/lib/types";
import { FD_CATALOG } from "@/lib/footballData";
import { PageHeader } from "@/components/ui/PageHeader";
import { ThinkingLoader } from "@/components/ui/ThinkingLoader";
import { TableSkeleton } from "@/components/ui/Skeletons";
import { ErrorState, EmptyState } from "@/components/ui/States";
import { Sources } from "@/components/ui/Sources";
import { BettingDisclaimer } from "@/components/ui/BettingDisclaimer";
import { TrendsView } from "@/components/trends/TrendsView";
import { RealTrendsView, type RealMarketKey } from "@/components/trends/RealTrendsView";
import { useCompetitionTheme } from "@/lib/useCompetitionTheme";
import { CompetitionMotif } from "@/components/ui/CompetitionMotif";
import { useMatch } from "@/lib/matchContext";
import { ActiveMatchHint } from "@/components/match/ActiveMatchHint";

type Source = "ia" | "real";

const SOURCES: { key: Source; label: string }[] = [
  { key: "ia", label: "IA (web)" },
  { key: "real", label: "Datos reales (football-data)" },
];

const LEAGUES = [
  "LaLiga (España)",
  "Premier League (Inglaterra)",
  "Serie A (Italia)",
  "Bundesliga (Alemania)",
  "Ligue 1 (Francia)",
  "Champions League",
  "Europa League",
  "Mundial 2026",
];

const MARKETS = [
  "Más de 0.5 goles",
  "Más de 1.5 goles",
  "Más de 2.5 goles",
  "Más de 3.5 goles",
  "Ambos equipos marcan (BTTS)",
  "Portería a cero",
  "Más de 8.5 córners",
];

const REAL_MARKETS: { key: RealMarketKey; label: string }[] = [
  { key: "over15Pct", label: "Más de 1.5 goles" },
  { key: "over25Pct", label: "Más de 2.5 goles" },
  { key: "bttsPct", label: "Ambos marcan (BTTS)" },
  { key: "cleanSheetPct", label: "Portería a cero" },
];

const REAL_SEASONS = [2026, 2025, 2024, 2023, 2022, 2021];

const LOADING_MSGS_IA = [
  "Buscando resultados recientes de la liga…",
  "Calculando rachas por equipo…",
  "Revisando el calendario de próximos partidos…",
  "Detectando cruces entre equipos en racha…",
  "Construyendo la tabla de tendencias…",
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

export default function TendenciasPage() {
  const [source, setSource] = useState<Source>("real");

  // Estado fuente IA
  const [iaLeague, setIaLeague] = useState(LEAGUES[0]);
  const [iaMarket, setIaMarket] = useState(MARKETS[2]);
  const [iaData, setIaData] = useState<TrendsTable | null>(null);
  const [meta, setMeta] = useState<Meta | null>(null);

  // Estado fuente datos reales
  const [realLeague, setRealLeague] = useState("SP1");
  const [realSeason, setRealSeason] = useState(2025);
  const [realMarket, setRealMarket] = useState<RealMarketKey>("over25Pct");
  const [realData, setRealData] = useState<FDLeagueData | null>(null);

  // Comunes
  const [updatedAt, setUpdatedAt] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingCache, setLoadingCache] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notPersisted, setNotPersisted] = useState(false);

  const hasData = source === "ia" ? !!iaData : !!realData;

  // Si hay partido activo, preselecciona la liga según su competición (una vez).
  const { match } = useMatch();
  const presetRan = useRef(false);
  useEffect(() => {
    if (presetRan.current || !match?.competition) return;
    presetRan.current = true;
    const comp = match.competition.toLowerCase();
    const ia = LEAGUES.find(
      (l) => l.toLowerCase().includes(comp) || comp.includes(l.toLowerCase().split(" (")[0])
    );
    if (ia) setIaLeague(ia);
    const fd = FD_CATALOG.find(
      (l) => comp.includes(l.name.toLowerCase()) || l.name.toLowerCase().includes(comp)
    );
    if (fd) setRealLeague(fd.code);
  }, [match]);

  // Tema visual según la liga seleccionada.
  const leagueName =
    source === "ia"
      ? iaLeague
      : FD_CATALOG.find((l) => l.code === realLeague)?.name ?? "";
  const theme = useCompetitionTheme(leagueName);
  const themed = theme.id !== "default";

  const loadCache = useCallback(async () => {
    setLoadingCache(true);
    setError(null);
    setIaData(null);
    setRealData(null);
    setMeta(null);
    setUpdatedAt(null);
    setNotPersisted(false);
    try {
      if (source === "ia") {
        const params = new URLSearchParams({ league: iaLeague, market: iaMarket });
        const res = await fetch(`/api/trends?${params.toString()}`);
        const json = (await res.json()) as { cached: TrendsCacheEntry | null };
        if (json.cached) {
          setIaData(json.cached.data);
          setUpdatedAt(json.cached.updatedAt);
        }
      } else {
        const params = new URLSearchParams({
          league: realLeague,
          season: String(realSeason),
        });
        const res = await fetch(`/api/open-data?${params.toString()}`);
        const json = await res.json();
        if (json.cached) {
          setRealData(json.cached.data as FDLeagueData);
          setUpdatedAt(json.cached.updatedAt as number);
        }
      }
    } catch {
      /* sin caché */
    } finally {
      setLoadingCache(false);
    }
  }, [source, iaLeague, iaMarket, realLeague, realSeason]);

  useEffect(() => {
    loadCache();
  }, [loadCache]);

  async function refresh() {
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      if (source === "ia") {
        const res = await fetch("/api/trends", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ league: iaLeague, market: iaMarket }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "No se pudieron actualizar los datos.");
        setIaData(json.data as TrendsTable);
        setMeta(json.meta as Meta);
        setUpdatedAt(json.updatedAt as number);
        setNotPersisted(json.persisted === false);
      } else {
        const res = await fetch("/api/open-data", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ league: realLeague, season: realSeason }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "No se pudieron actualizar los datos.");
        setRealData(json.data as FDLeagueData);
        setUpdatedAt(json.updatedAt as number);
        setNotPersisted(json.persisted === false);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al actualizar.");
    } finally {
      setLoading(false);
    }
  }

  const realMarketLabel =
    REAL_MARKETS.find((m) => m.key === realMarket)?.label ?? "Mercado";

  return (
    <div>
      {themed ? (
        <div className="pointer-events-none fixed inset-0 -z-10">
          <CompetitionMotif type={theme.pattern} opacity={0.04} />
        </div>
      ) : null}

      <PageHeader icon={TrendingUp} title="Tendencias por Liga">
        Filtra equipos de una liga por mercado (over de goles, BTTS, portería a cero…).
        Elige la fuente: <strong>IA</strong> (busca en la web y detecta cruces de próximos
        partidos) o <strong>Datos reales</strong> (porcentajes deterministas calculados de
        resultados, gratis y sin alucinaciones). Solo se actualiza al pulsar el botón.
      </PageHeader>

      <ActiveMatchHint note="Tendencias de la competición del partido activo:" />

      <div className="panel space-y-4 p-5">
        {/* Selector de fuente */}
        <div className="flex gap-1 rounded-xl border border-line bg-surface-2 p-1">
          {SOURCES.map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => setSource(s.key)}
              className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-medium transition sm:text-sm ${
                source === s.key ? "bg-accent/15 text-accent" : "text-muted hover:text-ink"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        {source === "ia" ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs uppercase tracking-wide text-muted">
                Liga / competición
              </label>
              <select
                className="input-field"
                value={iaLeague}
                onChange={(e) => setIaLeague(e.target.value)}
              >
                {LEAGUES.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs uppercase tracking-wide text-muted">
                Mercado
              </label>
              <select
                className="input-field"
                value={iaMarket}
                onChange={(e) => setIaMarket(e.target.value)}
              >
                {MARKETS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs uppercase tracking-wide text-muted">
                Liga
              </label>
              <select
                className="input-field"
                value={realLeague}
                onChange={(e) => setRealLeague(e.target.value)}
              >
                {FD_CATALOG.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.name} ({l.country})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs uppercase tracking-wide text-muted">
                Temporada
              </label>
              <select
                className="input-field"
                value={realSeason}
                onChange={(e) => setRealSeason(Number(e.target.value))}
              >
                {REAL_SEASONS.map((s) => (
                  <option key={s} value={s}>
                    {s}/{(s + 1).toString().slice(2)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs uppercase tracking-wide text-muted">
                Mercado <span className="text-faint">(reordena al instante)</span>
              </label>
              <select
                className="input-field"
                value={realMarket}
                onChange={(e) => setRealMarket(e.target.value as RealMarketKey)}
              >
                {REAL_MARKETS.map((m) => (
                  <option key={m.key} value={m.key}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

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

        {source === "ia" ? (
          <p className="text-xs text-faint">
            La fuente IA usa búsqueda web (consume saldo de Anthropic) y detecta cruces de
            próximos partidos para el análisis de doble confirmación.
          </p>
        ) : (
          <p className="text-xs text-faint">
            Datos reales de football-data.co.uk: sin coste de IA, deterministas. Cambiar de
            mercado reordena al instante sin volver a descargar.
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
        {loading ? (
          source === "ia" ? (
            <ThinkingLoader messages={LOADING_MSGS_IA} />
          ) : (
            <TableSkeleton />
          )
        ) : null}
        {!loading && error ? <ErrorState message={error} /> : null}

        {!loading && !error && source === "ia" && iaData ? (
          <>
            <TrendsView data={iaData} />
            <BettingDisclaimer />
            {meta ? <Sources meta={meta} /> : null}
          </>
        ) : null}

        {!loading && !error && source === "real" && realData ? (
          <>
            <RealTrendsView
              data={realData}
              marketKey={realMarket}
              marketLabel={realMarketLabel}
            />
            <BettingDisclaimer />
          </>
        ) : null}

        {!loading && !error && !hasData && !loadingCache ? (
          <EmptyState
            icon={<Inbox className="h-8 w-8" />}
            title="Aún no hay datos para esta combinación"
          >
            Pulsa <strong className="text-accent">Actualizar datos</strong> para{" "}
            {source === "ia"
              ? "que la IA busque las rachas (tiene coste de API)."
              : "descargar los resultados reales y calcular los porcentajes (gratis)."}
          </EmptyState>
        ) : null}
      </div>
    </div>
  );
}
