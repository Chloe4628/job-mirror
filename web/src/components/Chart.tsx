"use client";
import { useEffect, useRef } from "react";
import * as echarts from "echarts";

export default function Chart({ option, height = 260 }: { option: echarts.EChartsCoreOption; height?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    const c = echarts.init(ref.current);
    c.setOption(option);
    const ro = new ResizeObserver(() => c.resize());
    ro.observe(ref.current);
    return () => { ro.disconnect(); c.dispose(); };
  }, [option]);
  return <div ref={ref} style={{ height }} className="w-full" />;
}
