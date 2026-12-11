"use client";
import { useMemo, useState } from "react";
import Chart, { axis, tip } from "../Chart";
import { Seg } from "../ui";
import { overview, CAT_COLOR, keys } from "@/lib/data";

type M = "median" | "ai" | "bach" | "entry";
const METRIC: Record<M, { label: string; note: string; fmt: (v: number) => string }> = {
  median: { label: "Median pay", note: "Median of the posted monthly range, all postings.", fmt: (v) => `¥${(v / 1000).toFixed(1)}k` },
  ai: { label: "AI mentions", note: "Share of descriptions naming AI tools or models.", fmt: (v) => `${v}%` },
  bach: { label: "Degree asked", note: "Share of postings that ask for a bachelor's degree or higher.", fmt: (v) => `${v}%` },
  entry: { label: "Open to beginners", note: "Share of postings that ask for no experience or under one year.", fmt: (v) => `${v}%` },
};

export default function Pulse() {
  const [m, setM] = useState<M>("ai");
  const P = overview.pulse;
  const last = P[P.length - 1], yearAgo = P.find((p) => p.m === `${Number(last.m.slice(0, 4)) - 1}${last.m.slice(4)}`);
  const line = useMemo(() => ({
    grid: { left: 48, right: 16, top: 24, bottom: 32 },
    tooltip: { trigger: "axis", ...tip, valueFormatter: (v: number) => (v == null ? "n/a" : METRIC[m].fmt(v)) },
    xAxis: { type: "category", data: P.map((p) => p.m), boundaryGap: false, ...axis, splitLine: { show: false }, axisLabel: { ...axis.axisLabel, interval: 11, formatter: (v: string) => v.slice(0, 4) } },
    yAxis: { type: "value", scale: true, ...axis, axisLine: { show: false }, axisLabel: { ...axis.axisLabel, formatter: (v: number) => METRIC[m].fmt(v) } },
    series: [{ name: METRIC[m].label, type: "line", symbol: "none", smooth: 0.2, connectNulls: true, data: P.map((p) => p[m]), lineStyle: { color: "#e8eef5", width: 1.6 }, areaStyle: { color: "rgba(232,238,245,0.04)" } }],
  }), [m, P]);
  const ys = keys(overview.cat_share["Finance"]);
  const cats = overview.categories;
  const stack = useMemo(() => ({
    grid: { left: 40, right: 16, top: 56, bottom: 28 },
    legend: { top: 0, left: 0, icon: "rect", itemWidth: 10, itemHeight: 8, textStyle: { fontSize: 11, color: "#93a1b3" } },
    tooltip: { trigger: "axis", ...tip, valueFormatter: (v: number) => `${v} per 100` },
    xAxis: { type: "category", data: ys.map((y) => (y === "2026" ? "2026 Q1" : y)), ...axis, splitLine: { show: false } },
    yAxis: { type: "value", ...axis, axisLine: { show: false } },
    series: cats.map((c) => ({ name: c, type: "bar", stack: "s", barWidth: 26, data: ys.map((y) => overview.cat_share[c][y]), itemStyle: { color: CAT_COLOR[c] } })),
  }), [cats, ys]);
  const ind = overview.industries;
  return (
    <div className="mx-auto max-w-[1120px] px-6">
      <div className="mt-14 grid grid-cols-2 border-y border-line md:grid-cols-4">
        {(Object.keys(METRIC) as M[]).map((k, i) => (
          <button key={k} onClick={() => setM(k)} className={`py-6 pr-4 text-left transition ${i > 0 ? "md:border-l md:border-line md:pl-6" : ""} ${i % 2 === 1 ? "border-l border-line pl-6" : ""} ${m === k ? "" : "opacity-50 hover:opacity-100"}`}>
            <div className="eyebrow">{METRIC[k].label}</div>
            <div className="serif mt-2 text-[40px] leading-none tabular-nums">{last[k] == null ? "n/a" : METRIC[k].fmt(last[k] as number)}</div>
            <div className="mt-2 text-[12px] text-mute">
              {yearAgo && yearAgo[k] != null && last[k] != null ? `${METRIC[k].fmt(yearAgo[k] as number)} a year earlier` : last.m}
            </div>
          </button>
        ))}
      </div>
      <div className="mt-10">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <div className="eyebrow">{METRIC[m].label}, monthly, {P[0].m} to {last.m}</div>
          <Seg value={m} onChange={setM} options={(Object.keys(METRIC) as M[]).map((k) => [k, METRIC[k].label])} />
        </div>
        <Chart option={line} height={340} />
        <p className="text-[12px] text-faint">{METRIC[m].note}</p>
      </div>

      <div className="mt-24 grid gap-16 md:grid-cols-[1fr_1.1fr]">
        <div>
          <h2 className="serif text-[36px] leading-tight">Which fields are hiring</h2>
          <p className="mt-3 text-[14px] leading-relaxed text-mute">Postings in each of our seven fields, per hundred postings overall. The rest of the market sits outside these twenty roles. Operations has grown fastest since 2022.</p>
          <div className="mt-6"><Chart option={stack} height={340} /></div>
        </div>
        <div>
          <h2 className="serif text-[36px] leading-tight">Industries and AI</h2>
          <p className="mt-3 text-[14px] leading-relaxed text-mute">Share of postings since 2024, median pay, and how often descriptions mention AI, by year.</p>
          <table className="mt-6 w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-ink text-[11px] uppercase tracking-wider text-faint">
                <th className="py-2 pr-2 font-normal">Industry</th><th className="py-2 pr-2 text-right font-normal">Share</th><th className="py-2 pr-2 text-right font-normal">Pay</th>
                {["2023", "2024", "2025", "2026"].map((y) => <th key={y} className="py-2 pl-2 text-right font-normal">{y.slice(2)}</th>)}
              </tr>
            </thead>
            <tbody>
              {ind.map((r) => {
                const mx = Math.max(...ind.map((x) => x.ai_y["2026"] ?? 0));
                return (
                  <tr key={r.id} className="border-b border-line">
                    <td className="py-2 pr-2">{r.en}</td>
                    <td className="py-2 pr-2 text-right tabular-nums text-mute">{r.share}%</td>
                    <td className="py-2 pr-2 text-right tabular-nums text-mute">{(r.median / 1000).toFixed(1)}k</td>
                    {["2023", "2024", "2025", "2026"].map((y) => (
                      <td key={y} className="py-2 pl-2 text-right tabular-nums" style={{ background: `rgba(255,122,102,${Math.min(0.5, (r.ai_y[y] ?? 0) / mx / 2)})` }}>{r.ai_y[y] ?? ""}</td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="mt-3 text-[12px] text-faint">Last four columns: percent of descriptions that mention AI. 2026 covers January to March.</p>
        </div>
      </div>
    </div>
  );
}
