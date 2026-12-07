"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import Chart, { axis } from "./Chart";
import MixBar from "./MixBar";
import { Family, LEVEL, Level, byId, city, data, edu, exp, years, LIGHT } from "@/lib/data";

function Head({ n, title, note }: { n: string; title: string; note?: string }) {
  return (
    <div className="grid gap-4 border-t border-ink pt-6 md:grid-cols-[200px_1fr]">
      <span className="text-[12px] tabular-nums text-mute">{n}</span>
      <div>
        <h2 className="serif text-[40px] leading-none">{title}</h2>
        {note && <p className="mt-3 max-w-[620px] text-[14px] leading-relaxed text-mute">{note}</p>}
      </div>
    </div>
  );
}

function Bars({ title, rows }: { title: string; rows: [string, number][] }) {
  return (
    <div>
      <div className="eyebrow mb-4">{title}</div>
      {rows.map(([k, v]) => (
        <div key={k} className="mb-2.5">
          <div className="flex justify-between text-[13px]"><span>{k}</span><span className="tabular-nums text-mute">{Math.round(v)}%</span></div>
          <div className="mt-1 h-[2px] bg-line"><div className="h-[2px] bg-ink" style={{ width: `${v}%` }} /></div>
        </div>
      ))}
    </div>
  );
}

export default function RoleReport({ f }: { f: Family }) {
  const init = useMemo(() => {
    const s = f.tasks.reduce((a, t) => a + t.prevalence, 0) || 1;
    return f.tasks.map((t) => Math.round((t.prevalence / s) * 100));
  }, [f]);
  const [share, setShare] = useState<number[]>(init);
  const total = share.reduce((a, b) => a + b, 0) || 1;
  const my: Record<Level, number> = { R: 0, Y: 0, G: 0 };
  f.tasks.forEach((t, i) => (my[t.level] += (share[i] / total) * 100));

  const verdict =
    my.R >= 45 ? ["Highly exposed", "Close to half your week goes to work software can already do. Worth changing that soon."]
    : my.R >= 30 ? ["Partly exposed", "Some of your routine work is being automated. A good time to pick up new skills."]
    : ["Mostly secure", "Most of your time goes to judgment and people. The priority is getting software to work for you."];

  const ty = years(f.trend);
  const aiY = years(f.ai_rate);
  const ranked = f.tasks.map((t, i) => ({ ...t, my: share[i] })).sort((a, b) => b.my - a.my);
  const R = ranked.filter((t) => t.level === "R"), Y = ranked.filter((t) => t.level === "Y"), G = ranked.filter((t) => t.level === "G");
  const best = f.transitions[0];
  const bestF = best ? byId(best.to) : null;

  return (
    <article>
      <div className="relative h-[260px] overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center grayscale-[30%]" style={{ backgroundImage: `url(${LIGHT})` }} />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-paper" />
      </div>

      <div className="mx-auto -mt-28 max-w-[1120px] px-6">
        <Link href="/#roles" className="relative text-[13px] text-mute hover:text-ink">← All roles</Link>
        <div className="relative mt-6 grid gap-12 md:grid-cols-[1.3fr_1fr]">
          <div>
            <p className="eyebrow">Role report</p>
            <h1 className="serif mt-3 text-[64px] leading-[0.95] md:text-[96px]">{f.name_en}</h1>
            <p className="mt-5 max-w-[520px] text-[17px] leading-relaxed text-mute">{f.blurb_en}</p>
            <p className="mt-2 text-[13px] text-faint">Based on {f.n_text.toLocaleString()} postings with full descriptions, 2024 to 2026.</p>
            <div className="mt-10 max-w-[460px]">
              <div className="eyebrow mb-3">The typical posting</div>
              <MixBar mix={f.mix} legend height={6} />
            </div>
          </div>
          <div className="self-end border-t border-ink pt-6 md:mb-1">
            <div className="eyebrow">Your week, as you set it below</div>
            <div className="serif mt-3 text-[48px] leading-none">{verdict[0]}</div>
            <p className="mt-4 text-[15px] leading-relaxed text-mute">{verdict[1]}</p>
            <div className="mt-6"><MixBar mix={my} legend height={6} /></div>
          </div>
        </div>

        <section className="mt-28">
          <Head n="01" title="The tasks" note="Each task is drawn from what employers write in their postings. Frequency is the share of postings that mention it. Move the sliders to match how you actually spend your week." />
          <div className="mt-10 md:ml-[200px] md:pl-4">
            <div className="hidden grid-cols-[1fr_120px_200px] gap-8 border-b border-line pb-3 text-[11px] uppercase tracking-wider text-faint md:grid">
              <span>Task</span><span>In postings</span><span>Your time</span>
            </div>
            {f.tasks.map((t, i) => (
              <div key={t.name} className="grid gap-4 border-b border-line py-6 md:grid-cols-[1fr_120px_200px] md:gap-8">
                <div>
                  <div className="flex items-baseline gap-3">
                    <i className="inline-block h-[8px] w-[8px] shrink-0 translate-y-[-1px]" style={{ background: LEVEL[t.level].color }} />
                    <span className="text-[17px] font-medium">{t.name_en}</span>
                    <span className="text-[12px]" style={{ color: LEVEL[t.level].color }}>{LEVEL[t.level].name}</span>
                  </div>
                  <p className="mt-1.5 pl-[20px] text-[14px] leading-relaxed text-mute">{t.why_en}</p>
                </div>
                <div className="pl-[20px] md:pl-0">
                  <div className="serif text-[28px] leading-none tabular-nums">{Math.round(t.prevalence)}%</div>
                </div>
                <div className="pl-[20px] md:pl-0">
                  <input aria-label={`Time on ${t.name_en}`} type="range" min={0} max={60} value={share[i]} onChange={(e) => setShare(share.map((v, j) => (j === i ? Number(e.target.value) : v)))} />
                  <div className="mt-2 text-[12px] tabular-nums text-mute">{Math.round((share[i] / total) * 100)}% of your week</div>
                </div>
              </div>
            ))}
            <button onClick={() => setShare(init)} className="no-print mt-5 text-[13px] text-mute underline decoration-line underline-offset-4 hover:text-ink">Reset to the typical posting</button>
          </div>
        </section>

        <section className="mt-28">
          <Head n="02" title="The market" note="Share of all postings, indexed to 2020. Salary is the median of the posted monthly range. AI mentions count postings that name AI tools." />
          <div className="mt-10 grid gap-12 md:ml-[200px] md:grid-cols-2 md:pl-4">
            <div>
              <div className="eyebrow">Demand and pay</div>
              <Chart option={{
                grid: { left: 40, right: 52, top: 30, bottom: 28 },
                tooltip: { trigger: "axis" },
                xAxis: { type: "category", data: ty, ...axis, splitLine: { show: false } },
                yAxis: [{ type: "value", ...axis, axisLine: { show: false } }, { type: "value", ...axis, axisLine: { show: false }, splitLine: { show: false }, axisLabel: { ...axis.axisLabel, formatter: (v: number) => `¥${v / 1000}k` } }],
                series: [
                  { name: "Salary (CNY / month)", type: "bar", yAxisIndex: 1, barWidth: 10, data: ty.map((y) => f.salary[y]), itemStyle: { color: "#e3e0d8" } },
                  { name: "Demand index", type: "line", symbol: "circle", symbolSize: 5, data: ty.map((y) => f.trend[y]), lineStyle: { color: "#1d1d1f", width: 1.6 }, itemStyle: { color: "#1d1d1f" } },
                ],
              }} />
            </div>
            <div>
              <div className="eyebrow">Postings that mention AI</div>
              <Chart option={{
                grid: { left: 40, right: 16, top: 30, bottom: 28 },
                tooltip: { trigger: "axis", valueFormatter: (v: number) => `${v}%` },
                xAxis: { type: "category", data: aiY, boundaryGap: false, ...axis, splitLine: { show: false } },
                yAxis: { type: "value", ...axis, axisLine: { show: false }, axisLabel: { ...axis.axisLabel, formatter: "{value}%" } },
                series: [
                  { name: f.name_en, type: "line", symbol: "circle", symbolSize: 5, data: aiY.map((y) => f.ai_rate[y]), lineStyle: { color: "#c4553a", width: 1.8 }, itemStyle: { color: "#c4553a" } },
                  { name: "All roles", type: "line", symbol: "none", data: aiY.map((y) => data.overview.ai_rate[y] ?? null), lineStyle: { color: "#a1a1a6", type: "dashed", width: 1.2 } },
                ],
              }} />
            </div>
          </div>
          <div className="mt-12 grid gap-12 md:ml-[200px] md:grid-cols-3 md:pl-4">
            <Bars title="Education asked for" rows={Object.entries(f.edu).slice(0, 5).map(([k, v]) => [edu(k), v])} />
            <Bars title="Experience asked for" rows={Object.entries(f.exp).slice(0, 5).map(([k, v]) => [exp(k), v])} />
            <div>
              <div className="eyebrow mb-4">Most postings in</div>
              <p className="text-[14px] leading-7">{Object.keys(f.cities).slice(0, 6).map(city).join(", ")}</p>
              <div className="eyebrow mb-3 mt-8">Skills employers name</div>
              <p className="text-[14px] leading-7">
                {f.skills.slice(0, 6).map((s, i) => (
                  <span key={s.name}>{i > 0 && ", "}{s.name_en} <span className="tabular-nums text-faint">{Math.round(s.rate)}%</span></span>
                ))}
              </p>
            </div>
          </div>
        </section>

        <section className="mt-28">
          <Head n="03" title="Where to go next" note="Neighboring roles ranked by how similar their postings read, how much of the work stays human, and whether demand is growing." />
          <div className="mt-10 grid gap-px bg-line md:ml-[200px] md:grid-cols-3 md:pl-0">
            {f.transitions.map((c, i) => {
              const t = byId(c.to);
              return (
                <Link key={c.to} href={`/role/${c.to}/`} className="group bg-paper p-6 hover:bg-sand">
                  <div className="text-[12px] text-mute">{i === 0 ? "Best fit" : `Option ${i + 1}`}</div>
                  <div className="serif mt-2 text-[30px] leading-tight group-hover:italic">{t.name_en}</div>
                  <dl className="mt-5 space-y-2 text-[13px]">
                    <div className="flex justify-between"><dt className="text-mute">Posting similarity</dt><dd className="tabular-nums">{Math.round(c.similarity)}%</dd></div>
                    <div className="flex justify-between"><dt className="text-mute">Human-led work</dt><dd className="tabular-nums">{c.safer_by >= 0 ? "+" : "−"}{Math.abs(Math.round(c.safer_by))} pts</dd></div>
                    <div className="flex justify-between"><dt className="text-mute">Demand index</dt><dd className="tabular-nums">{Math.round(t.trend["2026"])}</dd></div>
                  </dl>
                  <div className="mt-5"><MixBar mix={t.mix} /></div>
                  {c.gap.length > 0 && <p className="mt-5 text-[13px] text-mute">To learn: <span className="text-ink">{c.gap.map((g) => t.skills.find((s) => s.name === g)?.name_en ?? g).join(", ")}</span></p>}
                </Link>
              );
            })}
          </div>
        </section>

        <section className="mt-28">
          <Head n="04" title="The next 90 days" note="Written from your sliders and the best-fit role above." />
          <div className="mt-10 grid gap-12 md:ml-[200px] md:grid-cols-2 md:pl-4">
            <div>
              <div className="serif text-[26px]">This month</div>
              <ol className="mt-4 space-y-4 text-[15px] leading-relaxed">
                {R.slice(0, 2).map((t, i) => <li key={t.name} className="flex gap-4"><span className="tabular-nums text-faint">{i + 1}</span><span>Find a tool that handles <b className="font-medium">{t.name_en.toLowerCase()}</b> and keep track of the hours it gives back.</span></li>)}
                {Y.slice(0, 1).map((t) => <li key={t.name} className="flex gap-4"><span className="tabular-nums text-faint">{Math.min(R.length, 2) + 1}</span><span>Let software draft <b className="font-medium">{t.name_en.toLowerCase()}</b>. You edit and sign off.</span></li>)}
                <li className="flex gap-4"><span className="tabular-nums text-faint">{Math.min(R.length, 2) + Math.min(Y.length, 1) + 1}</span><span>Every Friday, write down one result from {G[0] ? <b className="font-medium">{G[0].name_en.toLowerCase()}</b> : "work that needed your judgment"}.</span></li>
              </ol>
            </div>
            <div>
              <div className="serif text-[26px]">By month three</div>
              <ol className="mt-4 space-y-4 text-[15px] leading-relaxed">
                {bestF && best.gap.length > 0 && <li className="flex gap-4"><span className="tabular-nums text-faint">1</span><span>Get working knowledge of {best.gap.map((g) => bestF.skills.find((s) => s.name === g)?.name_en ?? g).join(", ")}, the skills {bestF.name_en.toLowerCase()} postings ask for most.</span></li>}
                {bestF && <li className="flex gap-4"><span className="tabular-nums text-faint">2</span><span>Ask for one project that overlaps with {bestF.name_en.toLowerCase()} work, so you have something concrete to show.</span></li>}
                {G[0] && <li className="flex gap-4"><span className="tabular-nums text-faint">3</span><span>Take on more of <b className="font-medium">{G[0].name_en.toLowerCase()}</b>. It is the part of the job that is hardest to hand off.</span></li>}
                <li className="flex gap-4"><span className="tabular-nums text-faint">4</span><span>Come back, move the sliders again, and compare.</span></li>
              </ol>
            </div>
          </div>
          <div className="mt-12 grid gap-8 text-[13px] leading-relaxed text-mute md:ml-[200px] md:grid-cols-3 md:pl-4">
            {(["R", "Y", "G"] as Level[]).map((l) => (
              <p key={l} className="border-t-2 pt-3" style={{ borderColor: LEVEL[l].color }}><span className="text-ink">{LEVEL[l].name}.</span> {data.actions_en[l]}</p>
            ))}
          </div>
          <button onClick={() => window.print()} className="no-print mt-10 text-[13px] text-mute underline decoration-line underline-offset-4 hover:text-ink md:ml-[216px]">Print or save as PDF</button>
        </section>

        <section className="mt-28">
          <Head n="05" title="From the postings" note="A random handful of the descriptions behind this report, shown in the original Chinese. Company names removed." />
          <div className="mt-10 grid gap-x-12 gap-y-10 md:ml-[200px] md:grid-cols-2 md:pl-4">
            {f.samples.map((s, i) => (
              <figure key={i}>
                <figcaption className="text-[12px] text-mute">{city(s.city)} · {s.year}{s.salary ? ` · ¥${s.salary.toLocaleString()} / month` : ""}</figcaption>
                <blockquote lang="zh-CN" className="mt-3 border-l border-ink pl-4 text-[13px] leading-[1.9] text-ink/80 line-clamp-6">{s.text}</blockquote>
              </figure>
            ))}
          </div>
        </section>
      </div>
    </article>
  );
}
