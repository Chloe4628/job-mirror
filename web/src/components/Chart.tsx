"use client";
import { useEffect, useRef } from "react";
import * as echarts from "echarts";

const base = {
  textStyle: { fontFamily: '"IBM Plex Sans", -apple-system, sans-serif', color: "#93a1b3" },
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
  axisLine: { lineStyle: { color: "#2a3646" } },
  axisTick: { show: false },
  axisLabel: { color: "#7b8a9c", fontSize: 11 },
  splitLine: { lineStyle: { color: "#18212c" } },
  nameTextStyle: { color: "#7b8a9c", fontSize: 11 },
};

export const tip = {
  backgroundColor: "#0a0e13", borderColor: "#2c3c4f", borderWidth: 1, padding: [8, 10],
  textStyle: { color: "#e8eef5", fontSize: 12 }, extraCssText: "box-shadow:none;border-radius:0;",
};
