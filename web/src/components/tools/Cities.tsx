"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import Chart, { tip } from "../Chart";
import { Seg } from "../ui";
import { overview, byId, City } from "@/lib/data";

type M = "median" | "ai" | "bach";
const MS: Record<M, { label: string; fmt: (v: number) => string; lo: string; hi: string }> = {
  median: { label: "Median pay", fmt: (v) => `¥${v.toLocaleString()}`, lo: "#1c2a38", hi: "#58b8ff" },
  ai: { label: "AI mentions", fmt: (v) => `${v}%`, lo: "#1c2a38", hi: "#ff7a66" },
  bach: { label: "Degree asked", fmt: (v) => `${v}%`, lo: "#1c2a38", hi: "#4fd1b0" },
};

export default function Cities() {
  const [m, setM] = useState<M>("median");
  const [sel, setSel] = useState<string>("北京市");
  const C = overview.cities;
  const vals = C.map((c) => c[m]);
  const opt = useMemo(() => ({
    grid: { left: 8, right: 8, top: 8, bottom: 8 },
    xAxis: { type: "value", min: 85, max: 129, show: false },
    yAxis: { type: "value", min: 17, max: 47, show: false },
    tooltip: { ...tip, formatter: (p: { data: { c: City } }) => { const c = p.data.c; return `<b>${c.en}</b><br/>${c.share}% of postings<br/>Median pay ¥${c.median.toLocaleString()}<br/>AI mentions ${c.ai}%<br/>Degree asked ${c.bach}%`; } },
    visualMap: { show: false, dimension: 2, min: Math.min(...vals), max: Math.max(...vals), inRange: { color: [MS[m].lo, MS[m].hi] } },
    series: [{
      type: "scatter",
      data: C.map((c, i) => ({ id: c.id, c, value: [c.lon, c.lat, c[m]], label: { show: i < 16 || c.id === sel }, itemStyle: { borderColor: c.id === sel ? "#e8eef5" : "rgba(232,238,245,0.25)", borderWidth: c.id === sel ? 2 : 0.6 } })),
      symbolSize: (v: number[], p: { data: { c: City } }) => 5 + Math.sqrt(p.data.c.n) / 4.2,
      labelLayout: { hideOverlap: true },
      label: { position: "right", fontSize: 11, color: "#e8eef5", formatter: (p: { data: { c: City } }) => p.data.c.en },
      emphasis: { scale: 1.08 }, cursor: "pointer",
    }],
  }), [C, m, vals, sel]);
  const c = C.find((x) => x.id === sel)!;
  const rank = [...C].sort((a, b) => b[m] - a[m]);
  return (
    <div className="mx-auto max-w-[1120px] px-6">
      <div className="mt-12 flex flex-wrap items-center justify-between gap-4">
        <Seg value={m} onChange={setM} options={(Object.keys(MS) as M[]).map((k) => [k, MS[k].label])} />
        <span className="flex items-center gap-2 text-[12px] text-mute">
          {MS[m].fmt(Math.min(...vals))}
          <i className="inline-block h-[6px] w-28" style={{ background: `linear-gradient(90deg, ${MS[m].lo}, ${MS[m].hi})` }} />
          {MS[m].fmt(Math.max(...vals))}
        </span>
      </div>
      <div className="mt-6 grid gap-10 border-t border-ink pt-6 md:grid-cols-[2.2fr_1fr]">
        <div className="bg-sand/50">
          <Chart option={opt} height={660} onClick={(p) => { const d = p.data as { id?: string }; if (d?.id) setSel(d.id); }} />
        </div>
        <div>
          <div className="eyebrow">Selected city</div>
          <div className="serif mt-2 text-[52px] leading-none">{c.en}</div>
          <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 text-[13px]">
            <div><dt className="text-mute">Share of postings</dt><dd className="serif mt-1 text-[30px] leading-none tabular-nums">{c.share}%</dd></div>
            <div><dt className="text-mute">Median pay</dt><dd className="serif mt-1 text-[30px] leading-none tabular-nums">¥{c.median.toLocaleString()}</dd></div>
            <div><dt className="text-mute">AI mentions</dt><dd className="serif mt-1 text-[30px] leading-none tabular-nums">{c.ai}%</dd></div>
            <div><dt className="text-mute">Degree asked</dt><dd className="serif mt-1 text-[30px] leading-none tabular-nums">{c.bach}%</dd></div>
          </dl>
          <div className="mt-6 text-[13px] text-mute">Most posted roles: {c.top.map((t, i) => <span key={t}>{i > 0 && ", "}<Link href={`/role/${t}/`} className="text-ink hover:underline">{byId(t).name_en}</Link></span>)}</div>
          <div className="mt-10 eyebrow">Ranked by {MS[m].label.toLowerCase()}</div>
          <ol className="mt-2 max-h-[300px] overflow-y-auto pr-2 text-[13px]">
            {rank.map((x, i) => (
              <li key={x.id}>
                <button onClick={() => setSel(x.id)} className={`flex w-full justify-between border-b border-line py-1.5 text-left hover:bg-sand ${x.id === sel ? "font-medium" : ""}`}>
                  <span><span className="mr-3 inline-block w-5 tabular-nums text-faint">{i + 1}</span>{x.en}</span><span className="tabular-nums text-mute">{MS[m].fmt(x[m])}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
