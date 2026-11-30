import type { CSSProperties } from "react";
import type { ShowcaseBrand, UiTone } from "@/lib/showcase";

function rgb(hex: string): [number, number, number] {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  const n = m ? parseInt(m[1], 16) : 0;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function lum(hex: string) {
  return rgb(hex)
    .map((v) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    })
    .reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0);
}

export function contrast(a: string, b: string) {
  const la = lum(a);
  const lb = lum(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

function shade(hex: string, f: number) {
  return `#${rgb(hex)
    .map((v) => Math.round(v * f).toString(16).padStart(2, "0"))
    .join("")}`;
}

/** The colour, deepened until text in it reads at 4.5:1 or better on the given background. */
export function inkOn(hex: string, bg: string, min = 4.7) {
  let h = hex;
  for (let i = 0; i < 40 && contrast(h, bg) < min; i++) h = shade(h, 0.93);
  return h;
}

const NEUTRAL: Required<ShowcaseBrand> = { primary: "#1F2A37", primary2: "#334155", accent: "#B7791F", surface: "#F8FAFC", soft: "#EEF2F7", signal: "#B91C1C" };

export function fullBrand(b?: ShowcaseBrand, fallback?: { primary?: string; dark?: string }): Required<ShowcaseBrand> {
  const base: ShowcaseBrand = b ?? (fallback?.dark ? { primary: fallback.dark, accent: fallback.primary ?? NEUTRAL.accent } : NEUTRAL);
  const primary = base.primary || NEUTRAL.primary;
  return {
    primary,
    primary2: base.primary2 ?? primary,
    accent: base.accent || NEUTRAL.accent,
    surface: base.surface ?? "#FAF9F7",
    soft: base.soft ?? "#F3EFE7",
    signal: base.signal ?? base.accent ?? NEUTRAL.signal,
  };
}

/** CSS variables the showcase components read. */
export function brandVars(b: Required<ShowcaseBrand>): CSSProperties {
  return {
    ["--sc-primary" as string]: b.primary,
    ["--sc-primary2" as string]: b.primary2,
    ["--sc-accent" as string]: b.accent,
    ["--sc-accent-ink" as string]: inkOn(b.accent, b.surface),
    ["--sc-accent-soft-ink" as string]: inkOn(b.accent, b.soft),
    ["--sc-accent-on-dark" as string]: contrast(b.accent, b.primary) >= 4.5 && contrast(b.accent, b.primary2) >= 4.5 ? b.accent : "#F6EBD2",
    ["--sc-surface" as string]: b.surface,
    ["--sc-soft" as string]: b.soft,
    ["--sc-signal" as string]: inkOn(b.signal, "#FFFFFF"),
    ["--sc-line" as string]: `color-mix(in srgb, ${b.primary} 14%, white)`,
  } as CSSProperties;
}

/** Status pill colours (text always 4.5:1 on its fill). */
export const TONE: Record<UiTone, string> = {
  neutral: "bg-slate-100 text-slate-800",
  brand: "bg-amber-100 text-amber-900",
  success: "bg-emerald-100 text-emerald-900",
  warning: "bg-orange-100 text-orange-900",
  info: "bg-sky-100 text-sky-900",
};

/** A tone guessed from a status word when the content gives none. */
export function toneOf(status?: string, tone?: UiTone): UiTone {
  if (tone) return tone;
  const s = (status ?? "").toLowerCase();
  if (/(closed|complete|approved|published|done|accepted|immutable|ready|on track)/.test(s)) return "success";
  if (/(overdue|reject|returned|blocked|at risk|escalat|late)/.test(s)) return "warning";
  if (/(pending|review|draft|open|scheduled|new|in progress|waiting)/.test(s)) return "info";
  return "neutral";
}

/** Window-bar colour of a prototype surface: Microsoft 365 surfaces keep their own tone, the app uses the brand. */
export function surfaceTone(surface: string | undefined, brandPrimary: string) {
  const s = (surface ?? "").toLowerCase();
  if (s.includes("teams")) return "#4B4FAE";
  if (s.includes("outlook")) return "#0F5CA8";
  return brandPrimary;
}
