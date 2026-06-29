// Temas visuales por competición. El acento se expresa como triplete RGB "R G B".

export type MotifType = "stars" | "stripes" | "dots" | "hex" | "rings" | "globe";

export type CompetitionTheme = {
  id: string;
  label: string;
  match: RegExp;
  accent: string;
  accentSoft: string;
  accentDim: string;
  pattern: MotifType;
  tagline: string;
  image?: string; // ruta en /public para el fondo del banner
};

/** Tema ya resuelto (sin la regex de detección). */
export type ResolvedTheme = Omit<CompetitionTheme, "match">;

export const DEFAULT_THEME: ResolvedTheme = {
  id: "default",
  label: "General",
  accent: "0 212 255",
  accentSoft: "51 221 255",
  accentDim: "10 126 150",
  pattern: "dots",
  tagline: "",
};

// El orden importa: las más específicas primero.
export const COMPETITION_THEMES: CompetitionTheme[] = [
  {
    id: "ucl",
    label: "Champions League",
    match: /champions|\bucl\b|uefa champions/i,
    accent: "74 144 255",
    accentSoft: "130 180 255",
    accentDim: "28 64 140",
    pattern: "stars",
    tagline: "La noche europea de las estrellas.",
    image: "/images/champions.jpg",
  },
  {
    id: "uel",
    label: "Europa League",
    match: /europa league|\buel\b/i,
    accent: "255 140 30",
    accentSoft: "255 174 92",
    accentDim: "150 78 12",
    pattern: "stripes",
    tagline: "Las noches naranjas de Europa.",
    image: "/images/europa.jpg",
  },
  {
    id: "conference",
    label: "Conference League",
    match: /conference/i,
    accent: "60 210 120",
    accentSoft: "120 230 165",
    accentDim: "28 120 70",
    pattern: "dots",
    tagline: "El nuevo escenario continental.",
    image: "/images/conference.jpg",
  },
  {
    id: "laliga",
    label: "LaLiga",
    match: /laliga|la liga|españa|espana|spain/i,
    accent: "255 88 70",
    accentSoft: "255 132 118",
    accentDim: "150 46 36",
    pattern: "hex",
    tagline: "Técnica y duelo en el fútbol español.",
    image: "/images/laliga.jpg",
  },
  {
    id: "premier",
    label: "Premier League",
    match: /premier|inglaterra|england|epl/i,
    accent: "170 90 255",
    accentSoft: "201 150 255",
    accentDim: "92 40 150",
    pattern: "rings",
    tagline: "Ritmo e intensidad inglesa.",
    image: "/images/premier.jpg",
  },
  {
    id: "seriea",
    label: "Serie A",
    match: /serie a|calcio|italia|italy/i,
    accent: "90 120 255",
    accentSoft: "142 165 255",
    accentDim: "46 60 150",
    pattern: "stripes",
    tagline: "Il calcio: táctica pura.",
    image: "/images/seriea.jpg",
  },
  {
    id: "bundesliga",
    label: "Bundesliga",
    match: /bundesliga|alemania|germany/i,
    accent: "235 78 78",
    accentSoft: "255 128 128",
    accentDim: "140 38 38",
    pattern: "dots",
    tagline: "Goles, presión y gradas llenas.",
  },
  {
    id: "ligue1",
    label: "Ligue 1",
    match: /ligue ?1|francia|france/i,
    accent: "40 110 230",
    accentSoft: "112 162 245",
    accentDim: "24 64 150",
    pattern: "hex",
    tagline: "Talento y velocidad en Francia.",
    image: "/images/ligue1.jpg",
  },
  {
    id: "worldcup",
    label: "Mundial",
    match: /mundial|world cup|copa del mundo|\bfifa\b/i,
    accent: "255 190 60",
    accentSoft: "255 212 112",
    accentDim: "150 110 22",
    pattern: "globe",
    tagline: "El torneo que para al planeta.",
    image: "/images/mundial.jpg",
  },
];

export function themeForCompetition(name?: string | null): ResolvedTheme {
  if (!name) return DEFAULT_THEME;
  const found = COMPETITION_THEMES.find((t) => t.match.test(name));
  if (!found) return DEFAULT_THEME;
  const { match: _match, ...rest } = found;
  void _match;
  return rest;
}
