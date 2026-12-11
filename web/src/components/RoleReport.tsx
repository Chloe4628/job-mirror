"use client";
import { useEffect, useMemo, useState } from "react";
import { classify } from "@/lib/classify";
import Link from "next/link";
import Chart, { axis, tip } from "./Chart";
import MixBar from "./MixBar";
import { Bars, Head } from "./ui";
import { Role, LEVEL, Level, byId, overview, keys, yuan, CAT_PHOTO } from "@/lib/data";

const ACTIONS: Record<Level, string> = {
  R: "Hand it off. Learn the tool that does it and spend the hours you save elsewhere.",
  Y: "Work alongside it. Let software draft, and own the review and the final call.",
  G: "Lean in. This is where you are hard to replace, so collect proof of it.",
};

const lc = (s: string) => (/^[A-Z][a-z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s);

interface Mine { name: string; level: Level; reasons: string[]; share: number }

export default function RoleReport({ f }: { f: Role }) {
  const init = useMemo(() => {
    const s = f.tasks.reduce((a, t) => a + t.prevalence, 0) || 1;
    return f.tasks.map((t) => Math.round((t.prevalence / s) * 100));
  }, [f]);
  const [share, setShare] = useState<number[]>(init);
  const [mine, setMine] = useState<Mine[]>([]);
  const [draft, setDraft] = useState("");
  const store = `jobmirror:tasks:${f.id}`;
  useEffect(() => {
    try { const v = localStorage.getItem(store); if (v) setMine(JSON.parse(v)); } catch {}
  }, [store]);
  const saveMine = (m: Mine[]) => { setMine(m); try { localStorage.setItem(store, JSON.stringify(m)); } catch {} };
  const preview = draft.trim().length > 3 ? classify(draft) : null;
  const addMine = () => {
    if (!preview) return;
    saveMine([...mine, { name: draft.trim(), level: preview.level, reasons: preview.reasons, share: 15 }]);
    setDraft("");
  };

  const total = (share.reduce((a, b) => a + b, 0) + mine.reduce((a, t) => a + t.share, 0)) || 1;
  const my: Record<Level, number> = { R: 0, Y: 0, G: 0 };
  f.tasks.forEach((t, i) => (my[t.level] += (share[i] / total) * 100));
  mine.forEach((t) => (my[t.level] += (t.share / total) * 100));

  const verdict =
    my.R >= 45 ? ["Highly exposed", "Close to half your week goes to work software can already do. Worth changing that soon."]
    : my.R >= 30 ? ["Partly exposed", "Some of your routine work is being automated. A good time to pick up new skills."]
    : ["Mostly secure", "Most of your time goes to judgment and people. The priority is getting software to work for you."];

  const ty = keys(f.share);
  const aiY = keys(f.ai_rate);
  const ranked = [
    ...f.tasks.map((t, i) => ({ name: t.name_en, name_en: t.name_en, level: t.level, my: share[i] })),
    ...mine.map((t, i) => ({ name: `mine-${i}`, name_en: t.name, level: t.level, my: t.share })),
  ].sort((a, b) => b.my - a.my);
  const R = ranked.filter((t) => t.level === "R"), Y = ranked.filter((t) => t.level === "Y"), G = ranked.filter((t) => t.level === "G");
  const best = f.transitions[0];
  const bestF = best ? byId(best.to) : null;

  return (
    <article>
      <div className="relative h-[340px] overflow-hidden">
        <div className="photo absolute inset-0" style={{ backgroundImage: `url(${CAT_PHOTO[f.category]})` }} />
        <div className="tint absolute inset-0" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-paper" />
      </div>

      <div className="mx-auto -mt-28 max-w-[1120px] px-6">
        <Link href="/you/#roles" className="relative text-[13px] text-mute hover:text-ink">← All roles</Link>
        <div className="relative mt-6 grid gap-12 md:grid-cols-[1.3fr_1fr]">
          <div>
            <p className="eyebrow">Role report · {f.category}</p>
            <h1 className="serif mt-3 text-[64px] leading-[0.95] md:text-[96px]">{f.name_en}</h1>
            <p className="mt-5 max-w-[520px] text-[17px] leading-relaxed text-mute">{f.blurb_en}</p>
            <dl className="mt-8 grid max-w-[520px] grid-cols-3 border-y border-line py-4 text-[13px]">
              <div><dt className="text-mute">Median pay</dt><dd className="serif mt-1 text-[26px] leading-none tabular-nums">{yuan(f.pay_q[1])}</dd></div>
              <div><dt className="text-mute">Middle half</dt><dd className="serif mt-1 text-[26px] leading-none tabular-nums">{Math.round(f.pay_q[0] / 1000)}k to {Math.round(f.pay_q[2] / 1000)}k</dd></div>
              <div><dt className="text-mute">Postings read</dt><dd className="serif mt-1 text-[26px] leading-none tabular-nums">{f.n_recent.toLocaleString()}</dd></div>
            </dl>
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
              <div key={t.name_en} className="grid gap-4 border-b border-line py-6 md:grid-cols-[1fr_120px_200px] md:gap-8">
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
            {mine.map((t, i) => (
              <div key={`mine-${i}`} className="grid gap-4 border-b border-line bg-sand/60 px-3 py-6 md:-mx-3 md:grid-cols-[1fr_120px_200px] md:gap-8">
                <div>
                  <div className="flex items-baseline gap-3">
                    <i className="inline-block h-[8px] w-[8px] shrink-0 translate-y-[-1px]" style={{ background: LEVEL[t.level].color }} />
                    <span className="text-[17px] font-medium">{t.name}</span>
                    <span className="text-[12px]" style={{ color: LEVEL[t.level].color }}>{LEVEL[t.level].name}</span>
                  </div>
                  <p className="mt-1.5 pl-[20px] text-[14px] leading-relaxed text-mute">
                    Your task. {t.reasons.length ? `Graded on ${t.reasons.join(", ")}.` : "Graded as assisted."}{" "}
                    <button onClick={() => saveMine(mine.filter((_, j) => j !== i))} className="no-print underline decoration-line underline-offset-4 hover:text-ink">Remove</button>
                  </p>
                </div>
                <div className="pl-[20px] text-[13px] text-faint md:pl-0">Not in postings</div>
                <div className="pl-[20px] md:pl-0">
                  <input aria-label={`Time on ${t.name}`} type="range" min={0} max={60} value={t.share} onChange={(e) => saveMine(mine.map((m, j) => (j === i ? { ...m, share: Number(e.target.value) } : m)))} />
                  <div className="mt-2 text-[12px] tabular-nums text-mute">{Math.round((t.share / total) * 100)}% of your week</div>
                </div>
              </div>
            ))}
            <div className="no-print mt-10">
              <div className="eyebrow">Add a task of your own</div>
              <p className="mt-2 max-w-[560px] text-[14px] leading-relaxed text-mute">Describe something you do every week in one sentence. We grade it with the same three questions and add it to your week.</p>
              <div className="mt-4 flex max-w-[620px] items-center border-b border-ink/80 pb-2">
                <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addMine()} placeholder="e.g. Every Monday I compile the sales numbers into a report" className="flex-1 bg-transparent text-[16px] outline-none placeholder:text-faint" />
                <button onClick={addMine} disabled={!preview} className="text-[14px] font-medium hover:opacity-60 disabled:opacity-30">Add →</button>
              </div>
              <div className="mt-3 min-h-5 text-[13px]">
                {preview && (
                  <span className="text-mute">
                    Looks <span style={{ color: LEVEL[preview.level].color }}>{LEVEL[preview.level].name.toLowerCase()}</span>
                    {preview.reasons.length ? `, because it involves ${preview.reasons.join(", ")}.` : "."}
                  </span>
                )}
              </div>
            </div>
            <button onClick={() => { setShare(init); saveMine([]); }} className="no-print mt-5 text-[13px] text-mute underline decoration-line underline-offset-4 hover:text-ink">Reset to the typical posting and clear your tasks</button>
          </div>
        </section>

        <section className="mt-28">
          <Head n="02" title="The market" note="Demand is the role's share of all postings, per thousand. Pay is the median of the posted monthly range. AI mentions count descriptions that name AI tools or models." />
          <div className="mt-10 grid gap-12 md:ml-[200px] md:grid-cols-2 md:pl-4">
            <div>
              <div className="eyebrow">Demand and pay</div>
              <Chart option={{
                grid: { left: 40, right: 52, top: 30, bottom: 28 },
                tooltip: { trigger: "axis", ...tip },
                xAxis: { type: "category", data: ty, ...axis, splitLine: { show: false } },
                yAxis: [{ type: "value", ...axis, axisLine: { show: false } }, { type: "value", ...axis, axisLine: { show: false }, splitLine: { show: false }, axisLabel: { ...axis.axisLabel, formatter: (v: number) => `¥${v / 1000}k` } }],
                series: [
                  { name: "Median pay (CNY / month)", type: "bar", yAxisIndex: 1, barWidth: 10, data: ty.map((y) => f.pay[y]), itemStyle: { color: "#2c3c4f" } },
                  { name: "Postings per 1,000", type: "line", symbol: "circle", symbolSize: 5, data: ty.map((y) => f.share[y]), lineStyle: { color: "#e8eef5", width: 1.6 }, itemStyle: { color: "#e8eef5" } },
                ],
              }} />
            </div>
            <div>
              <div className="eyebrow">Postings that mention AI</div>
              <Chart option={{
                grid: { left: 40, right: 16, top: 30, bottom: 28 },
                tooltip: { trigger: "axis", valueFormatter: (v: number) => `${v}%`, ...tip },
                xAxis: { type: "category", data: aiY, boundaryGap: false, ...axis, splitLine: { show: false } },
                yAxis: { type: "value", ...axis, axisLine: { show: false }, axisLabel: { ...axis.axisLabel, formatter: "{value}%" } },
                series: [
                  { name: f.name_en, type: "line", symbol: "circle", symbolSize: 5, data: aiY.map((y) => f.ai_rate[y]), lineStyle: { color: "#ff7a66", width: 1.8 }, itemStyle: { color: "#ff7a66" } },
                  { name: "All roles", type: "line", symbol: "none", data: aiY.map((y) => overview.ai_rate[y] ?? null), lineStyle: { color: "#5d6b7c", type: "dashed", width: 1.2 } },
                ],
              }} />
            </div>
          </div>
          <div className="mt-12 grid gap-6 border-y border-line py-8 md:ml-[200px] md:grid-cols-[1fr_1fr_1.4fr] md:pl-4">
            <div>
              <div className="eyebrow">Mentions AI</div>
              <div className="serif mt-2 text-[40px] leading-none tabular-nums">{yuan(f.premium.median_ai)}</div>
              <div className="mt-2 text-[12px] text-mute">median monthly pay, {f.premium.n_ai.toLocaleString()} postings</div>
            </div>
            <div>
              <div className="eyebrow">Doesn&apos;t</div>
              <div className="serif mt-2 text-[40px] leading-none tabular-nums text-mute">{yuan(f.premium.median_other)}</div>
              <div className="mt-2 text-[12px] text-mute">median monthly pay, {f.premium.n_other.toLocaleString()} postings</div>
            </div>
            <p className="self-center text-[14px] leading-relaxed text-mute">
              {f.premium.pct !== null
                ? <>In {f.name_en} postings since 2024, those that ask for AI skills pay <span className="text-ink">{f.premium.pct >= 0 ? `${Math.round(f.premium.pct)}% more` : `${Math.abs(Math.round(f.premium.pct))}% less`}</span> at the median.</>
                : <>Across all roles, postings that ask for AI skills pay about {Math.round(overview.premium.steps[3].pct)}% more than comparable jobs.</>}
            </p>
          </div>
          <div className="mt-12 grid gap-12 md:ml-[200px] md:grid-cols-3 md:pl-4">
            <Bars title="Education asked for" rows={f.edu.slice(0, 5).map((e) => [e.en, e.share])} />
            <Bars title="Experience asked for" rows={f.exp.slice(0, 5).map((e) => [e.en, e.share])} />
            <div>
              <div className="eyebrow mb-4">Where the jobs are</div>
              {f.cities.slice(0, 6).map((c) => (
                <div key={c.id} className="flex justify-between border-b border-line py-1.5 text-[13px]"><span>{c.en}</span><span className="tabular-nums text-mute">{yuan(c.median)}</span></div>
              ))}
            </div>
          </div>
          <div className="mt-12 grid gap-12 md:ml-[200px] md:grid-cols-2 md:pl-4">
            <div>
              <div className="eyebrow mb-4">Skills employers name</div>
              <div className="flex flex-wrap gap-x-5 gap-y-2 text-[14px]">
                {f.skills.slice(0, 12).map((s) => (
                  <span key={s.id}>{s.name} <span className="tabular-nums text-faint">{Math.round(s.rate)}%</span></span>
                ))}
              </div>
            </div>
            <Bars title="Benefits offered, against all postings" rows={f.welfare.map((w) => [w.en, w.rate, w.all])} />
          </div>
        </section>

        <section className="mt-28">
          <Head n="03" title="Who is hiring" note="Employers with the most postings for this role since 2024, by name, with the median pay they post. Staffing agencies show up because they hire on behalf of others." />
          <div className="mt-10 md:ml-[200px] md:pl-4">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-[14px]">
                <thead>
                  <tr className="border-b border-ink text-[11px] uppercase tracking-wider text-faint">
                    <th className="py-3 pr-4 font-normal">Employer</th><th className="py-3 pr-4 font-normal">City</th><th className="py-3 pr-4 font-normal">Industry</th>
                    <th className="py-3 pr-4 text-right font-normal">Postings</th><th className="py-3 text-right font-normal">Median pay</th>
                  </tr>
                </thead>
                <tbody>
                  {f.employers.slice(0, 10).map((e) => (
                    <tr key={e.name} className="border-b border-line">
                      <td lang="zh-CN" className="py-3 pr-4">{e.name}</td><td className="py-3 pr-4 text-mute">{e.city}</td><td className="py-3 pr-4 text-mute">{e.industry}</td>
                      <td className="py-3 pr-4 text-right tabular-nums">{e.n}</td><td className="py-3 text-right tabular-nums">{yuan(e.median)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-12 grid gap-12 md:grid-cols-3">
              <Bars title="Company size, staff" rows={f.size.map((e) => [e.en, e.share])} />
              <Bars title="Ownership" rows={f.ftype.slice(0, 4).map((e) => [e.en, e.share])} />
              <Bars title="Industry" rows={f.industry.slice(0, 5).map((e) => [e.en, e.share])} />
            </div>
          </div>
        </section>

        <section className="mt-28">
          <Head n="04" title="Where to go next" note="Neighboring roles ranked by how close their skill requirements are and how much of the work stays human." />
          <div className="mt-10 grid gap-px bg-line md:ml-[200px] md:grid-cols-3 md:pl-0">
            {f.transitions.map((c, i) => {
              const t = byId(c.to);
              return (
                <Link key={c.to} href={`/role/${c.to}/`} className="group bg-paper p-6 hover:bg-sand">
                  <div className="text-[12px] text-mute">{i === 0 ? "Best fit" : `Option ${i + 1}`}{c.safer_by < 3 && (c.pay ?? 0) > (f.pay["2025"] ?? 0) ? " · pays more" : ""}</div>
                  <div className="serif mt-2 text-[30px] leading-tight group-hover:text-accent">{t.name_en}</div>
                  <dl className="mt-5 space-y-2 text-[13px]">
                    <div className="flex justify-between"><dt className="text-mute">Skill overlap</dt><dd className="tabular-nums">{Math.round(c.similarity)}%</dd></div>
                    <div className="flex justify-between"><dt className="text-mute">Automatable work</dt><dd className="tabular-nums">{c.safer_by >= 0 ? "−" : "+"}{Math.abs(Math.round(c.safer_by))} pts</dd></div>
                    <div className="flex justify-between"><dt className="text-mute">Median pay</dt><dd className="tabular-nums">{yuan(c.pay)}</dd></div>
                  </dl>
                  <div className="mt-5"><MixBar mix={t.mix} /></div>
                  {c.gap.length > 0 && <p className="mt-5 text-[13px] text-mute">To learn: <span className="text-ink">{c.gap.join(", ")}</span></p>}
                </Link>
              );
            })}
          </div>
        </section>

        <section className="mt-28">
          <Head n="05" title="The next 90 days" note="Written from your sliders and the best-fit role above." />
          <div className="mt-10 grid gap-12 md:ml-[200px] md:grid-cols-2 md:pl-4">
            <div>
              <div className="serif text-[26px]">This month</div>
              <ol className="mt-4 space-y-4 text-[15px] leading-relaxed">
                {R.slice(0, 2).map((t, i) => <li key={t.name} className="flex gap-4"><span className="tabular-nums text-faint">{i + 1}</span><span>Find a tool that handles <b className="font-medium">{lc(t.name_en)}</b> and keep track of the hours it gives back.</span></li>)}
                {Y.slice(0, 1).map((t) => <li key={t.name} className="flex gap-4"><span className="tabular-nums text-faint">{Math.min(R.length, 2) + 1}</span><span>Let software draft <b className="font-medium">{lc(t.name_en)}</b>. You edit and sign off.</span></li>)}
                <li className="flex gap-4"><span className="tabular-nums text-faint">{Math.min(R.length, 2) + Math.min(Y.length, 1) + 1}</span><span>Every Friday, write down one result from {G[0] ? <b className="font-medium">{lc(G[0].name_en)}</b> : "work that needed your judgment"}.</span></li>
              </ol>
            </div>
            <div>
              <div className="serif text-[26px]">By month three</div>
              <ol className="mt-4 space-y-4 text-[15px] leading-relaxed">
                {bestF && best.gap.length > 0 && <li className="flex gap-4"><span className="tabular-nums text-faint">1</span><span>Get working knowledge of {best.gap.join(", ")}, the skills {bestF.name_en} postings ask for most.</span></li>}
                {bestF && <li className="flex gap-4"><span className="tabular-nums text-faint">2</span><span>Ask for one project that overlaps with {bestF.name_en} work, so you have something concrete to show.</span></li>}
                {G[0] && <li className="flex gap-4"><span className="tabular-nums text-faint">3</span><span>Take on more of <b className="font-medium">{lc(G[0].name_en)}</b>. It is the part of the job that is hardest to hand off.</span></li>}
                <li className="flex gap-4"><span className="tabular-nums text-faint">4</span><span>Come back, move the sliders again, and compare.</span></li>
              </ol>
            </div>
          </div>
          <div className="mt-12 grid gap-8 text-[13px] leading-relaxed text-mute md:ml-[200px] md:grid-cols-3 md:pl-4">
            {(["R", "Y", "G"] as Level[]).map((l) => (
              <p key={l} className="border-t-2 pt-3" style={{ borderColor: LEVEL[l].color }}><span className="text-ink">{LEVEL[l].name}.</span> {ACTIONS[l]}</p>
            ))}
          </div>
          <button onClick={() => window.print()} className="no-print mt-10 text-[13px] text-mute underline decoration-line underline-offset-4 hover:text-ink md:ml-[216px]">Print or save as PDF</button>
        </section>

      </div>
    </article>
  );
}
