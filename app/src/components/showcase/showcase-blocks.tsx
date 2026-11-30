import { useState } from "react";
import { ArrowRight, Check, CornerDownLeft, KeyRound, Plug, ShieldCheck, Sparkles, Users, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import { tierFor, type ShowcaseBlock } from "@/lib/showcase";
import { AppPrototype } from "./app-prototype";

export interface ShowcaseCtx {
  logo?: string;
  primary: string;
  screen?: string;
  setScreen: (id: string) => void;
  openScreen: (id: string) => void;
  hasScreen: (id: string) => boolean;
}

const arr = <T,>(v: T[] | undefined | null): T[] => (Array.isArray(v) ? v : []);

function BlockTitle({ children }: { children?: React.ReactNode }) {
  if (!children) return null;
  return (
    <h3 className="mb-3 text-lg font-semibold tracking-tight" style={{ color: "var(--sc-primary)" }}>
      {children}
    </h3>
  );
}

function Kicker({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <p className="text-[11px] font-semibold tracking-[0.16em] uppercase" style={{ color: dark ? "var(--sc-accent-on-dark)" : "var(--sc-accent-ink)" }}>
      {children}
    </p>
  );
}

function Fact({ icon: Icon, label, text }: { icon: LucideIcon; label: string; text: string }) {
  return (
    <p className="flex items-start gap-2 text-sm leading-relaxed">
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden style={{ color: "var(--sc-accent-ink)" }} />
      <span>
        <span className="font-semibold">{label}: </span>
        {text}
      </span>
    </p>
  );
}

const money = (n: number, cur = "$") => `${cur}${Math.round(n).toLocaleString("en-US")}`;
const num = (n: number, d = 0) => n.toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d });

export function ShowcaseBlockView({ b, ctx }: { b: ShowcaseBlock; ctx: ShowcaseCtx }) {
  switch (b.type) {
    case "hero":
      return (
        <section
          className="relative overflow-hidden rounded-3xl p-6 text-white md:p-9"
          style={{ background: "radial-gradient(120% 140% at 100% 0%, color-mix(in srgb, var(--sc-accent) 36%, transparent) 0%, transparent 55%), linear-gradient(135deg, var(--sc-primary), var(--sc-primary2))" }}
        >
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
            <div className="min-w-0">
              {b.kicker && <Kicker dark>{b.kicker}</Kicker>}
              <h3 className="mt-2 text-3xl leading-[1.06] font-semibold tracking-tight md:text-[2.6rem]">{b.title}</h3>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/85 md:text-lg">{b.text}</p>
              {arr(b.facts).length > 0 && (
                <dl className="mt-7 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
                  {arr(b.facts).map((f, i) => (
                    <div key={i} className="border-l-2 pl-3" style={{ borderColor: "var(--sc-accent)" }}>
                      <dt className="sr-only">{f.label}</dt>
                      <dd className="text-2xl font-semibold tabular-nums md:text-3xl" style={{ color: "var(--sc-accent-on-dark)" }}>
                        {f.value}
                      </dd>
                      <dd className="text-xs leading-snug text-white/80">{f.label}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
            {arr(b.questions).length > 0 && (
              <ol className="flex flex-col justify-center gap-2.5" aria-label="Questions every meeting can answer">
                {arr(b.questions).map((q, i) => (
                  <li key={i} className="flex items-center gap-3 rounded-2xl bg-white/[0.07] px-4 py-3 ring-1 ring-white/10">
                    <span className="grid size-8 shrink-0 place-items-center rounded-full text-sm font-semibold" style={{ background: "var(--sc-accent)", color: "var(--sc-primary)" }}>
                      {i + 1}
                    </span>
                    <span className="text-[15px] leading-snug">{q}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </section>
      );
    case "prototype":
      return <AppPrototype p={b.prototype} logo={ctx.logo} primary={ctx.primary} screen={ctx.screen} onScreen={ctx.setScreen} />;
    case "flow":
      return <FlowBlock b={b} ctx={ctx} />;
    case "modes":
      return (
        <section>
          <BlockTitle>{b.title}</BlockTitle>
          <div className="grid items-end gap-4 md:grid-cols-3">
            {arr(b.modes).map((m, i, all) => {
              const dark = i === all.length - 1 && all.length > 1;
              const mid = !dark && i > 0;
              return (
                <article
                  key={i}
                  className={cn("flex flex-col rounded-2xl border p-5", dark && "text-white")}
                  style={{
                    minHeight: `${15 + i * 3}rem`,
                    background: dark ? "linear-gradient(160deg, var(--sc-primary2), var(--sc-primary))" : mid ? "var(--sc-soft)" : "white",
                    borderColor: dark ? "transparent" : "var(--sc-line)",
                  }}
                >
                  <Kicker dark={dark}>{`Mode ${i + 1}`}</Kicker>
                  <h4 className="mt-1 text-xl font-semibold">{m.name}</h4>
                  <p className={cn("mt-1 text-sm", dark ? "text-white/80" : "text-foreground/75")}>{m.example}</p>
                  <ul className="mt-3 space-y-1.5 text-sm">
                    {arr(m.gets).map((g, j) => (
                      <li key={j} className="flex items-start gap-2">
                        <Check className="mt-0.5 size-4 shrink-0" aria-hidden style={{ color: dark ? "var(--sc-accent-on-dark)" : "var(--sc-accent-ink)" }} />
                        <span>{g}</span>
                      </li>
                    ))}
                  </ul>
                  <span
                    className="mt-auto inline-flex w-fit items-center rounded-full px-3 py-1 text-xs font-semibold"
                    style={dark ? { background: "var(--sc-accent)", color: "var(--sc-primary)" } : { background: "var(--sc-primary)", color: "white" }}
                  >
                    {m.approval}
                  </span>
                </article>
              );
            })}
          </div>
          {b.guardrail && <Callout tone="brand" title="Guardrail" text={b.guardrail} />}
        </section>
      );
    case "roles":
      return (
        <section>
          <BlockTitle>{b.title}</BlockTitle>
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {arr(b.roles).map((r, i) => (
              <li key={i} className="flex flex-col rounded-2xl border bg-white p-4" style={{ borderColor: "var(--sc-line)" }}>
                <div className="flex items-center gap-2">
                  <span className="grid size-7 place-items-center rounded-full text-xs font-semibold text-white" style={{ background: "var(--sc-primary)" }}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h4 className="text-[15px] leading-tight font-semibold">{r.name}</h4>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-foreground/85">{r.does}</p>
                {r.sees && <p className="mt-1.5 text-xs text-muted-foreground">{r.sees}</p>}
                <p className="mt-auto pt-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold" style={{ background: "var(--sc-soft)", color: "var(--sc-accent-soft-ink)" }}>
                    Success · {r.success}
                  </span>
                </p>
              </li>
            ))}
          </ul>
          {b.principle && <Callout tone="brand" title="Principle" text={b.principle} />}
        </section>
      );
    case "compare": {
      const left = arr(b.left?.items);
      const right = arr(b.right?.items);
      const n = Math.max(left.length, right.length);
      return (
        <section>
          <BlockTitle>{b.title}</BlockTitle>
          <div className="overflow-hidden rounded-2xl border bg-white" style={{ borderColor: "var(--sc-line)" }}>
            <div className="grid grid-cols-[minmax(0,1fr)_40px_minmax(0,1fr)] border-b px-4 py-3" style={{ borderColor: "var(--sc-line)" }}>
              <p className="text-sm font-semibold text-foreground/70">{b.left?.title}</p>
              <span />
              <p className="text-sm font-semibold" style={{ color: "var(--sc-primary)" }}>
                {b.right?.title}
              </p>
            </div>
            <ul>
              {Array.from({ length: n }).map((_, i) => (
                <li key={i} className="grid grid-cols-[minmax(0,1fr)_40px_minmax(0,1fr)] items-center gap-0 px-4 py-2">
                  <span className="rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-700">{left[i] ?? ""}</span>
                  <span aria-hidden className="grid place-items-center">
                    <ArrowRight className="size-5" style={{ color: "var(--sc-accent)" }} />
                  </span>
                  <span className="rounded-lg px-3 py-2 text-sm font-medium" style={{ background: "var(--sc-soft)", color: "var(--sc-primary)" }}>
                    {right[i] ?? ""}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          {b.note && <Callout tone="dark" title="Design choice" text={b.note} />}
        </section>
      );
    }
    case "layers":
      return (
        <section>
          <BlockTitle>{b.title}</BlockTitle>
          <ol className="space-y-2">
            {arr(b.layers).map((l, i) => (
              <li
                key={i}
                className={cn("grid gap-3 rounded-2xl border px-5 py-4 md:grid-cols-[220px_minmax(0,1fr)_minmax(0,1.2fr)] md:items-center", l.core && "text-white")}
                style={l.core ? { background: "linear-gradient(120deg, var(--sc-primary), var(--sc-primary2))", borderColor: "transparent" } : { background: i % 2 ? "var(--sc-soft)" : "white", borderColor: "var(--sc-line)" }}
              >
                <Kicker dark={l.core}>{l.name}</Kicker>
                <p className={cn("text-sm leading-relaxed", l.core ? "text-white/85" : "text-foreground/85")}>{l.role}</p>
                <p className="flex flex-wrap gap-1.5 md:justify-end">
                  {arr(l.products).map((p, j) => (
                    <span key={j} className={cn("rounded-full px-2.5 py-1 text-xs font-medium", l.core ? "bg-white/15 ring-1 ring-white/25" : "bg-white ring-1")} style={l.core ? undefined : { color: "var(--sc-primary)", ["--tw-ring-color" as string]: "var(--sc-line)" }}>
                      {p}
                    </span>
                  ))}
                </p>
              </li>
            ))}
          </ol>
          {b.footer && <Callout tone="dark" title="Boundary" text={b.footer} />}
        </section>
      );
    case "ladder":
      return (
        <section>
          <BlockTitle>{b.title}</BlockTitle>
          <ol className="space-y-2">
            {arr(b.steps).map((s, i, all) => (
              <li key={i} style={{ marginLeft: `${Math.min(i, 6) * (all.length > 4 ? 5 : 7)}%` }}>
                <div className="flex flex-wrap items-center gap-3 rounded-2xl border bg-white px-4 py-3" style={{ borderColor: s.inRelease ? "var(--sc-accent)" : "var(--sc-line)" }}>
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg text-sm font-semibold text-white" style={{ background: `color-mix(in srgb, var(--sc-primary) ${100 - i * 9}%, var(--sc-accent))` }}>
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">{s.label}</p>
                    <p className="text-xs text-foreground/75">{s.products}</p>
                  </div>
                  <p className="max-w-md text-xs leading-relaxed text-foreground/80">{s.when}</p>
                  {s.inRelease && <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-900">First release</span>}
                </div>
              </li>
            ))}
          </ol>
          {b.rule && <Callout tone="brand" title="Rule" text={b.rule} />}
        </section>
      );
    case "entities":
      return (
        <section>
          <BlockTitle>{b.title}</BlockTitle>
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {arr(b.entities).map((e, i) => (
              <li key={i} className="overflow-hidden rounded-2xl border bg-white" style={{ borderColor: "var(--sc-line)" }}>
                <div className="px-4 py-2.5 text-white" style={{ background: "var(--sc-primary)" }}>
                  <p className="font-mono text-sm font-semibold">{e.name}</p>
                </div>
                <div className="p-4">
                  <p className="text-sm leading-relaxed text-foreground/85">{e.purpose}</p>
                  <ul className="mt-2 flex flex-wrap gap-1">
                    {arr(e.fields).map((f, j) => (
                      <li key={j} className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-800">
                        {f}
                      </li>
                    ))}
                  </ul>
                  {arr(e.links).length > 0 && (
                    <p className="mt-2 flex flex-wrap items-center gap-1 text-xs">
                      <span className="text-muted-foreground">Links to</span>
                      {arr(e.links).map((l, j) => (
                        <span key={j} className="rounded-full px-2 py-0.5 font-medium" style={{ background: "var(--sc-soft)", color: "var(--sc-accent-soft-ink)" }}>
                          {l}
                        </span>
                      ))}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
          {b.note && <Callout tone="brand" title="Note" text={b.note} />}
        </section>
      );
    case "access": {
      const icons: LucideIcon[] = [KeyRound, Users, ShieldCheck];
      return (
        <section>
          <BlockTitle>{b.title}</BlockTitle>
          <div className="grid gap-3 md:grid-cols-3">
            {arr(b.columns).map((c, i) => {
              const Icon = icons[i % icons.length];
              return (
                <div key={i} className="rounded-2xl border bg-white p-5" style={{ borderColor: "var(--sc-line)" }}>
                  <p className="flex items-center gap-2 text-sm font-semibold" style={{ color: "var(--sc-primary)" }}>
                    <Icon className="size-4" aria-hidden style={{ color: "var(--sc-accent-ink)" }} /> {c.title}
                  </p>
                  <ul className="mt-3 space-y-2 text-sm">
                    {arr(c.items).map((x, j) => (
                      <li key={j} className="flex items-start gap-2">
                        <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full" style={{ background: "var(--sc-accent)" }} />
                        <span>{x}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
          {b.note && <Callout tone="dark" title="Protected by design" text={b.note} />}
        </section>
      );
    }
    case "licences":
      return <LicencesBlock b={b} />;
    case "timeline": {
      const phases = arr(b.phases);
      const total = phases.reduce((a, p) => a + (p.days ?? 0), 0);
      return (
        <section>
          <BlockTitle>{b.title}</BlockTitle>
          <div className="rounded-2xl border bg-white p-5" style={{ borderColor: "var(--sc-line)" }}>
            <div className="flex h-3 w-full overflow-hidden rounded-full" aria-hidden>
              {phases.map((p, i) => (
                <span
                  key={i}
                  style={{ width: total ? `${Math.max(6, ((p.days ?? 0) / total) * 100)}%` : `${100 / Math.max(1, phases.length)}%`, background: i % 3 === 0 ? "var(--sc-primary)" : i % 3 === 1 ? "var(--sc-accent)" : "var(--sc-primary2)" }}
                />
              ))}
            </div>
            <ol className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {phases.map((p, i) => (
                <li key={i} className="border-l-2 pl-3" style={{ borderColor: i % 3 === 1 ? "var(--sc-accent)" : "var(--sc-primary)" }}>
                  <Kicker>{p.when}</Kicker>
                  <p className="text-sm font-semibold">
                    {p.label}
                    {p.days != null && <span className="ml-2 text-xs font-normal text-muted-foreground tabular-nums">{p.days} person-days</span>}
                  </p>
                  <p className="mt-0.5 text-sm leading-relaxed text-foreground/80">{p.text}</p>
                </li>
              ))}
            </ol>
            {b.total && <p className="mt-4 border-t pt-3 text-sm font-semibold" style={{ borderColor: "var(--sc-line)", color: "var(--sc-primary)" }}>{b.total}</p>}
          </div>
        </section>
      );
    }
    case "cards": {
      const cols = b.columns ?? 3;
      return (
        <section>
          <BlockTitle>{b.title}</BlockTitle>
          <ul className={cn("grid gap-3 sm:grid-cols-2", cols === 3 && "xl:grid-cols-3", cols === 4 && "xl:grid-cols-4")}>
            {arr(b.cards).map((c, i) => {
              const dark = c.tone === "dark";
              return (
                <li
                  key={i}
                  className={cn("rounded-2xl border p-5", dark && "text-white")}
                  style={dark ? { background: "linear-gradient(150deg, var(--sc-primary), var(--sc-primary2))", borderColor: "transparent" } : { background: c.tone === "brand" ? "var(--sc-soft)" : "white", borderColor: "var(--sc-line)" }}
                >
                  {c.kicker && <Kicker dark={dark}>{c.kicker}</Kicker>}
                  <h4 className={cn("text-[15px] leading-snug font-semibold", c.kicker && "mt-1")}>{c.title}</h4>
                  <p className={cn("mt-1.5 text-sm leading-relaxed", dark ? "text-white/85" : "text-foreground/80")}>{c.text}</p>
                </li>
              );
            })}
          </ul>
        </section>
      );
    }
    case "table":
      return (
        <section>
          <BlockTitle>{b.title}</BlockTitle>
          <div className="overflow-x-auto rounded-2xl border bg-white" style={{ borderColor: "var(--sc-line)" }}>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-white" style={{ background: "var(--sc-primary)" }}>
                  {arr(b.columns).map((c, i) => (
                    <th key={i} scope="col" className="px-4 py-2.5 font-semibold">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {arr(b.rows).map((r, i) => (
                  <tr key={i} className="border-t align-top" style={{ borderColor: "var(--sc-line)", background: i % 2 ? "color-mix(in srgb, var(--sc-soft) 45%, white)" : "white" }}>
                    {arr(r).map((c, j) => (
                      <td key={j} className={cn("px-4 py-2.5 leading-relaxed", j === 0 && "font-medium")}>
                        {c}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      );
    case "callout":
      return <Callout tone={b.tone ?? "brand"} title={b.title} text={b.text} />;
    case "metrics":
      return (
        <section>
          <BlockTitle>{b.title}</BlockTitle>
          <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {arr(b.items).map((m, i) => (
              <div key={i} className="rounded-2xl border bg-white p-5" style={{ borderColor: "var(--sc-line)" }}>
                <dt className="sr-only">{m.label}</dt>
                <dd className="text-3xl font-semibold tracking-tight tabular-nums" style={{ color: "var(--sc-primary)" }}>
                  {m.value}
                </dd>
                <dd className="mt-1 text-sm font-medium">{m.label}</dd>
                {m.note && <dd className="mt-1 text-xs text-muted-foreground">{m.note}</dd>}
              </div>
            ))}
          </dl>
        </section>
      );
    default:
      return null;
  }
}

function Callout({ tone, title, text }: { tone: "brand" | "dark" | "warning"; title: string; text: string }) {
  return (
    <div
      className={cn("mt-4 flex flex-col gap-1 rounded-2xl px-5 py-3.5 md:flex-row md:items-baseline md:gap-4", tone === "dark" && "text-white", tone === "warning" && "border border-orange-200 bg-orange-50 text-orange-950")}
      style={tone === "dark" ? { background: "var(--sc-primary)" } : tone === "brand" ? { background: "var(--sc-soft)", borderLeft: "4px solid var(--sc-accent)" } : undefined}
    >
      <p className="shrink-0 text-xs font-semibold tracking-[0.14em] uppercase" style={tone === "dark" ? { color: "var(--sc-accent-on-dark)" } : tone === "brand" ? { color: "var(--sc-accent-soft-ink)" } : undefined}>
        {title}
      </p>
      <p className="text-sm leading-relaxed">{text}</p>
    </div>
  );
}

function FlowBlock({ b, ctx }: { b: Extract<ShowcaseBlock, { type: "flow" }>; ctx: ShowcaseCtx }) {
  const stages = arr(b.stages);
  const [sel, setSel] = useState(0);
  const st = stages[Math.min(sel, stages.length - 1)];
  if (!st) return null;
  return (
    <section>
      <BlockTitle>{b.title}</BlockTitle>
      <ol className="grid gap-2.5" style={{ gridTemplateColumns: `repeat(auto-fit, minmax(${stages.length > 5 ? 120 : 150}px, 1fr))` }}>
        {stages.map((s, i) => {
          const on = s === st;
          return (
            <li key={s.id ?? i} className="relative">
              <button
                type="button"
                aria-pressed={on}
                onClick={() => setSel(i)}
                className="h-full w-full rounded-2xl border p-3.5 text-left transition-all hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-hidden"
                style={on ? { background: "linear-gradient(150deg, var(--sc-primary), var(--sc-primary2))", color: "white", borderColor: "transparent" } : { background: "white", borderColor: "var(--sc-line)" }}
              >
                <span className="block text-[11px] font-semibold tracking-[0.16em] uppercase" style={{ color: on ? "var(--sc-accent-on-dark)" : "var(--sc-accent-ink)" }}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="mt-1 block text-base leading-tight font-semibold">{s.label}</span>
                <span className={cn("mt-1 block text-xs", on ? "text-white/80" : "text-muted-foreground")}>{s.actor}</span>
              </button>
            </li>
          );
        })}
      </ol>
      {b.loop && (
        <p className="mt-2.5 flex items-center gap-2 text-sm font-medium" style={{ color: "var(--sc-accent-ink)" }}>
          <CornerDownLeft className="size-4 shrink-0" aria-hidden /> {b.loop}
        </p>
      )}
      <div key={st.id} className="mt-4 grid animate-in gap-5 rounded-2xl border bg-white p-5 fade-in md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]" style={{ borderColor: "var(--sc-line)" }} aria-live="polite">
        <div>
          <Kicker>{st.actor}</Kicker>
          <h4 className="mt-1 text-xl font-semibold" style={{ color: "var(--sc-primary)" }}>
            {st.label}
          </h4>
          <p className="mt-2 text-[15px] leading-relaxed text-foreground/85">{st.does}</p>
        </div>
        <div className="space-y-2.5">
          {st.control && <Fact icon={ShieldCheck} label="Control point" text={st.control} />}
          {st.powered && <Fact icon={Plug} label="Powered by" text={st.powered} />}
          {st.screen && ctx.hasScreen(st.screen) && (
            <Button type="button" size="sm" onClick={() => ctx.openScreen(st.screen!)} className="mt-1 text-white hover:opacity-90" style={{ background: "var(--sc-primary)" }}>
              <Sparkles className="size-4" aria-hidden /> See it in the app <ArrowRight className="size-4" aria-hidden />
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}

function LicencesBlock({ b }: { b: Extract<ShowcaseBlock, { type: "licences" }> }) {
  const pop = b.population;
  const max = Math.max(1, pop?.max ?? 1);
  const step = Math.max(1, pop?.step ?? 50);
  const [seats, setSeats] = useState(Math.min(max, Math.max(step, pop?.value ?? max)));
  const tiers = arr(b.tiers);
  const cur = b.currency ?? "$";
  if (!tiers.length) return null;
  const tier = tierFor(tiers, seats);
  const base = seats * tier.price;
  const addOns = arr(b.addOns);
  const addOnCost = addOns.reduce((a, x) => a + x.seats * x.price, 0);
  const monthly = base + addOnCost;
  const coverage = seats / max;
  const db = b.capacity ? (seats * b.capacity.dbMbPerSeat) / 1024 : null;
  const files = b.capacity ? seats * b.capacity.fileGbPerSeat : null;
  const scen = arr(b.scenarios).map((s) => {
    const t = tierFor(tiers, s.seats);
    return { ...s, monthly: s.seats * t.price + addOnCost, price: t.price };
  });
  const top = Math.max(1, ...scen.map((s) => s.monthly), monthly);
  return (
    <section>
      <BlockTitle>{b.title}</BlockTitle>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div className="rounded-2xl border bg-white p-5" style={{ borderColor: "var(--sc-line)" }}>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p id="sc-seats-label" className="text-sm font-semibold" style={{ color: "var(--sc-primary)" }}>
              {pop.label}
            </p>
            <p className="text-sm tabular-nums">
              <span className="text-2xl font-semibold" style={{ color: "var(--sc-primary)" }}>
                {num(seats)}
              </span>{" "}
              of {num(max)} · {num(coverage * 100)}%
            </p>
          </div>
          <Slider
            className="mt-4"
            style={{ ["--primary" as string]: "var(--sc-primary)" } as React.CSSProperties}
            min={step}
            max={max}
            step={step}
            value={[seats]}
            onValueChange={(v) => setSeats(v[0] ?? seats)}
            aria-labelledby="sc-seats-label"
          />
          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100" aria-hidden>
            <div className="h-full rounded-full transition-all" style={{ width: `${coverage * 100}%`, background: "linear-gradient(90deg, var(--sc-primary), var(--sc-accent))" }} />
          </div>
          {scen.length > 0 && (
            <div className="mt-5">
              <p className="text-xs font-medium text-muted-foreground">Scenarios</p>
              <ul className="mt-2 space-y-2">
                {scen.map((s, i) => (
                  <li key={i}>
                    <button
                      type="button"
                      aria-pressed={seats === s.seats}
                      onClick={() => setSeats(Math.min(max, Math.max(step, s.seats)))}
                      className="w-full rounded-xl border px-3 py-2.5 text-left transition-colors focus-visible:ring-2 focus-visible:outline-hidden"
                      style={seats === s.seats ? { borderColor: "var(--sc-accent)", background: "var(--sc-soft)" } : { borderColor: "var(--sc-line)" }}
                    >
                      <span className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                        <span className="font-semibold">{s.label}</span>
                        <span className="tabular-nums">
                          {num(s.seats)} seats · {money(s.monthly, cur)} / month
                        </span>
                      </span>
                      <span aria-hidden className="mt-1.5 block h-1.5 rounded-full" style={{ width: `${(s.monthly / top) * 100}%`, background: "var(--sc-primary)" }} />
                      <span className="mt-1.5 block text-xs leading-relaxed text-foreground/75">{s.note}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <div className="flex flex-col rounded-2xl p-5 text-white" style={{ background: "linear-gradient(155deg, var(--sc-primary), var(--sc-primary2))" }} aria-live="polite">
          <Kicker dark>Run cost</Kicker>
          <p className="mt-1 text-4xl font-semibold tracking-tight tabular-nums" style={{ color: "var(--sc-accent-on-dark)" }}>
            {money(monthly, cur)}
            <span className="ml-1 text-base font-normal text-white/80">/ month</span>
          </p>
          <p className="text-sm text-white/80 tabular-nums">{money(monthly * 12, cur)} per year</p>
          <dl className="mt-5 space-y-2 border-t border-white/15 pt-4 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-white/80">
                {tier.label} · {num(seats)} × {money(tier.price, cur)}
              </dt>
              <dd className="font-medium tabular-nums">{money(base, cur)}</dd>
            </div>
            {addOns.map((a, i) => (
              <div key={i} className="flex justify-between gap-3">
                <dt className="text-white/80">
                  {a.label} · {num(a.seats)} × {money(a.price, cur)}
                </dt>
                <dd className="font-medium tabular-nums">{money(a.seats * a.price, cur)}</dd>
              </div>
            ))}
          </dl>
          {db != null && files != null && (
            <div className="mt-4 rounded-xl bg-white/[0.08] p-3 text-sm ring-1 ring-white/10">
              <p className="font-semibold">Pooled capacity that comes with the seats</p>
              <p className="mt-1 text-white/80 tabular-nums">
                {num(db, db < 10 ? 1 : 0)} GB database · {num(files)} GB files
              </p>
            </div>
          )}
          {arr(b.notes).length > 0 && (
            <ul className="mt-auto space-y-1 pt-4 text-xs leading-relaxed text-white/75">
              {arr(b.notes).map((n, i) => (
                <li key={i}>{n}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
