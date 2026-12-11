"use client";
import Chart, { axis, tip } from "./Chart";
import { overview, keys } from "@/lib/data";

export function AiChart() {
  const ai = overview.ai_rate;
  const ys = keys(ai);
  return (
    <Chart
      height={260}
      option={{
        grid: { left: 36, right: 8, top: 24, bottom: 28 },
        tooltip: { trigger: "axis", valueFormatter: (v: number) => `${v}%`, ...tip },
        xAxis: { type: "category", data: ys.map((y) => (y === "2026" ? "2026 Q1" : y)), ...axis, splitLine: { show: false } },
        yAxis: { type: "value", ...axis, axisLine: { show: false }, axisLabel: { ...axis.axisLabel, formatter: "{value}%" } },
        series: [{
          type: "bar", barWidth: 22, data: ys.map((y, i) => ({ value: ai[y], itemStyle: { color: i === ys.length - 1 ? "#1d1d1f" : "#cfcabe" } })),
          label: { show: true, position: "top", color: "#1d1d1f", fontSize: 11, formatter: "{c}%" },
        }],
      }}
    />
  );
}

export function PremiumChart() {
  const st = overview.premium.steps;
  return (
    <Chart
      height={250}
      option={{
        grid: { left: 210, right: 60, top: 8, bottom: 8 },
        xAxis: { type: "value", show: false, max: 50 },
        yAxis: { type: "category", inverse: true, data: st.map((s) => s.label), axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: "#1d1d1f", fontSize: 12 } },
        series: [{
          type: "bar", barWidth: 16,
          data: st.map((s, i) => ({ value: s.pct, itemStyle: { color: i === st.length - 1 ? "#1d1d1f" : "#cfcabe" } })),
          label: { show: true, position: "right", formatter: "+{c}%", color: "#1d1d1f", fontSize: 12 },
        }],
      }}
    />
  );
}
