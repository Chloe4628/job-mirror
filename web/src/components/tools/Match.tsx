"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import MixBar from "../MixBar";
import { Field, Seg, selectCls } from "../ui";
import { model, overview, predictPay, roles } from "@/lib/data";

const EDU_RANK: Record<string, number> = { "初中及以下": 1, "高中": 2, "中专/中技": 2, "大专": 3, "本科": 4, "硕士": 5, "博士": 6 };
const EXP_OPTS: [string, string, number][] = [["1年以下", "None yet", 1], ["1-3年", "1 to 3 years", 2], ["3-5年", "3 to 5 years", 3], ["5-10年", "5 to 10 years", 4], ["10年以上", "Over 10 years", 5]];
const GENERIC = new Set(["comm", "recruit", "teamwork", "pressure", "learning", "payroll", "detail", "logic", "mandarin", "labor", "training", "office"]);
type W = "balanced" | "pay" | "secure";
const WEIGHTS: Record<W, [number, number, number, number]> = { balanced: [0.3, 0.25, 0.25, 0.2], pay: [0.25, 0.2, 0.4, 0.15], secure: [0.25, 0.2, 0.15, 0.4] };

export default function Match() {
  const [edu, setEdu] = useState("大专");
  const [exp, setExp] = useState("1-3年");
  const [city, setCity] = useState("广州市");
  const [w, setW] = useState<W>("balanced");
  const [mine, setMine] = useState<string[]>(["excel", "english"]);
  const pool = useMemo(() => overview.skills.filter((s) => !GENERIC.has(s.id)).slice(0, 42).sort((a, b) => a.group.localeCompare(b.group)), []);
  const toggle = (id: string) => setMine(mine.includes(id) ? mine.filter((x) => x !== id) : [...mine, id]);

  const ranked = useMemo(() => {
    const er = EDU_RANK[edu] ?? 0, xr = EXP_OPTS.find((e) => e[0] === exp)![2];
    const base = roles.map((r) => {
      const access = ((r.edu_cdf[er] ?? 100) * (r.exp_cdf[xr] ?? 100)) / 100;
      const hard = r.skills.filter((s) => !GENERIC.has(s.id)).slice(0, 8);
      const tot = hard.reduce((a, s) => a + s.rate, 0) || 1;
      const skill = (hard.filter((s) => mine.includes(s.id)).reduce((a, s) => a + s.rate, 0) / tot) * 100;
      const pay = predictPay({ role: r.id, city, edu, exp, size: "" }).mid;
      return { r, access, skill, pay, safe: 100 - r.mix.R, missing: hard.filter((s) => !mine.includes(s.id)).slice(0, 3).map((s) => s.name) };
    });
    const norm = (k: "pay" | "safe") => { const v = base.map((b) => b[k]); const lo = Math.min(...v), hi = Math.max(...v); return (x: number) => ((x - lo) / (hi - lo || 1)) * 100; };
    const np = norm("pay"), ns = norm("safe");
    const [a, b, c, d] = WEIGHTS[w];
    return base.map((x) => ({ ...x, score: a * x.access + b * x.skill + c * np(x.pay) + d * ns(x.safe) })).sort((p, q) => q.score - p.score);
  }, [edu, exp, city, w, mine]);
  const best = ranked[0].score;

  return (
    <div className="mx-auto max-w-[1120px] px-6">
      <div className="mt-12 grid gap-8 border-t border-ink pt-8 md:grid-cols-4">
        <Field label="Education"><select className={selectCls} value={edu} onChange={(e) => setEdu(e.target.value)}>{model.levels.edu.filter((x) => x.id !== "不限").map((x) => <option key={x.id} value={x.id}>{x.en}</option>)}</select></Field>
        <Field label="Experience"><select className={selectCls} value={exp} onChange={(e) => setExp(e.target.value)}>{EXP_OPTS.map(([id, en]) => <option key={id} value={id}>{en}</option>)}</select></Field>
        <Field label="City"><select className={selectCls} value={city} onChange={(e) => setCity(e.target.value)}>{model.levels.city.map((x) => <option key={x.id} value={x.id}>{x.en}</option>)}</select></Field>
        <Field label="What matters most"><div className="pt-1"><Seg value={w} onChange={setW} options={[["balanced", "Balance"], ["pay", "Pay"], ["secure", "Security"]]} /></div></Field>
      </div>
      <div className="mt-8 border-b border-line pb-8">
        <div className="eyebrow">Skills you have <span className="normal-case tracking-normal text-faint">· {mine.length} picked</span></div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {pool.map((s) => (
            <button key={s.id} onClick={() => toggle(s.id)} className={`border px-2.5 py-1 text-[13px] transition ${mine.includes(s.id) ? "border-ink bg-ink text-paper" : "border-line text-mute hover:border-ink hover:text-ink"}`}>{s.name}</button>
          ))}
        </div>
      </div>

      <div className="mt-12">
        <div className="hidden grid-cols-[40px_1.3fr_1fr_90px_90px_100px_110px] gap-6 border-b border-ink pb-3 text-[11px] uppercase tracking-wider text-faint md:grid">
          <span /> <span>Role</span><span>Fit</span><span className="text-right">You qualify</span><span className="text-right">Skills</span><span className="text-right">Pay</span><span>Task mix</span>
        </div>
        {ranked.map((x, i) => (
          <Link key={x.r.id} href={`/role/${x.r.id}/`} className={`group grid grid-cols-[32px_1fr_auto] items-center gap-4 border-b border-line py-5 md:grid-cols-[40px_1.3fr_1fr_90px_90px_100px_110px] md:gap-6 ${i >= 6 ? "opacity-60 hover:opacity-100" : ""}`}>
            <span className="serif text-[22px] tabular-nums text-faint">{i + 1}</span>
            <div>
              <div className="text-[17px] font-medium group-hover:underline group-hover:decoration-line group-hover:underline-offset-4">{x.r.name_en}</div>
              <div className="mt-0.5 text-[12px] text-mute">{x.missing.length ? `Worth adding: ${x.missing.join(", ")}` : "You cover its core skills"}</div>
            </div>
            <div className="hidden md:block"><div className="h-[3px] bg-line"><div className="h-[3px] bg-ink" style={{ width: `${(x.score / best) * 100}%` }} /></div></div>
            <span className="text-right text-[14px] tabular-nums md:block">{Math.round(x.access)}%</span>
            <span className="hidden text-right text-[14px] tabular-nums md:block">{Math.round(x.skill)}%</span>
            <span className="hidden text-right text-[14px] tabular-nums md:block">¥{(x.pay / 1000).toFixed(1)}k</span>
            <div className="hidden md:block"><MixBar mix={x.r.mix} /></div>
          </Link>
        ))}
        <p className="mt-6 max-w-[760px] text-[12px] leading-relaxed text-faint">
          You qualify: share of postings since 2024 whose education and experience requirements you meet. Skills: how much of the role&apos;s most requested hard skills you cover, weighted by how often they are asked for. Pay comes from the pay calculator for your city and background.
        </p>
      </div>
    </div>
  );
}
