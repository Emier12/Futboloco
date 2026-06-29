import { Goal, ChevronRight, Star } from "lucide-react";
import { Crest } from "@/components/ui/Crest";

export type MatchHeaderData = {
  competition?: string;
  stage?: string; // "Jornada 1"
  home: string;
  away: string;
  homeLogo?: string | null;
  awayLogo?: string | null;
  homeRank?: string | null; // "FIFA: 8" o posición de liga
  awayRank?: string | null;
  favorite?: "home" | "away" | null; // si no se indica, se deduce del ranking
  homeScore?: number | null; // null = aún no jugado
  awayScore?: number | null;
  date?: string | null;
  time?: string | null;
  status?: string; // "Programado" | "Finalizado" | "En juego"
};

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 3)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

function CrestTile({ logo, name }: { logo?: string | null; name: string }) {
  return (
    <div className="grid h-20 w-20 place-items-center rounded-2xl bg-white/95 p-2 shadow-panel sm:h-24 sm:w-24">
      {logo ? (
        <Crest url={logo} size={68} />
      ) : (
        <span className="font-display text-2xl font-bold text-[#0A1020]">
          {initials(name)}
        </span>
      )}
    </div>
  );
}

function parseRank(rank?: string | null): number | null {
  if (!rank) return null;
  const n = parseInt(String(rank).replace(/\D/g, ""), 10);
  return Number.isFinite(n) ? n : null;
}

function FavStar() {
  return (
    <Star className="h-4 w-4 shrink-0 fill-draw text-draw" aria-label="Favorito" />
  );
}

function statusTone(status?: string): string {
  const s = (status || "").toLowerCase();
  if (s.includes("juego") || s.includes("vivo") || s.includes("directo")) return "text-win";
  if (s.includes("program") || s.includes("próx") || s.includes("prox")) return "text-accent";
  return "text-muted"; // finalizado u otros
}

export function MatchHeader(props: MatchHeaderData) {
  const {
    competition,
    stage,
    home,
    away,
    homeLogo,
    awayLogo,
    homeRank,
    awayRank,
    homeScore,
    awayScore,
    date,
    time,
    status,
    favorite,
  } = props;

  // Favorito: el indicado, o el de mejor ranking (número más bajo).
  let favSide: "home" | "away" | null = favorite ?? null;
  if (!favSide) {
    const hr = parseRank(homeRank);
    const ar = parseRank(awayRank);
    if (hr !== null && ar !== null && hr !== ar) favSide = hr < ar ? "home" : "away";
  }

  const played =
    homeScore !== null &&
    homeScore !== undefined &&
    awayScore !== null &&
    awayScore !== undefined;
  const score = played ? `${homeScore} - ${awayScore}` : "0 - 0";

  return (
    <div className="panel relative overflow-hidden animate-fade-up">
      <div className="pointer-events-none absolute inset-0 bg-radial-glow" />

      {/* Breadcrumb de competición */}
      <div className="relative flex items-center gap-1.5 border-b border-line/70 px-4 py-2.5 text-xs">
        <Goal className="h-4 w-4 text-muted" />
        <span className="font-semibold uppercase tracking-wide text-muted">Fútbol</span>
        {competition ? (
          <>
            <ChevronRight className="h-3.5 w-3.5 text-faint" />
            <span className="font-semibold uppercase tracking-wide text-ink">
              {competition}
            </span>
          </>
        ) : null}
        {stage ? (
          <>
            <ChevronRight className="h-3.5 w-3.5 text-faint" />
            <span className="uppercase tracking-wide text-accent">{stage}</span>
          </>
        ) : null}
      </div>

      {/* Equipos + marcador */}
      <div className="relative grid grid-cols-3 items-center gap-2 px-4 py-6 sm:gap-4 sm:py-8">
        {/* Local */}
        <div className="flex flex-col items-center gap-2 text-center">
          <CrestTile logo={homeLogo} name={home} />
          <div className="flex items-center justify-center gap-1.5">
            {favSide === "home" ? <FavStar /> : null}
            <span className="font-display text-sm font-bold text-ink sm:text-base">{home}</span>
          </div>
          {homeRank ? <div className="text-[11px] text-faint">{homeRank}</div> : null}
        </div>

        {/* Marcador */}
        <div className="text-center">
          {date || time ? (
            <div className="stat-num text-xs text-muted">
              {date}
              {date && time ? " · " : ""}
              {time}
            </div>
          ) : null}
          <div
            className={`stat-num mt-1 text-4xl font-bold sm:text-5xl ${
              played ? "text-ink" : "text-faint"
            }`}
          >
            {score}
          </div>
          <div
            className={`mt-1 text-xs font-semibold uppercase tracking-wide ${statusTone(
              status
            )}`}
          >
            {status || (played ? "Finalizado" : "Programado")}
          </div>
        </div>

        {/* Visitante */}
        <div className="flex flex-col items-center gap-2 text-center">
          <CrestTile logo={awayLogo} name={away} />
          <div className="flex items-center justify-center gap-1.5">
            {favSide === "away" ? <FavStar /> : null}
            <span className="font-display text-sm font-bold text-ink sm:text-base">{away}</span>
          </div>
          {awayRank ? <div className="text-[11px] text-faint">{awayRank}</div> : null}
        </div>
      </div>
    </div>
  );
}
