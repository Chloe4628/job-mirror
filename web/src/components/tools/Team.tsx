"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import Chart, { axis, tip } from "../Chart";
import { Seg, selectCls } from "../ui";
import { LEVEL, byId, grouped } from "@/lib/data";

type S = "cautious" | "typical" | "ambitious";
const SC: Record<S, { label: string; r: number; y: number; note: string }> = {
  cautious: { label: "Cautious", r: 0.4, y: 0.1, note: "Off-the-shelf tools on the most routine tasks only." },
  typical: { label: "Typical", r: 0.6, y: 0.2, note: "Automate most routine work, use AI drafts for assisted work." },
  ambitious: { label: "Ambitious", r: 0.8, y: 0.35, note: "Redesign workflows around software, with people reviewing." },
};

export default function Team() {
  const [rows, setRows] = useState([{ role: "cs", n: 12 }, { role: "accountant", n: 4 }, { role: "hr", n: 3 }, { role: "admin", n: 2 }, { role: "sales", n: 10 }]);
  const [s, setS] = useState<S>("typical");
  const sc = SC[s];
  const calc = useMemo(() => rows.map((x) => {
    const r = byId(x.role);
    const fr = (r.mix.R / 100) * sc.r, fy = (r.mix.Y / 100) * sc.y;
    const reds = [...r.tasks].filter((t) => t.level === "R").sort((a, b) => b.prevalence - a.prevalence);
    return { ...x, r, freed: x.n * (fr + fy), fromR: x.n * fr, fromY: x.n * fy, start: reds[0]?.name_en, to: r.transitions[0] ? byId(r.transitions[0].to) : null, value: x.n * (fr + fy) * (r.pay_q[1] ?? 0) * 12 };
  }), [rows, sc]);
  const people = rows.reduce((a, x) => a + x.n, 0);
  const freed = calc.reduce((a, x) => a + x.freed, 0);
  const value = calc.reduce((a, x) => a + x.value, 0);
  const opt = useMemo(() => ({
    grid: { left: 140, right: 40, top: 32, bottom: 8 },
    legend: { top: 0, left: 140, icon: "rect", itemWidth: 10, itemHeight: 8, textStyle: { fontSize: 11, color: "#93a1b3" } },
    tooltip: { trigger: "axis", ...tip, valueFormatter: (v: number) => `${v.toFixed(1)} FTE` },
    xAxis: { type: "value", ...axis, axisLabel: { ...axis.axisLabel, formatter: "{value}" } },
    yAxis: { type: "category", inverse: true, data: calc.map((x) => x.r.name_en), axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: "#e8eef5", fontSize: 12 } },
    series: [
      { name: "Freed from automatable work", type: "bar", stack: "a", barWidth: 14, data: calc.map((x) => +x.fromR.toFixed(2)), itemStyle: { color: LEVEL.R.color } },
      { name: "Freed from assisted work", type: "bar", stack: "a", data: calc.map((x) => +x.fromY.toFixed(2)), itemStyle: { color: LEVEL.Y.color } },
      { name: "Still needed", type: "bar", stack: "a", data: calc.map((x) => +(x.n - x.freed).toFixed(2)), itemStyle: { color: "#2c3c4f" } },
    ],
  }), [calc]);
  const used = new Set(rows.map((r) => r.role));
  return (
    <div className="mx-auto max-w-[1120px] px-6">
      <div className="mt-12 grid gap-12 border-t border-ink pt-8 md:grid-cols-[1fr_1.4fr]">
        <div>
          <div className="eyebrow">Your team</div>
          <div className="mt-3">
            {rows.map((x, i) => (
              <div key={i} className="grid grid-cols-[1fr_80px_24px] items-end gap-4 border-b border-line py-2">
                <select className={selectCls} value={x.role} onChange={(e) => setRows(rows.map((r, j) => (j === i ? { ...r, role: e.target.value } : r)))}>
                  {grouped().map((g) => <optgroup key={g.category} label={g.category}>{g.roles.map((o) => <option key={o.id} value={o.id} disabled={o.id !== x.role && used.has(o.id)}>{o.name_en}</option>)}</optgroup>)}
                </select>
                <input aria-label="Headcount" type="number" min={0} value={x.n} onChange={(e) => setRows(rows.map((r, j) => (j === i ? { ...r, n: Math.max(0, Number(e.target.value) || 0) } : r)))} className="w-full border-b border-ink/70 bg-transparent py-2 text-right text-[16px] tabular-nums outline-none" />
                <button aria-label="Remove" onClick={() => setRows(rows.filter((_, j) => j !== i))} className="pb-2 text-mute hover:text-ink">×</button>
              </div>
            ))}
          </div>
          <button onClick={() => { const next = grouped().flatMap((g) => g.roles).find((r) => !used.has(r.id)); if (next) setRows([...rows, { role: next.id, n: 1 }]); }} className="mt-4 text-[13px] text-mute underline decoration-line underline-offset-4 hover:text-ink">Add a role</button>
          <div className="mt-10 eyebrow">How far you go</div>
          <div className="mt-3"><Seg value={s} onChange={setS} options={(Object.keys(SC) as S[]).map((k) => [k, SC[k].label])} /></div>
          <p className="mt-3 text-[13px] leading-relaxed text-mute">{sc.note} Assumes software takes over {Math.round(sc.r * 100)}% of automatable work and {Math.round(sc.y * 100)}% of assisted work.</p>
        </div>
        <div>
          <div className="grid grid-cols-3 border-y border-line">
            {[
              [`${people}`, "people today"],
              [freed.toFixed(1), "full-time roles of capacity freed"],
              [value >= 1e6 ? `¥${(value / 1e6).toFixed(1)}M` : `¥${Math.round(value / 1e3)}k`, "of yearly payroll that capacity represents"],
            ].map(([v, l], i) => (
              <div key={l} className={`py-6 ${i > 0 ? "border-l border-line pl-6" : "pr-4"}`}>
                <div className="serif text-[44px] leading-none tabular-nums">{v}</div>
                <div className="mt-2 text-[12px] leading-snug text-mute">{l}</div>
              </div>
            ))}
          </div>
          <div className="mt-8"><Chart option={opt} height={Math.max(180, 60 + rows.length * 36)} /></div>
        </div>
      </div>

      <div className="mt-16">
        <h2 className="serif text-[36px] leading-none">Where to start, role by role</h2>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-[14px]">
            <thead>
              <tr className="border-b border-ink text-[11px] uppercase tracking-wider text-faint">
                <th className="py-2 pr-4 font-normal">Role</th><th className="py-2 pr-4 text-right font-normal">People</th><th className="py-2 pr-4 text-right font-normal">Freed</th>
                <th className="py-2 pr-4 font-normal">Automate first</th><th className="py-2 font-normal">Retrain toward</th>
              </tr>
            </thead>
            <tbody>
              {calc.map((x) => (
                <tr key={x.role} className="border-b border-line align-top">
                  <td className="py-3 pr-4"><Link href={`/role/${x.role}/`} className="hover:underline">{x.r.name_en}</Link></td>
                  <td className="py-3 pr-4 text-right tabular-nums">{x.n}</td>
                  <td className="py-3 pr-4 text-right tabular-nums">{x.freed.toFixed(1)}</td>
                  <td className="py-3 pr-4 text-mute">{x.start ?? "Nothing clearly automatable"}</td>
                  <td className="py-3 text-mute">{x.to ? <Link href={`/role/${x.to.id}/`} className="text-ink hover:underline">{x.to.name_en}</Link> : "n/a"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 max-w-[760px] text-[12px] leading-relaxed text-faint">Each role&apos;s task mix comes from what its postings list, weighted by how often each task appears. Payroll uses the role&apos;s median posted pay times twelve.</p>
      </div>
    </div>
  );
}
