"use client";
import { useEffect, useRef } from "react";
import * as echarts from "echarts";

const base = {
  textStyle: { fontFamily: '-apple-system, BlinkMacSystemFont, "Inter Tight Variable", sans-serif', color: "#6e6e73" },
  animationDuration: 600,
};

export default function Chart({ option, height = 280 }: { option: echarts.EChartsCoreOption; height?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    const c = echarts.init(ref.current, undefined, { renderer: "svg" });
    c.setOption({ ...base, ...option });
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
};
