"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Chart, { axis, tip } from "../Chart";
import { Seg } from "../ui";
import { overview, CAT_COLOR, CATEGORY_ORDER } from "@/lib/data";

type X = "auto" | "ai" | "growth";
const XS: Record<X, { label: string; axis: string; fmt: (v: number) => string }> = {
  auto: { label: "Automatable work", axis: "Share of tasks that are automatable", fmt: (v) => `${Math.round(v)}%` },
  ai: { label: "AI in postings", axis: "Postings that mention AI, 2025", fmt: (v) => `${v}%` },
  growth: { label: "Demand change", axis: "Change in share of postings, 2023 to 2025", fmt: (v) => `${v > 0 ? "+" : ""}${Math.round(v)}%` },
};

const LABEL_POS: Record<string, string> = { qc: "top", newmedia: "left", accountant: "left" };

export default function RoleMap() {
  const [x, setX] = useState<X>("auto");
  const router = useRouter();
  const R = overview.roles;
  const opt = useMemo(() => ({
    grid: { left: 64, right: 24, top: 56, bottom: 56 },
    legend: { top: 0, left: 0, icon: "circle", itemWidth: 8, itemHeight: 8, textStyle: { fontSize: 11, color: "#93a1b3" } },
    tooltip: {
      ...tip, formatter: (p: { data: { value: number[]; name: string; n: number } }) =>
        `<b>${p.data.name}</b><br/>Median pay ¥${p.data.value[1].toLocaleString()}<br/>${XS[x].label}: ${XS[x].fmt(p.data.value[0])}<br/>${p.data.n.toLocaleString()} postings since 2024`,
    },
    xAxis: { type: "value", name: XS[x].axis, nameLocation: "middle", nameGap: 32, scale: x !== "auto", ...axis, axisLabel: { ...axis.axisLabel, formatter: (v: number) => XS[x].fmt(v) } },
    yAxis: { type: "value", name: "Median monthly pay", nameLocation: "middle", nameGap: 48, scale: true, ...axis, axisLine: { show: false }, axisLabel: { ...axis.axisLabel, formatter: (v: number) => `¥${v / 1000}k` } },
    series: CATEGORY_ORDER.map((c) => ({
      name: c, type: "scatter",
      data: R.filter((r) => r.category === c).map((r) => ({ id: r.id, name: r.name_en, n: r.n, label: { position: LABEL_POS[r.id] ?? "right" }, value: [x === "auto" ? r.auto : x === "ai" ? r.ai : r.growth ?? 0, r.median] })),
      symbolSize: (_: number[], p: { data: { n: number } }) => 8 + Math.sqrt(p.data.n) / 4.5,
      itemStyle: { color: CAT_COLOR[c], opacity: 0.85, borderColor: "#0a0e13", borderWidth: 1 },
      label: { show: true, position: "right", formatter: "{b}", fontSize: 11, color: "#e8eef5" },
      emphasis: { scale: 1.1, label: { fontWeight: 600 } }, cursor: "pointer",
      labelLayout: { moveOverlap: "shiftY" },
    })),
  }), [x, R]);
  return (
    <div className="mx-auto max-w-[1120px] px-6">
      <div className="mt-12 flex flex-wrap items-center justify-between gap-4">
        <Seg value={x} onChange={setX} options={(Object.keys(XS) as X[]).map((k) => [k, XS[k].label])} />
        <span className="text-[12px] text-faint">Bubble size is postings since 2024. Click a role to open its report.</span>
      </div>
      <div className="mt-6 border-t border-ink pt-6">
        <Chart option={opt} height={560} onClick={(p) => { const d = p.data as { id?: string }; if (d?.id) router.push(`/role/${d.id}/`); }} />
      </div>
      <div className="mt-16 grid gap-10 md:grid-cols-3">
        {[
          ["Top left", "Well paid and mostly human. Engineers, developers and product managers sit here."],
          ["Bottom right", "Lower pay and the most routine work. Customer service, cashiers and graphic design are the clearest cases."],
          ["Watch the middle", "Social media, engineering and purchasing have the largest assisted share. Software drafts, people sign off."],
        ].map(([t, d]) => (
          <div key={t} className="border-t border-line pt-4"><div className="text-[15px] font-medium">{t}</div><p className="mt-2 text-[14px] leading-relaxed text-mute">{d}</p></div>
        ))}
      </div>
    </div>
  );
}
