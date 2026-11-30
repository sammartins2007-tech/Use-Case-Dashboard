import { useMemo, useState } from "react";
import { ArrowLeft, CalendarDays, Check, ChevronLeft, ChevronRight, Plug, Sparkles, UserRound, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ShowcaseLink, ShowcasePrototype, ShowcaseScreen, UiBlock } from "@/lib/showcase";
import { TONE, surfaceTone, toneOf } from "./showcase-theme";

type Go = (to?: string) => void;

const arr = <T,>(v: T[] | undefined | null): T[] => (Array.isArray(v) ? v : []);

/** A clickable prototype of the target app: a window with the app's rail, banner, tabs and blocks, plus a guided tour. */
export function AppPrototype({ p, logo, primary, screen, onScreen }: { p: ShowcasePrototype; logo?: string; primary: string; screen?: string; onScreen: (id: string) => void }) {
  const screens = arr(p.screens);
  const byId = useMemo(() => new Map(screens.map((s) => [s.id, s])), [screens]);
  const [history, setHistory] = useState<string[]>([]);
  const current = byId.get(screen ?? "") ?? byId.get(p.start) ?? screens[0];
  if (!current) return null;
  const go: Go = (to) => {
    if (!to || !byId.has(to) || to === current.id) return;
    setHistory((h) => [...h.slice(-30), current.id]);
    onScreen(to);
  };
  const back = () => {
    const prev = history[history.length - 1];
    if (!prev) return;
    setHistory((h) => h.slice(0, -1));
    onScreen(prev);
  };
  const idx = Math.max(0, screens.findIndex((s) => s.id === current.id));
  const tour = arr(p.tour).filter((t) => byId.has(t.screen));
  const tourIdx = tour.findIndex((t) => t.screen === current.id);
  const nav = arr(p.nav);
  const bar = surfaceTone(current.surface, primary);

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_330px]">
      <div className="min-w-0 overflow-hidden rounded-2xl border bg-white shadow-[0_24px_60px_-30px_rgba(0,0,0,0.45)]" style={{ borderColor: "var(--sc-line)" }}>
        <div className="flex items-center gap-3 px-4 py-2 text-xs text-white" style={{ background: bar }}>
          <span aria-hidden className="flex gap-1.5">
            <span className="size-2.5 rounded-full bg-white/45" />
            <span className="size-2.5 rounded-full bg-white/30" />
            <span className="size-2.5 rounded-full bg-white/20" />
          </span>
          <span className="font-semibold">{current.surface ?? p.appName}</span>
          <span className="min-w-0 truncate opacity-80">{current.title}</span>
          {history.length > 0 && (
            <button type="button" onClick={back} className="ml-auto inline-flex shrink-0 items-center gap-1 rounded px-2 py-0.5 hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-hidden">
              <ArrowLeft className="size-3.5" aria-hidden /> Back
            </button>
          )}
        </div>
        {current.nav && nav.length > 0 && (
          <nav aria-label={`${p.appName} sections`} className="flex gap-1 overflow-x-auto px-2 py-1.5 text-white md:hidden" style={{ background: "var(--sc-primary)" }}>
            {nav.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => go(n.to)}
                aria-current={current.nav === n.id ? "page" : undefined}
                className={cn("shrink-0 rounded-md px-2.5 py-1 text-xs", current.nav === n.id ? "bg-white/20 font-medium" : "text-white/80")}
              >
                {n.label}
              </button>
            ))}
          </nav>
        )}
        <div className={cn("grid min-h-[540px]", current.nav && nav.length > 0 && "md:grid-cols-[208px_minmax(0,1fr)]")}>
          {current.nav && nav.length > 0 && (
            <nav aria-label={`${p.appName} navigation`} className="hidden flex-col gap-0.5 p-3 text-white md:flex" style={{ background: "linear-gradient(180deg, var(--sc-primary), var(--sc-primary2))" }}>
              <div className="mb-4 flex flex-col gap-2 px-1 pt-1">
                {logo && (
                  <span className="flex h-10 items-center justify-center rounded-md bg-white px-2.5">
                    <img src={logo} alt="" className="max-h-7 w-full object-contain" />
                  </span>
                )}
                <span className="px-1 text-sm leading-tight font-semibold">{p.appName}</span>
              </div>
              {nav.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => go(n.to)}
                  aria-current={current.nav === n.id ? "page" : undefined}
                  className={cn(
                    "relative rounded-md px-3 py-2 text-left text-sm transition-colors focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-hidden",
                    current.nav === n.id ? "bg-white/15 font-medium" : "text-white/80 hover:bg-white/10 hover:text-white",
                  )}
                >
                  {current.nav === n.id && <span aria-hidden className="absolute inset-y-1.5 left-0 w-1 rounded-full" style={{ background: "var(--sc-accent)" }} />}
                  {n.label}
                </button>
              ))}
            </nav>
          )}
          <div key={current.id} className="min-w-0 animate-in fade-in duration-300" style={{ background: "color-mix(in srgb, var(--sc-surface) 70%, white)" }}>
            {current.banner && <Banner b={current.banner} />}
            {arr(current.tabs).length > 0 && <ScreenTabs tabs={arr(current.tabs)} go={go} />}
            <div className="space-y-4 p-4 md:p-5">
              {arr(current.blocks).map((b, i) => (
                <UiBlockView key={i} b={b} go={go} />
              ))}
            </div>
          </div>
        </div>
      </div>

      <aside className="flex min-w-0 flex-col gap-4" aria-label="About this screen">
        <div className="rounded-2xl border bg-white p-5" style={{ borderColor: "var(--sc-line)" }}>
          <p className="text-[11px] font-semibold tracking-[0.14em] uppercase" style={{ color: "var(--sc-accent-ink)" }}>
            Screen {idx + 1} of {screens.length}
          </p>
          <h3 className="mt-1 text-lg leading-snug font-semibold" style={{ color: "var(--sc-primary)" }}>
            {current.title}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-foreground/85">{current.caption}</p>
          {current.powered && (
            <p className="mt-3 flex items-start gap-2 text-sm">
              <Plug className="mt-0.5 size-4 shrink-0" aria-hidden style={{ color: "var(--sc-accent-ink)" }} />
              <span>
                <span className="font-medium">Powered by </span>
                {current.powered}
              </span>
            </p>
          )}
          {current.persona && (
            <p className="mt-1.5 flex items-start gap-2 text-sm">
              <Users className="mt-0.5 size-4 shrink-0" aria-hidden style={{ color: "var(--sc-accent-ink)" }} />
              <span>
                <span className="font-medium">Used by </span>
                {current.persona}
              </span>
            </p>
          )}
        </div>
        {tour.length > 0 && (
          <div className="rounded-2xl p-5 text-white" style={{ background: "linear-gradient(150deg, var(--sc-primary), var(--sc-primary2))" }}>
            <p className="text-[11px] font-semibold tracking-[0.14em] uppercase" style={{ color: "var(--sc-accent-on-dark)" }}>
              Guided tour{tourIdx >= 0 ? ` · ${tourIdx + 1} of ${tour.length}` : ""}
            </p>
            <p className="mt-1 font-semibold">{tourIdx >= 0 ? tour[tourIdx].title : tour[0].title}</p>
            <p className="mt-1 text-sm leading-relaxed text-white/85">{tourIdx >= 0 ? tour[tourIdx].text : tour[0].text}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button type="button" size="sm" variant="secondary" disabled={tourIdx <= 0} onClick={() => tourIdx > 0 && go(tour[tourIdx - 1].screen)}>
                <ChevronLeft className="size-4" aria-hidden /> Previous
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={tourIdx === tour.length - 1}
                onClick={() => go(tourIdx < 0 ? tour[0].screen : tour[Math.min(tourIdx + 1, tour.length - 1)].screen)}
                className="hover:opacity-90"
                style={{ background: "var(--sc-accent)", color: "var(--sc-primary)" }}
              >
                {tourIdx < 0 ? "Start the tour" : "Next"} <ChevronRight className="size-4" aria-hidden />
              </Button>
            </div>
          </div>
        )}
        <div className="rounded-2xl border bg-white p-3" style={{ borderColor: "var(--sc-line)" }}>
          <p className="px-2 pb-1.5 text-xs font-medium text-muted-foreground">All screens</p>
          <ol className="space-y-0.5">
            {screens.map((s, i) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => go(s.id)}
                  aria-current={s.id === current.id ? "true" : undefined}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors focus-visible:ring-2 focus-visible:outline-hidden",
                    s.id === current.id ? "font-medium" : "hover:bg-black/[0.04]",
                  )}
                  style={s.id === current.id ? { background: "var(--sc-soft)", color: "var(--sc-primary)" } : undefined}
                >
                  <span className="w-5 shrink-0 text-xs text-muted-foreground tabular-nums">{i + 1}</span>
                  <span className="min-w-0 truncate">{s.title}</span>
                  {s.surface && <span className="ml-auto shrink-0 text-[11px] text-muted-foreground">{s.surface}</span>}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </aside>
    </div>
  );
}

function Banner({ b }: { b: NonNullable<ShowcaseScreen["banner"]> }) {
  return (
    <div
      className="relative overflow-hidden px-5 py-4 text-white"
      style={{ background: "linear-gradient(115deg, var(--sc-primary) 0%, var(--sc-primary2) 62%, color-mix(in srgb, var(--sc-accent) 55%, var(--sc-primary2)) 100%)" }}
    >
      <div aria-hidden className="pointer-events-none absolute -right-10 -bottom-16 size-48 rounded-full opacity-20 blur-2xl" style={{ background: "var(--sc-accent)" }} />
      {b.kicker && (
        <p className="text-[11px] font-semibold tracking-[0.14em] uppercase" style={{ color: "var(--sc-accent-on-dark)" }}>
          {b.kicker}
        </p>
      )}
      <h4 className="mt-0.5 text-xl font-semibold">{b.title}</h4>
      {arr(b.meta).length > 0 && (
        <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-white/85">
          {arr(b.meta).map((m, i) => (
            <span key={i} className="inline-flex items-center gap-1">
              {i === 0 && <CalendarDays className="size-3.5" aria-hidden />}
              {m}
            </span>
          ))}
        </p>
      )}
      {arr(b.badges).length > 0 && (
        <p className="mt-3 flex flex-wrap gap-1.5">
          {arr(b.badges).map((x, i) => (
            <span key={i} className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium ring-1 ring-white/25">
              {x}
            </span>
          ))}
        </p>
      )}
    </div>
  );
}

function ScreenTabs({ tabs, go }: { tabs: NonNullable<ShowcaseScreen["tabs"]>; go: Go }) {
  return (
    <div className="flex gap-1 overflow-x-auto border-b bg-white px-3" style={{ borderColor: "var(--sc-line)" }}>
      {tabs.map((t, i) => {
        const inner = (
          <>
            {t.label}
            {t.active && <span aria-hidden className="absolute inset-x-2 -bottom-px h-0.5 rounded-full" style={{ background: "var(--sc-accent)" }} />}
          </>
        );
        const cls = cn("relative shrink-0 px-3 py-2.5 text-sm", t.active ? "font-medium text-foreground" : "text-muted-foreground");
        return t.to && !t.active ? (
          <button key={i} type="button" onClick={() => go(t.to)} className={cn(cls, "hover:text-foreground focus-visible:ring-2 focus-visible:outline-hidden")}>
            {inner}
          </button>
        ) : (
          <span key={i} className={cls} aria-current={t.active ? "page" : undefined}>
            {inner}
          </span>
        );
      })}
    </div>
  );
}

function Pill({ status, tone }: { status?: string; tone?: Parameters<typeof toneOf>[1] }) {
  if (!status) return null;
  return <span className={cn("inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-medium", TONE[toneOf(status, tone)])}>{status}</span>;
}

function Actions({ actions, go }: { actions?: ShowcaseLink[]; go: Go }) {
  if (!arr(actions).length) return null;
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {arr(actions).map((a, i) => (
        <Button
          key={i}
          type="button"
          size="sm"
          variant={a.primary ? "default" : "outline"}
          onClick={() => go(a.to)}
          className={cn(a.primary ? "text-white hover:opacity-90" : "bg-white hover:bg-black/[0.03]")}
          style={a.primary ? { background: "var(--sc-primary)" } : { borderColor: "var(--sc-line)", color: "var(--sc-primary)" }}
        >
          {a.label}
        </Button>
      ))}
    </div>
  );
}

function Panel({ title, children, className }: { title?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-xl border bg-white", className)} style={{ borderColor: "var(--sc-line)" }}>
      {title && <h5 className="border-b px-4 py-2.5 text-sm font-semibold" style={{ borderColor: "var(--sc-line)", color: "var(--sc-primary)" }}>{title}</h5>}
      {children}
    </section>
  );
}

export function UiBlockView({ b, go }: { b: UiBlock; go: Go }) {
  switch (b.ui) {
    case "kpis":
      return (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {arr(b.items).map((k, i) => {
            const body = (
              <>
                <span className="block text-2xl font-semibold tabular-nums" style={{ color: "var(--sc-primary)" }}>
                  {k.value}
                </span>
                <span className="mt-0.5 block text-xs font-medium text-foreground/80">{k.label}</span>
                {k.note && <span className="mt-1 block text-[11px] text-muted-foreground">{k.note}</span>}
              </>
            );
            const cls = "rounded-xl border bg-white p-3 text-left";
            return k.to ? (
              <button key={i} type="button" onClick={() => go(k.to)} className={cn(cls, "transition-shadow hover:shadow-md focus-visible:ring-2 focus-visible:outline-hidden")} style={{ borderColor: "var(--sc-line)" }}>
                {body}
              </button>
            ) : (
              <div key={i} className={cls} style={{ borderColor: "var(--sc-line)" }}>
                {body}
              </div>
            );
          })}
        </div>
      );
    case "list":
      return (
        <Panel title={b.title}>
          <ul className="divide-y" style={{ borderColor: "var(--sc-line)" }}>
            {arr(b.items).map((it, i) => {
              const inner = (
                <>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{it.title}</span>
                    {it.meta && <span className="block truncate text-xs text-muted-foreground">{it.meta}</span>}
                  </span>
                  <Pill status={it.status} tone={it.tone} />
                  {it.to && <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />}
                </>
              );
              return (
                <li key={i}>
                  {it.to ? (
                    <button type="button" onClick={() => go(it.to)} className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-black/[0.03] focus-visible:ring-2 focus-visible:outline-hidden focus-visible:ring-inset">
                      {inner}
                    </button>
                  ) : (
                    <div className="flex items-center gap-3 px-4 py-2.5">{inner}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </Panel>
      );
    case "table": {
      const rows = arr(b.rows);
      const cols = arr(b.columns);
      const withStatus = rows.some((r) => r.status);
      return (
        <Panel title={b.title}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-muted-foreground">
                  {cols.map((c, i) => (
                    <th key={i} scope="col" className="px-4 py-2 font-medium">
                      {c}
                    </th>
                  ))}
                  {withStatus && (
                    <th scope="col" className="px-4 py-2 font-medium">
                      Status
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i} className="border-t" style={{ borderColor: "var(--sc-line)" }}>
                    {arr(r.cells).map((c, j) => (
                      <td key={j} className={cn("px-4 py-2 align-top", j === 0 && "font-medium")}>
                        {j === 0 && r.to ? (
                          <button type="button" onClick={() => go(r.to)} className="text-left underline decoration-dotted underline-offset-4 hover:decoration-solid focus-visible:ring-2 focus-visible:outline-hidden">
                            {c}
                          </button>
                        ) : (
                          c
                        )}
                      </td>
                    ))}
                    {withStatus && (
                      <td className="px-4 py-2 align-top">
                        <Pill status={r.status} tone={r.tone} />
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      );
    }
    case "form":
      return (
        <Panel title={b.title}>
          <div className="p-4">
            <dl className="grid gap-3 sm:grid-cols-2">
              {arr(b.fields).map((f, i) => (
                <div key={i} className={cn(f.kind === "rich" && "sm:col-span-2")}>
                  <dt className="mb-1 text-xs font-medium text-foreground/80">
                    {f.label}
                    {f.required && (
                      <span className="text-[color:var(--sc-signal)]" aria-label="required">
                        {" "}*
                      </span>
                    )}
                  </dt>
                  <dd className={cn("flex items-start gap-2 rounded-md border bg-white px-3 py-2 text-sm", f.kind === "rich" && "min-h-[72px] leading-relaxed")} style={{ borderColor: "var(--sc-line)" }}>
                    {f.kind === "date" && <CalendarDays className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />}
                    {f.kind === "people" && <UserRound className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />}
                    {f.kind === "toggle" && <span aria-hidden className="mt-0.5 inline-block h-4 w-7 shrink-0 rounded-full p-0.5" style={{ background: "var(--sc-primary)" }}><span className="block size-3 translate-x-3 rounded-full bg-white" /></span>}
                    <span className="min-w-0">{f.value}</span>
                  </dd>
                  {f.hint && <dd className="mt-1 text-[11px] text-muted-foreground">{f.hint}</dd>}
                </div>
              ))}
            </dl>
            <Actions actions={b.actions} go={go} />
          </div>
        </Panel>
      );
    case "steps":
      return (
        <Panel title={b.title}>
          <ol className="flex flex-wrap items-stretch gap-2 p-4">
            {arr(b.items).map((s, i) => (
              <li
                key={i}
                aria-current={s.state === "current" ? "step" : undefined}
                className={cn("flex min-w-[130px] flex-1 items-start gap-2 rounded-lg border px-3 py-2", s.state === "todo" && "opacity-75")}
                style={{ borderColor: s.state === "current" ? "var(--sc-accent)" : "var(--sc-line)", background: s.state === "current" ? "var(--sc-soft)" : "white" }}
              >
                <span
                  aria-hidden
                  className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-[10px] font-semibold text-white"
                  style={{ background: s.state === "done" ? "#047857" : s.state === "current" ? "var(--sc-primary)" : "#94A3B8" }}
                >
                  {s.state === "done" ? <Check className="size-3" /> : i + 1}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium">{s.label}</span>
                  <span className="sr-only">{s.state === "done" ? " (done)" : s.state === "current" ? " (current)" : " (to do)"}</span>
                  {s.note && <span className="block text-[11px] text-muted-foreground">{s.note}</span>}
                </span>
              </li>
            ))}
          </ol>
        </Panel>
      );
    case "timeline":
      return (
        <Panel title={b.title}>
          <ol className="relative m-4 ml-6 space-y-3 border-l pl-5" style={{ borderColor: "var(--sc-line)" }}>
            {arr(b.items).map((t, i) => (
              <li key={i} className="relative">
                <span
                  aria-hidden
                  className="absolute top-1 -left-[27px] size-3 rounded-full ring-4 ring-white"
                  style={{ background: t.state === "done" ? "#047857" : t.state === "current" ? "var(--sc-accent)" : "#CBD5E1" }}
                />
                <p className="text-[11px] font-semibold tracking-wide uppercase" style={{ color: "var(--sc-accent-ink)" }}>
                  {t.when}
                </p>
                <p className="text-sm font-medium">{t.label}</p>
                {t.text && <p className="text-xs text-muted-foreground">{t.text}</p>}
              </li>
            ))}
          </ol>
        </Panel>
      );
    case "card": {
      const tone = b.tone ?? "neutral";
      return (
        <section
          className={cn("rounded-xl border p-4", tone !== "brand" && tone !== "neutral" && TONE[tone])}
          style={tone === "brand" ? { background: "var(--sc-soft)", borderColor: "var(--sc-accent)" } : tone === "neutral" ? { background: "white", borderColor: "var(--sc-line)" } : undefined}
        >
          <h5 className="text-sm font-semibold">{b.title}</h5>
          <p className="mt-1 text-sm leading-relaxed">{b.text}</p>
          <Actions actions={b.actions} go={go} />
        </section>
      );
    }
    case "copilot":
      return (
        <section className="rounded-xl border p-4" style={{ background: "linear-gradient(135deg, #F5F3FF 0%, #FFFFFF 70%)", borderColor: "#DDD6FE" }}>
          <div className="flex flex-wrap items-center gap-2">
            <Sparkles className="size-4 text-violet-700" aria-hidden />
            <span className="text-xs font-semibold text-violet-800">Copilot</span>
            <h5 className="text-sm font-semibold">{b.title}</h5>
            {b.badge && <span className="ml-auto rounded-full bg-violet-100 px-2 py-0.5 text-[11px] font-medium text-violet-900">{b.badge}</span>}
          </div>
          {b.text && <p className="mt-2 text-sm leading-relaxed">{b.text}</p>}
          {arr(b.sections).map((s, i) => (
            <div key={i} className="mt-3">
              <p className="text-xs font-semibold tracking-wide text-violet-900 uppercase">{s.heading}</p>
              <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm">
                {arr(s.lines).map((l, j) => (
                  <li key={j}>{l}</li>
                ))}
              </ul>
            </div>
          ))}
          <Actions actions={b.actions} go={go} />
        </section>
      );
    case "versions":
      return (
        <Panel title={b.title}>
          <ol className="divide-y">
            {arr(b.items).map((v, i) => (
              <li key={i} className="flex flex-wrap items-center gap-3 px-4 py-2.5" style={{ borderColor: "var(--sc-line)" }}>
                <span className="rounded-md px-2 py-0.5 font-mono text-xs font-semibold text-white" style={{ background: "var(--sc-primary)" }}>
                  {v.version}
                </span>
                <Pill status={v.state} />
                <span className="text-sm">{v.who}</span>
                <span className="text-xs text-muted-foreground">{v.when}</span>
                {v.note && <span className="w-full text-xs text-muted-foreground">{v.note}</span>}
              </li>
            ))}
          </ol>
        </Panel>
      );
    case "choice":
      return (
        <Panel title={b.title}>
          <ul className="grid gap-3 p-4 sm:grid-cols-3">
            {arr(b.options).map((o, i) => (
              <li
                key={i}
                className="rounded-lg border p-3"
                style={{ borderColor: o.selected ? "var(--sc-accent)" : "var(--sc-line)", background: o.selected ? "var(--sc-soft)" : "white", boxShadow: o.selected ? "0 0 0 1px var(--sc-accent)" : undefined }}
              >
                <p className="flex items-center gap-2 text-sm font-semibold">
                  <span aria-hidden className="grid size-4 place-items-center rounded-full border" style={{ borderColor: "var(--sc-primary)" }}>
                    {o.selected && <span className="size-2 rounded-full" style={{ background: "var(--sc-primary)" }} />}
                  </span>
                  {o.label}
                  {o.selected && <span className="sr-only"> (selected)</span>}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-foreground/80">{o.text}</p>
              </li>
            ))}
          </ul>
        </Panel>
      );
    case "columns": {
      const cols = arr(b.columns);
      return (
        <div className={cn("grid gap-4", cols.length === 2 && "lg:grid-cols-2", cols.length >= 3 && "lg:grid-cols-3")}>
          {cols.map((c, i) => (
            <div key={i} className="min-w-0 space-y-4">
              {arr(c).map((x, j) => (
                <UiBlockView key={j} b={x} go={go} />
              ))}
            </div>
          ))}
        </div>
      );
    }
    default:
      return null;
  }
}
