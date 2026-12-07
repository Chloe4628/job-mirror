"use client";
import Chart from "./Chart";
import { data, families, years } from "@/lib/data";

export default function OverviewCharts() {
  const ai = data.overview.ai_rate;
  const ys = years(ai).filter((y) => Number(y) >= 2021);
  const pick = ["cs", "designer", "dev", "newmedia", "trade", "hr"];
  const palette = ["#e5484d", "#f5a524", "#3b5bdb", "#30a46c", "#8e4ec6", "#64748b"];
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="card">
        <h3 className="font-semibold">招聘描述中提到 AI 的比例</h3>
        <p className="mt-1 text-xs text-slate-500">所有含岗位描述的样本，按年份统计</p>
        <Chart
          option={{
            grid: { left: 40, right: 16, top: 30, bottom: 30 },
            tooltip: { trigger: "axis", valueFormatter: (v: number) => `${v}%` },
            xAxis: { type: "category", data: ys },
            yAxis: { type: "value", axisLabel: { formatter: "{value}%" } },
            series: [{ type: "bar", data: ys.map((y) => ai[y]), itemStyle: { color: "#3b5bdb", borderRadius: [6, 6, 0, 0] }, label: { show: true, position: "top", formatter: "{c}%" } }],
          }}
        />
      </div>
      <div className="card">
        <h3 className="font-semibold">各岗位招聘占比变化</h3>
        <p className="mt-1 text-xs text-slate-500">以 2020 年为 100 的指数</p>
        <Chart
          option={{
            grid: { left: 40, right: 16, top: 40, bottom: 30 },
            tooltip: { trigger: "axis" },
            legend: { top: 0, textStyle: { fontSize: 11 } },
            xAxis: { type: "category", data: years(families[0].trend) },
            yAxis: { type: "value" },
            series: pick.map((id, i) => {
              const f = families.find((x) => x.id === id)!;
              return { name: f.name, type: "line", smooth: true, symbolSize: 5, data: years(f.trend).map((y) => f.trend[y]), itemStyle: { color: palette[i] } };
            }),
          }}
        />
      </div>
    </div>
  );
}
