"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import MixBar from "../MixBar";
import { Field, selectCls, inputCls } from "../ui";
import { classify } from "@/lib/classify";
import { LEVEL, Level, model, overview, predictPay, grouped, byId } from "@/lib/data";

const EDU_RANK: Record<string, number> = { "不限": 0, "初中及以下": 1, "高中": 2, "中专/中技": 2, "大专": 3, "本科": 4, "硕士": 5, "博士": 6 };
const EXP_RANK: Record<string, number> = { "不限": 0, "1年以下": 1, "1-3年": 2, "3-5年": 3, "5-10年": 4, "10年以上": 5 };
const SAMPLE = `Accountant, finance team of six.
Post daily journal entries and reconcile bank accounts.
Prepare monthly financial statements and management reports.
File VAT and corporate income tax returns.
Review expense claims and invoices.
Work with external auditors during the annual audit.
Requirements: Bachelor's degree, 3+ years of experience, intermediate accounting certificate, strong Excel, Kingdee or Yonyou.`;

const skillRes = overview.skills.map((s) => {
  let re: RegExp | null = null;
  try { re = new RegExp(s.re); } catch {}
  const name = new RegExp(`(^|[^A-Za-z])${s.name.split(/ [/(]/)[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^A-Za-z]|$)`, "i");
  return { s, re, name };
});
const EXTRA: Record<string, RegExp> = {
  acctsw: /kingdee|yonyou|accounting software/i, cpa: /accounting certificate|\bcpa\b|acca/i, tax: /\btax(es)? (return|filing)|\bvat\b|file .*tax/i,
  audit: /\baudit/i, budget: /\bbudget/i, english: /\benglish\b/i, dataan: /data analys/i, office: /\bword\b|office suite/i,
};

export default function Benchmark() {
  const L = model.levels;
  const [p, setP] = useState({ role: "accountant", city: "上海市", edu: "本科", exp: "3-5年", size: "medium" });
  const [pay, setPay] = useState({ lo: 8000, hi: 11000 });
  const [welf, setWelf] = useState<string[]>(["insurance", "weekend", "bonus"]);
  const [jd, setJd] = useState(SAMPLE);
  const set = (k: keyof typeof p) => (e: React.ChangeEvent<HTMLSelectElement>) => setP({ ...p, [k]: e.target.value });
  const role = byId(p.role);
  const m = predictPay(p);
  const offer = (pay.lo + pay.hi) / 2;
  const zone = offer < m.lo ? ["Below the market", "auto", "Most comparable postings offer more. Expect fewer and less experienced applicants."]
    : offer > m.hi ? ["Above the market", "human", "You are in the top quarter for this profile. A good position to be selective."]
    : ["In line with the market", "ink", "Your offer sits within the middle half of comparable postings."];
  const lo = Math.min(m.lo, pay.lo) * 0.85, hi = Math.max(m.hi, pay.hi) * 1.1, pos = (v: number) => `${((v - lo) / (hi - lo)) * 100}%`;
  const er = EDU_RANK[p.edu], xr = EXP_RANK[p.exp];
  const eduLess = er > 0 ? role.edu_cdf[er - 1] : 0, expLess = xr > 0 ? role.exp_cdf[xr - 1] : 0;

  const lines = useMemo(() => jd.split(/\n|[。；;]|(?<=[a-z])\.\s/).map((x) => x.trim()).filter((x) => x.length > 6 && !/^requirements?:/i.test(x) && !/^(任职|岗位)要求/.test(x)), [jd]);
  const graded = useMemo(() => lines.map((t) => ({ t, ...classify(t) })), [lines]);
  const mix = useMemo(() => {
    const c: Record<Level, number> = { R: 0, Y: 0, G: 0 };
    graded.forEach((g) => (c[g.level] += 1));
    const n = graded.length || 1;
    return { R: (c.R / n) * 100, Y: (c.Y / n) * 100, G: (c.G / n) * 100 };
  }, [graded]);
  const found = useMemo(() => new Set(skillRes.filter(({ s, re, name }) => (re && re.test(jd)) || name.test(jd) || EXTRA[s.id]?.test(jd)).map(({ s }) => s.id)), [jd]);
  const GENERIC = new Set(["comm", "recruit", "teamwork", "pressure", "learning", "payroll", "detail", "logic", "mandarin", "labor", "training"]);
  const common = role.skills.filter((s) => s.rate >= 8 && !GENERIC.has(s.id));
  const missing = common.filter((s) => !found.has(s.id)).slice(0, 6);
  const have = common.filter((s) => found.has(s.id));
  const extra = [...found].filter((id) => !role.skills.some((s) => s.id === id)).map((id) => overview.skills.find((s) => s.id === id)!.name).slice(0, 6);

  return (
    <div className="mx-auto max-w-[1120px] px-6">
      <div className="mt-12 grid gap-12 border-t border-ink pt-8 md:grid-cols-[1fr_1.1fr]">
        <div className="space-y-7">
          <div className="grid grid-cols-2 gap-6">
            <Field label="Role">
              <select className={selectCls} value={p.role} onChange={set("role")}>
                {grouped().map((g) => <optgroup key={g.category} label={g.category}>{g.roles.map((x) => <option key={x.id} value={x.id}>{x.name_en}</option>)}</optgroup>)}
              </select>
            </Field>
            <Field label="City"><select className={selectCls} value={p.city} onChange={set("city")}>{L.city.map((c) => <option key={c.id} value={c.id}>{c.en}</option>)}</select></Field>
            <Field label="Education required"><select className={selectCls} value={p.edu} onChange={set("edu")}>{L.edu.map((c) => <option key={c.id} value={c.id}>{c.en}</option>)}</select></Field>
            <Field label="Experience required"><select className={selectCls} value={p.exp} onChange={set("exp")}>{L.exp.map((c) => <option key={c.id} value={c.id}>{c.en}</option>)}</select></Field>
            <Field label="Pay from, CNY / month"><input type="number" step={500} className={inputCls} value={pay.lo} onChange={(e) => setPay({ ...pay, lo: Number(e.target.value) || 0 })} /></Field>
            <Field label="Pay to"><input type="number" step={500} className={inputCls} value={pay.hi} onChange={(e) => setPay({ ...pay, hi: Number(e.target.value) || 0 })} /></Field>
          </div>
          <div>
            <div className="eyebrow">Benefits you offer</div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {role.welfare.map((w) => (
                <button key={w.id} onClick={() => setWelf(welf.includes(w.id) ? welf.filter((x) => x !== w.id) : [...welf, w.id])} className={`border px-2.5 py-1 text-[13px] transition ${welf.includes(w.id) ? "border-ink bg-ink text-paper" : "border-line text-mute hover:border-ink hover:text-ink"}`}>{w.en}</button>
              ))}
            </div>
          </div>
          <Field label="Job description, English or Chinese">
            <textarea value={jd} onChange={(e) => setJd(e.target.value)} rows={10} className="w-full resize-y border border-line bg-paper p-3 text-[14px] leading-relaxed outline-none focus:border-ink" />
          </Field>
        </div>

        <div className="md:border-l md:border-line md:pl-12">
          <div className="eyebrow">Pay</div>
          <div className="serif mt-2 text-[44px] leading-none" style={{ color: zone[1] === "auto" ? "#ff7a66" : zone[1] === "human" ? "#4fd1b0" : undefined }}>{zone[0]}</div>
          <p className="mt-3 text-[14px] leading-relaxed text-mute">{zone[2]} Market middle half for {role.name_en} in {L.city.find((c) => c.id === p.city)?.en}: ¥{m.lo.toLocaleString()} to ¥{m.hi.toLocaleString()}.</p>
          <div className="relative mt-6 h-16 text-[11px] tabular-nums text-mute">
            <div className="absolute top-3 h-[2px] w-full bg-line" />
            <div className="absolute top-[7px] h-[12px] bg-ink/15" style={{ left: pos(m.lo), width: `calc(${pos(m.hi)} - ${pos(m.lo)})` }} />
            <div className="absolute top-[24px] h-[3px] bg-auto" style={{ left: pos(pay.lo), width: `calc(${pos(pay.hi)} - ${pos(pay.lo)})` }} />
            <span className="absolute top-[34px]" style={{ left: pos(pay.lo) }}>Your range</span>
            <span className="absolute -top-3 -translate-x-1/2" style={{ left: pos(m.mid) }}>Market ¥{(m.mid / 1000).toFixed(1)}k</span>
          </div>

          <div className="mt-10 eyebrow">Requirements</div>
          <ul className="mt-3 space-y-2 text-[14px] leading-relaxed">
            <li><span className="tabular-nums font-medium">{Math.round(eduLess)}%</span> <span className="text-mute">of {role.name_en} postings ask for less education than you do.</span></li>
            <li><span className="tabular-nums font-medium">{Math.round(expLess)}%</span> <span className="text-mute">ask for less experience.</span></li>
          </ul>

          <div className="mt-10 eyebrow">Benefits, against other {role.name_en} postings</div>
          <div className="mt-3 grid grid-cols-2 gap-x-6 text-[13px]">
            {role.welfare.map((w) => (
              <div key={w.id} className="flex justify-between border-b border-line py-1.5">
                <span className={welf.includes(w.id) ? "" : w.rate >= 30 ? "text-auto" : "text-faint"}>{welf.includes(w.id) ? "✓ " : ""}{w.en}</span>
                <span className="tabular-nums text-mute">{Math.round(w.rate)}%</span>
              </div>
            ))}
          </div>
          <p className="mt-2 text-[12px] text-faint">Red: offered by at least 30% of competing postings and missing from yours.</p>

          <div className="mt-10 eyebrow">Skills</div>
          <p className="mt-3 text-[14px] leading-relaxed"><span className="text-mute">You ask for </span>{have.length ? have.map((s) => s.name).join(", ") : "none of the common ones"}.</p>
          {missing.length > 0 && <p className="mt-2 text-[14px] leading-relaxed"><span className="text-mute">Common in other postings, missing from yours: </span>{missing.map((s) => `${s.name} (${Math.round(s.rate)}%)`).join(", ")}.</p>}
          {extra.length > 0 && <p className="mt-2 text-[14px] leading-relaxed"><span className="text-mute">Unusual for this role: </span>{extra.join(", ")}.</p>}

          <div className="mt-10 eyebrow">The work in your description</div>
          <div className="mt-3"><MixBar mix={mix} legend height={6} /></div>
          <div className="mt-2 text-[12px] text-mute">Typical {role.name_en} posting</div>
          <div className="mt-1"><MixBar mix={role.mix} height={3} /></div>
          <ul className="mt-5 space-y-1.5 text-[13px]">
            {graded.map((g, i) => (
              <li key={i} className="flex gap-3"><i className="mt-[6px] inline-block h-[7px] w-[7px] shrink-0" style={{ background: LEVEL[g.level].color }} /><span>{g.t}{g.reasons.length > 0 && <span className="text-faint"> · {g.reasons[0]}</span>}</span></li>
            ))}
          </ul>
          <p className="mt-8 text-[13px] text-mute">See the full picture in the <Link href={`/role/${p.role}/`} className="text-ink underline decoration-line underline-offset-4">{role.name_en} report</Link>.</p>
        </div>
      </div>
    </div>
  );
}
