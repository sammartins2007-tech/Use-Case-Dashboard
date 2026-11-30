import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollRow } from "@/components/scroll-row";
import { routeOf } from "@/lib/routes";
import { useHeroImage, type Solution } from "@/lib/solutions";
import type { Showcase, ShowcaseChapter, ShowcasePrototype, StandardChapter } from "@/lib/showcase";
import { cn } from "@/lib/utils";
import { ShowcaseBlockView, type ShowcaseCtx } from "./showcase-blocks";
import { brandVars, fullBrand, inkOn } from "./showcase-theme";

const STD_KICKER: Record<StandardChapter, string> = {
  story: "The story",
  build: "The solution",
  golive: "Get it live",
  plan: "Configure · build · deploy",
  value: "Value, cost and risk",
};

interface Chapter {
  id: string;
  kicker: string;
  title: string;
  intro?: string;
  sc?: ShowcaseChapter;
  std?: StandardChapter;
}

/** A use case design told in its own chapters, in the customer's brand, with the target app as a clickable prototype. */
export function ShowcaseView({
  s,
  sc,
  id,
  account,
  owner,
  classification,
  bar,
  logo,
  fallback,
  renderStandard,
  standardTitle,
}: {
  s: Solution;
  sc: Showcase;
  id: string;
  account?: string;
  owner?: string;
  classification?: string;
  bar?: React.ReactNode;
  logo?: string;
  fallback?: { primary?: string; dark?: string };
  renderStandard: (c: StandardChapter) => React.ReactNode;
  standardTitle: (c: StandardChapter) => string;
}) {
  const brand = fullBrand(sc.brand, fallback);
  const chapters: Chapter[] = useMemo(
    () => [
      ...sc.chapters.map((c) => ({ id: c.id, kicker: c.kicker, title: c.title, intro: c.intro, sc: c })),
      ...(sc.keepStandard ?? []).map((k) => ({ id: `std-${k}`, kicker: STD_KICKER[k] ?? "", title: standardTitle(k), std: k })),
    ],
    [sc, standardTitle],
  );
  const protoChapter = chapters.find((c) => c.sc?.blocks?.some((b) => b.type === "prototype"));
  const proto = protoChapter?.sc?.blocks.find((b): b is { type: "prototype"; prototype: ShowcasePrototype } => b.type === "prototype")?.prototype;
  const [active, setActive] = useState(chapters[0]?.id ?? "");
  const [screen, setScreen] = useState<string | undefined>(proto?.start);
  const hero = useHeroImage(id, s.theme);
  const contentRef = useRef<HTMLDivElement>(null);
  const idx = Math.max(0, chapters.findIndex((c) => c.id === active));
  const ch = chapters[idx];
  const route = routeOf(classification);
  const bp = s.blueprint;

  const go = (cid: string) => {
    setActive(cid);
    requestAnimationFrame(() => {
      const el = contentRef.current;
      if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };
  const ctx: ShowcaseCtx = {
    logo,
    primary: brand.primary,
    screen,
    setScreen,
    openScreen: (sid) => {
      setScreen(sid);
      if (protoChapter) go(protoChapter.id);
    },
    hasScreen: (sid) => Boolean(proto?.screens?.some((x) => x.id === sid)),
  };
  const style = {
    ...brandVars(brand),
    ["--sol" as string]: inkOn(brand.accent, "#FFFFFF"),
    ["--sol2" as string]: brand.primary2,
    background: "var(--sc-surface)",
  } as React.CSSProperties;
  const wave = s.wave === "W1" ? "Wave 1" : s.wave === "W2" ? "Wave 2" : s.wave;
  const chip = (label: string, value: string) => (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 ring-1 ring-white/20">
      <span className="text-white/70">{label}</span>
      <span className="font-medium">{value}</span>
    </span>
  );

  if (!ch) return null;
  return (
    <div className="min-h-[calc(100vh-4rem)] pb-10" style={style}>
      <header className="relative overflow-hidden text-white" style={{ background: "linear-gradient(120deg, var(--sc-primary) 0%, var(--sc-primary2) 100%)" }}>
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.08]" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "18px 18px" }} />
        <div aria-hidden className="pointer-events-none absolute -top-32 -right-24 size-[460px] rounded-full opacity-25 blur-3xl" style={{ background: "var(--sc-accent)" }} />
        <div className="relative mx-auto grid max-w-[1440px] gap-6 px-6 py-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-center">
          <div className="flex min-w-0 flex-col gap-3">
            <Link to={`/use-case/${id}`} className="inline-flex w-fit items-center gap-1 text-xs text-white/75 hover:text-white focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-hidden">
              <ArrowLeft className="size-3.5" aria-hidden /> {account ?? ""} · {wave} · {s.title}
            </Link>
            <div className="flex flex-wrap items-center gap-2">
              {logo && (
                <span className="grid h-9 place-items-center rounded-md bg-white px-2.5 shadow-sm">
                  <img src={logo} alt={account ? `${account} logo` : ""} className="max-h-7 w-auto" />
                </span>
              )}
              <span className="rounded-full px-3 py-1 text-[11px] font-semibold tracking-wide" style={{ background: "var(--sc-accent)", color: "var(--sc-primary)" }}>
                {route.short}
              </span>
            </div>
            <h1 className="text-4xl leading-[1.04] font-semibold tracking-tight md:text-5xl">{sc.appName ?? s.solutionName}</h1>
            <p className="max-w-2xl text-lg leading-snug text-white/85">{sc.tagline ?? s.headline}</p>
            <div className="flex flex-wrap gap-1.5 text-xs">
              {bp ? chip("Effort", `${bp.effort.value} ${bp.effort.unit}`) : chip("Effort", `${s.plan.totalEffortDays} person-days`)}
              {!bp && chip("Duration", `${s.plan.durationWeeks} weeks`)}
              {owner && chip("Owner", owner)}
            </div>
          </div>
          <div className="relative hidden h-[250px] overflow-hidden rounded-3xl ring-1 ring-white/15 lg:block">
            {hero && <img src={hero} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[8s] hover:scale-105" />}
            <div className="absolute inset-0" style={{ background: "linear-gradient(110deg, color-mix(in srgb, var(--sc-primary) 72%, transparent) 0%, transparent 62%)" }} />
            <p className="absolute bottom-4 left-5 max-w-[70%] text-sm leading-snug font-medium text-white/90">{s.solutionName}</p>
          </div>
        </div>
        <div aria-hidden className="h-1" style={{ background: "linear-gradient(90deg, var(--sc-accent), color-mix(in srgb, var(--sc-accent) 25%, transparent))" }} />
      </header>

      <div className="sticky top-16 z-20 border-b backdrop-blur" style={{ background: "color-mix(in srgb, var(--sc-surface) 92%, transparent)", borderColor: "var(--sc-line)" }}>
        <div className="mx-auto max-w-[1440px] px-6">
          <ScrollRow label="Chapters" activeKey={active}>
            {chapters.map((c, i) => (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={active === c.id}
                onClick={() => go(c.id)}
                className={cn("relative flex items-center gap-2 px-3.5 py-3 text-sm whitespace-nowrap transition-colors", active === c.id ? "font-semibold" : "text-foreground/70 hover:text-foreground")}
                style={active === c.id ? { color: "var(--sc-primary)" } : undefined}
              >
                <span
                  className="grid size-5 place-items-center rounded-full text-[11px] tabular-nums"
                  style={active === c.id ? { background: "var(--sc-primary)", color: "white" } : { background: "color-mix(in srgb, var(--sc-primary) 8%, white)" }}
                >
                  {i + 1}
                </span>
                {c.title}
                <span aria-hidden className={cn("absolute inset-x-3 -bottom-px h-[3px] rounded-full transition-opacity", active === c.id ? "opacity-100" : "opacity-0")} style={{ background: "var(--sc-accent)" }} />
              </button>
            ))}
          </ScrollRow>
        </div>
      </div>

      <div ref={contentRef} className="mx-auto max-w-[1440px] scroll-mt-32 px-6 pt-6">
        <div key={active} className="animate-in duration-500 fade-in slide-in-from-bottom-2">
          <div className="mb-6 max-w-4xl">
            <p className="text-[11px] font-semibold tracking-[0.16em] uppercase" style={{ color: "var(--sc-accent-ink)" }}>
              {ch.kicker}
            </p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight md:text-3xl" style={{ color: "var(--sc-primary)" }}>
              {ch.title}
            </h2>
            {ch.intro && <p className="mt-2 text-[15px] leading-relaxed text-foreground/80">{ch.intro}</p>}
          </div>
          {bar}
          {ch.sc ? (
            <div className="space-y-9">
              {ch.sc.blocks.map((b, i) => (
                <ShowcaseBlockView key={i} b={b} ctx={ctx} />
              ))}
            </div>
          ) : ch.std ? (
            renderStandard(ch.std)
          ) : null}
          <div className="mt-10 flex items-center justify-between border-t pt-4" style={{ borderColor: "var(--sc-line)" }}>
            {idx > 0 ? (
              <Button type="button" variant="ghost" onClick={() => go(chapters[idx - 1].id)}>
                <ChevronLeft className="size-4" aria-hidden /> {chapters[idx - 1].title}
              </Button>
            ) : (
              <span />
            )}
            {idx < chapters.length - 1 ? (
              <Button type="button" onClick={() => go(chapters[idx + 1].id)} className="text-white hover:opacity-90" style={{ background: "var(--sc-primary)" }}>
                Next: {chapters[idx + 1].title} <ChevronRight className="size-4" aria-hidden />
              </Button>
            ) : (
              <Link to={`/use-case/${id}`} className="text-sm text-foreground/70 hover:text-foreground">
                Back to the dossier
              </Link>
            )}
          </div>
          <p className="mt-4 text-[11px] text-foreground/70">
            Design proposal prepared by Microsoft on {account ? `${account}'s` : "the customer's"} own specifications and user journey. Prices are public list prices to confirm with licensing; effort is an estimate in person-days; screen content is illustrative.
          </p>
        </div>
      </div>
    </div>
  );
}
