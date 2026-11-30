/**
 * Showcase: an optional, use-case-specific design experience stored inside a design document (`showcase`).
 * A complex use case can tell its own story with its own chapters, a clickable prototype of the target app
 * and the customer's brand, instead of the standard chapter set. The app bundles no use-case content:
 * everything below comes from the design document in the content store.
 */

/** Customer brand for the showcase (hex colours). The logo comes from the radar's customer configuration. */
export interface ShowcaseBrand {
  /** Dark brand colour: header band, dark cards, primary buttons. */
  primary: string;
  /** Highlight colour: kickers, active states, key numbers. */
  accent: string;
  /** Second dark tone for depth (optional). */
  primary2?: string;
  /** Page canvas tint behind the chapters (optional, light). */
  surface?: string;
  /** Light card tint (optional). */
  soft?: string;
  /** Signal colour used sparingly (optional). */
  signal?: string;
}

/** A link inside the prototype: `to` is a screen id. */
export interface ShowcaseLink {
  label: string;
  to?: string;
  primary?: boolean;
}

export type UiTone = "neutral" | "brand" | "success" | "warning" | "info";

/** Building blocks of one prototype screen. */
export type UiBlock =
  | { ui: "kpis"; items: { label: string; value: string; note?: string; to?: string }[] }
  | { ui: "list"; title?: string; items: { title: string; meta?: string; status?: string; tone?: UiTone; to?: string }[] }
  | { ui: "table"; title?: string; columns: string[]; rows: { cells: string[]; status?: string; tone?: UiTone; to?: string }[] }
  | {
      ui: "form";
      title?: string;
      fields: { label: string; value: string; kind?: "text" | "select" | "date" | "people" | "rich" | "toggle"; required?: boolean; hint?: string }[];
      actions?: ShowcaseLink[];
    }
  | { ui: "steps"; title?: string; items: { label: string; state: "done" | "current" | "todo"; note?: string }[] }
  | { ui: "timeline"; title?: string; items: { when: string; label: string; text?: string; state?: "done" | "current" | "todo" }[] }
  | { ui: "card"; title: string; text: string; tone?: UiTone; actions?: ShowcaseLink[] }
  | { ui: "copilot"; title: string; text?: string; sections?: { heading: string; lines: string[] }[]; badge?: string; actions?: ShowcaseLink[] }
  | { ui: "versions"; title?: string; items: { version: string; state: string; who: string; when: string; note?: string }[] }
  | { ui: "choice"; title?: string; options: { label: string; text: string; selected?: boolean }[] }
  | { ui: "columns"; columns: UiBlock[][] };

/** One screen of the clickable prototype. */
export interface ShowcaseScreen {
  id: string;
  /** Nav item id highlighted while this screen shows. */
  nav?: string;
  /** Where the screen lives (app, Outlook, Teams, approvals...). Shown in the window bar. */
  surface?: string;
  title: string;
  banner?: { kicker?: string; title: string; meta?: string[]; badges?: string[] };
  tabs?: { label: string; to?: string; active?: boolean }[];
  blocks: UiBlock[];
  /** What this screen proves, in one or two sentences (shown beside the frame). */
  caption: string;
  /** The Microsoft capability that powers this screen. */
  powered?: string;
  /** Who uses the screen. */
  persona?: string;
}

export interface ShowcasePrototype {
  appName: string;
  nav: { id: string; label: string; to: string }[];
  start: string;
  screens: ShowcaseScreen[];
  /** Guided tour through the screens, in order. */
  tour?: { screen: string; title: string; text: string }[];
}

export type ShowcaseBlock =
  | { type: "hero"; kicker?: string; title: string; text: string; questions?: string[]; facts?: { value: string; label: string }[] }
  | { type: "prototype"; prototype: ShowcasePrototype }
  | {
      type: "flow";
      title?: string;
      stages: { id: string; label: string; actor: string; does: string; control?: string; powered?: string; screen?: string }[];
      loop?: string;
    }
  | { type: "modes"; title?: string; modes: { name: string; example: string; approval: string; gets: string[] }[]; guardrail?: string }
  | { type: "roles"; title?: string; roles: { name: string; does: string; success: string; sees?: string }[]; principle?: string }
  | { type: "compare"; title?: string; left: { title: string; items: string[] }; right: { title: string; items: string[] }; note?: string }
  | { type: "layers"; title?: string; layers: { name: string; role: string; products: string[]; core?: boolean }[]; footer?: string }
  | { type: "ladder"; title?: string; steps: { label: string; products: string; when: string; inRelease?: boolean }[]; rule?: string }
  | { type: "entities"; title?: string; entities: { name: string; purpose: string; fields: string[]; links?: string[] }[]; note?: string }
  | { type: "access"; title?: string; columns: { title: string; items: string[] }[]; note?: string }
  | {
      type: "licences";
      title?: string;
      currency?: string;
      population: { label: string; max: number; value: number; step?: number };
      tiers: { label: string; minSeats: number; price: number }[];
      addOns?: { label: string; seats: number; price: number }[];
      capacity?: { dbMbPerSeat: number; fileGbPerSeat: number };
      scenarios?: { label: string; seats: number; note: string }[];
      notes?: string[];
    }
  | { type: "timeline"; title?: string; phases: { label: string; when: string; text: string; days?: number }[]; total?: string }
  | { type: "cards"; title?: string; columns?: 2 | 3 | 4; cards: { kicker?: string; title: string; text: string; tone?: "light" | "brand" | "dark" }[] }
  | { type: "table"; title?: string; columns: string[]; rows: string[][] }
  | { type: "callout"; tone?: "brand" | "dark" | "warning"; title: string; text: string }
  | { type: "metrics"; title?: string; items: { value: string; label: string; note?: string }[] };

export interface ShowcaseChapter {
  id: string;
  kicker: string;
  title: string;
  intro?: string;
  blocks: ShowcaseBlock[];
}

/** Standard chapters that still follow the showcase chapters (for example the value, risks and cost view). */
export type StandardChapter = "story" | "build" | "golive" | "plan" | "value";

export interface Showcase {
  version: 1;
  brand?: ShowcaseBrand;
  /** Name of the target app or service, as the customer calls it. */
  appName?: string;
  /** One line under the title in the page header. */
  tagline?: string;
  chapters: ShowcaseChapter[];
  keepStandard?: StandardChapter[];
}

export function showcaseOf(s: unknown): Showcase | undefined {
  const sc = (s as { showcase?: Showcase } | null | undefined)?.showcase;
  return sc && Array.isArray(sc.chapters) && sc.chapters.length > 0 ? sc : undefined;
}

/** Price tier that applies to a seat count: the cheapest tier whose minimum the seats reach. */
export function tierFor(tiers: { label: string; minSeats: number; price: number }[], seats: number) {
  const ok = tiers.filter((t) => seats >= t.minSeats);
  return (ok.length ? ok : tiers).reduce((a, b) => (b.price < a.price ? b : a));
}
