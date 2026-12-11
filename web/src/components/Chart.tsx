"use client";
import { useEffect, useRef } from "react";
import * as echarts from "echarts";

const base = {
  textStyle: { fontFamily: '-apple-system, BlinkMacSystemFont, "Inter Tight Variable", sans-serif', color: "#6e6e73" },
  animationDuration: 600,
};

export default function Chart({ option, height = 280, onClick }: { option: echarts.EChartsCoreOption; height?: number; onClick?: (p: { data?: unknown; name?: string; seriesName?: string }) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const cb = useRef(onClick);
  cb.current = onClick;
  useEffect(() => {
    if (!ref.current) return;
    const c = echarts.init(ref.current, undefined, { renderer: "svg" });
    c.setOption({ ...base, ...option });
    c.on("click", (p) => cb.current?.(p as never));
    const ro = new ResizeObserver(() => c.resize());
    ro.observe(ref.current);
    return () => { ro.disconnect(); c.dispose(); };
  }, [option]);
  return <div ref={ref} style={{ height }} className="w-full" />;
}

export const axis = {
  axisLine: { lineStyle: { color: "#d6d2c8" } },
  axisTick: { show: false },
  axisLabel: { color: "#8e8e93", fontSize: 11 },
  splitLine: { lineStyle: { color: "#ece9e2" } },
  nameTextStyle: { color: "#8e8e93", fontSize: 11 },
};

export const tip = {
  backgroundColor: "#fbfaf7", borderColor: "#e3e0d8", borderWidth: 1, padding: [8, 10],
  textStyle: { color: "#1d1d1f", fontSize: 12 }, extraCssText: "box-shadow:none;border-radius:0;",
};
