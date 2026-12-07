"use client";
import Chart, { axis } from "./Chart";
import { data, families, years } from "@/lib/data";

export function AiChart() {
  const ai = data.overview.ai_rate;
  const ys = years(ai).filter((y) => Number(y) >= 2021);
  return (
    <Chart
      height={260}
      option={{
        grid: { left: 36, right: 8, top: 24, bottom: 28 },
        tooltip: { trigger: "axis", valueFormatter: (v: number) => `${v}%` },
        xAxis: { type: "category", data: ys, ...axis, splitLine: { show: false } },
        yAxis: { type: "value", ...axis, axisLine: { show: false }, axisLabel: { ...axis.axisLabel, formatter: "{value}%" } },
        series: [{
          type: "bar", barWidth: 22, data: ys.map((y, i) => ({ value: ai[y], itemStyle: { color: i === ys.length - 1 ? "#1d1d1f" : "#cfcabe" } })),
          label: { show: true, position: "top", color: "#1d1d1f", fontSize: 11, formatter: "{c}%" },
        }],
      }}
    />
  );
}

export function ShareChart() {
  const pick: [string, string][] = [["cs", "#c4553a"], ["designer", "#c99a3b"], ["dev", "#8e8e93"], ["trade", "#4c7a64"]];
  const ys = years(families[0].trend);
  return (
    <Chart
      height={260}
      option={{
        grid: { left: 36, right: 12, top: 44, bottom: 28 },
        legend: { top: 0, left: 0, icon: "rect", itemWidth: 10, itemHeight: 2, textStyle: { fontSize: 11, color: "#6e6e73" } },
        tooltip: { trigger: "axis" },
        xAxis: { type: "category", data: ys, boundaryGap: false, ...axis, splitLine: { show: false } },
        yAxis: { type: "value", ...axis, axisLine: { show: false } },
        series: pick.map(([id, color]) => {
          const f = families.find((x) => x.id === id)!;
          return {
            name: f.name_en, type: "line", symbol: "none", lineStyle: { width: 1.6, color }, itemStyle: { color },
            data: ys.map((y) => f.trend[y]),
          };
        }),
      }}
    />
  );
}
