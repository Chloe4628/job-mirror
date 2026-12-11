"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import Chart, { axis, tip } from "../Chart";
import { Seg } from "../ui";
import { overview, byId, keys } from "@/lib/data";

type S = "growth" | "premium" | "now";
const GROUP_COLOR: Record<string, string> = {
  AI: "#ff7a66", Programming: "#58b8ff", Data: "#8fd3ff", "Office & tools": "#7b8a9c", Finance: "#9aa7ff", Design: "#e58fd0",
  Marketing: "#f2c14e", "Soft skills": "#6b7a8c", Operations: "#4fd1b0", Languages: "#9ad17a", People: "#f5d27a",
  Education: "#c9b27a", Engineering: "#2fae8e", Management: "#8a96a8", Sales: "#ff9e8a",
};
const color = (g: string) => GROUP_COLOR[g] ?? "#5d6b7c";

export default function Skills() {
  const groups = ["All", ...Array.from(new Set(overview.skills.map((s) => s.group)))];
  const [g, setG] = useState("All");
  const [sort, setSort] = useState<S>("growth");
  const [pick, setPick] = useState("ai");
  const [all, setAll] = useState(false);
  const list = overview.skills.filter((s) => g === "All" || s.group === g);
  const pts = list.filter((s) => s.growth != null && s.premium != null);
  const opt = useMemo(() => ({
    grid: { left: 56, right: 24, top: 24, bottom: 56 },
    tooltip: { ...tip, formatter: (p: { data: { name: string; value: number[]; n: number } }) => `<b>${p.data.name}</b><br/>Spread ×${p.data.value[0]} since 2023<br/>Pay premium ${p.data.value[1] > 0 ? "+" : ""}${p.data.value[1]}% within role` },
    xAxis: { type: "log", name: "How much more often it appears, 2026 vs 2023", nameLocation: "middle", nameGap: 32, min: 0.4, max: 5, ...axis, axisLabel: { ...axis.axisLabel, formatter: (v: number) => `×${v}` } },
    yAxis: { type: "value", name: "Pay premium within the same role", nameLocation: "middle", nameGap: 40, ...axis, axisLine: { show: false }, axisLabel: { ...axis.axisLabel, formatter: "{value}%" } },
    series: [{
      type: "scatter",
      data: pts.map((s) => ({ id: s.id, name: s.name, n: s.n, value: [s.growth, s.premium], itemStyle: { color: color(s.group), opacity: s.id === pick ? 1 : 0.75, borderColor: s.id === pick ? "#e8eef5" : "#0a0e13", borderWidth: s.id === pick ? 2 : 1 } })),
      symbolSize: (_: number[], p: { data: { n: number } }) => 6 + Math.sqrt(p.data.n) / 12,
      label: { show: true, position: "right", fontSize: 10, color: "#93a1b3", formatter: (p: { data: { n: number; name: string; id: string } }) => (p.data.n > 6000 || p.data.id === pick || pts.length < 25 ? p.data.name : "") },
      markLine: { silent: true, symbol: "none", lineStyle: { color: "#2a3646", type: "dashed" }, label: { show: false }, data: [{ xAxis: 1 }, { yAxis: 0 }] },
    }],
  }), [pts, pick]);
  const rows = [...list].sort((a, b) => (sort === "growth" ? (b.growth ?? 0) - (a.growth ?? 0) : sort === "premium" ? (b.premium ?? -99) - (a.premium ?? -99) : (b.rate["2026"] ?? 0) - (a.rate["2026"] ?? 0)));
  const sk = overview.skills.find((s) => s.id === pick)!;
  const ys = keys(sk.rate);
  const line = useMemo(() => ({
    grid: { left: 36, right: 8, top: 16, bottom: 24 },
    tooltip: { trigger: "axis", ...tip, valueFormatter: (v: number) => `${v}%` },
    xAxis: { type: "category", data: ys, boundaryGap: false, ...axis, splitLine: { show: false } },
    yAxis: { type: "value", ...axis, axisLine: { show: false }, axisLabel: { ...axis.axisLabel, formatter: "{value}%" } },
    series: [{ type: "line", symbol: "circle", symbolSize: 5, data: ys.map((y) => sk.rate[y]), lineStyle: { color: color(sk.group), width: 1.8 }, itemStyle: { color: color(sk.group) } }],
  }), [sk, ys]);
  return (
    <div className="mx-auto max-w-[1120px] px-6">
      <div className="mt-12 flex flex-wrap gap-4"><Seg value={g} onChange={setG} options={groups.map((x) => [x, x])} /></div>
      <div className="mt-6 grid gap-12 border-t border-ink pt-6 md:grid-cols-[1.6fr_1fr]">
        <div>
          <Chart option={opt} height={520} onClick={(p) => { const d = p.data as { id?: string }; if (d?.id) setPick(d.id); }} />
          <p className="text-[12px] text-faint">Top right: spreading fast and paying more. Premium compares postings in the same role, with and without the skill, since 2024.</p>
        </div>
        <div className="md:border-l md:border-line md:pl-10">
          <div className="eyebrow">{sk.group}</div>
          <div className="serif mt-2 text-[44px] leading-none">{sk.name}</div>
          <dl className="mt-6 grid grid-cols-3 gap-4 text-[13px]">
            <div><dt className="text-mute">In 2026</dt><dd className="serif mt-1 text-[28px] leading-none tabular-nums">{sk.rate["2026"]}%</dd></div>
            <div><dt className="text-mute">Since 2023</dt><dd className="serif mt-1 text-[28px] leading-none tabular-nums">{sk.growth ? `×${sk.growth}` : "new"}</dd></div>
            <div><dt className="text-mute">Premium</dt><dd className="serif mt-1 text-[28px] leading-none tabular-nums">{sk.premium == null ? "n/a" : `${sk.premium > 0 ? "+" : ""}${Math.round(sk.premium)}%`}</dd></div>
          </dl>
          <div className="mt-6 eyebrow">Share of postings that name it</div>
          <Chart option={line} height={160} />
          <div className="mt-4 eyebrow">Roles that ask for it most</div>
          <ul className="mt-2 text-[14px]">
            {sk.roles.map((r) => (
              <li key={r.id} className="flex justify-between border-b border-line py-1.5"><Link href={`/role/${r.id}/`} className="hover:underline">{byId(r.id).name_en}</Link><span className="tabular-nums text-mute">{r.rate}% of its postings</span></li>
            ))}
          </ul>
        </div>
      </div>
      <div className="mt-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="serif text-[36px] leading-none">All {list.length} skills</h2>
          <Seg value={sort} onChange={setSort} options={[["growth", "Fastest spreading"], ["premium", "Highest premium"], ["now", "Most common"]]} />
        </div>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-[14px]">
            <thead>
              <tr className="border-b border-ink text-[11px] uppercase tracking-wider text-faint">
                <th className="py-2 pr-4 font-normal">Skill</th><th className="py-2 pr-4 font-normal">Group</th><th className="py-2 pr-4 text-right font-normal">In 2026</th>
                <th className="py-2 pr-4 text-right font-normal">Since 2023</th><th className="py-2 pr-4 text-right font-normal">Premium</th><th className="py-2 text-right font-normal">Median pay</th>
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, all ? rows.length : 20).map((s) => (
                <tr key={s.id} onClick={() => { setPick(s.id); window.scrollTo({ top: 0, behavior: "smooth" }); }} className={`cursor-pointer border-b border-line hover:bg-sand ${s.id === pick ? "bg-sand" : ""}`}>
                  <td className="py-2 pr-4"><i className="mr-2 inline-block h-[7px] w-[7px] rounded-full" style={{ background: color(s.group) }} />{s.name}</td>
                  <td className="py-2 pr-4 text-mute">{s.group}</td>
                  <td className="py-2 pr-4 text-right tabular-nums">{s.rate["2026"]}%</td>
                  <td className="py-2 pr-4 text-right tabular-nums">{s.growth ? `×${s.growth}` : <span className="text-faint">new</span>}</td>
                  <td className="py-2 pr-4 text-right tabular-nums">{s.premium == null ? <span className="text-faint">n/a</span> : `${s.premium > 0 ? "+" : ""}${Math.round(s.premium)}%`}</td>
                  <td className="py-2 text-right tabular-nums text-mute">¥{s.median.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows.length > 20 && <button onClick={() => setAll(!all)} className="mt-4 text-[13px] text-mute underline decoration-line underline-offset-4 hover:text-ink">{all ? "Show fewer" : `Show all ${rows.length}`}</button>}
      </div>
    </div>
  );
}
