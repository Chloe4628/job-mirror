"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import Chart, { tip } from "../Chart";
import { Field, selectCls } from "../ui";
import { model, predictPay, grouped, byId } from "@/lib/data";

export default function PayCalc() {
  const L = model.levels;
  const [p, setP] = useState({ role: "accountant", city: "上海市", edu: "本科", exp: "1-3年", size: "medium" });
  const set = (k: keyof typeof p) => (e: React.ChangeEvent<HTMLSelectElement>) => setP({ ...p, [k]: e.target.value });
  const r = predictPay(p);
  const cityEn = L.city.find((c) => c.id === p.city)?.en ?? "";
  const levers = useMemo(() => (["edu", "exp"] as const).map((f) => ({
    f: f === "edu" ? "Education" : "Experience",
    all: L[f].map((o) => ({ label: o.en, v: predictPay({ ...p, [f]: o.id }).mid, cur: o.id === p[f] })),
  })), [p, L]);
  const cities = useMemo(() => L.city.filter((c) => c.id !== "other").map((c) => ({ en: c.en, id: c.id, v: predictPay({ ...p, city: c.id }).mid })).sort((a, b) => b.v - a.v), [p, L]);
  const top = cities.slice(0, 12);
  const opt = useMemo(() => ({
    grid: { left: 90, right: 56, top: 4, bottom: 4 },
    xAxis: { type: "value", show: false },
    yAxis: { type: "category", inverse: true, data: top.map((c) => c.en), axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: "#e8eef5", fontSize: 12 } },
    tooltip: { ...tip, valueFormatter: (v: number) => `¥${v.toLocaleString()}` },
    series: [{ type: "bar", barWidth: 12, data: top.map((c) => ({ value: c.v, itemStyle: { color: c.id === p.city ? "#e8eef5" : "#2c3c4f" } })), label: { show: true, position: "right", fontSize: 11, color: "#e8eef5", formatter: (x: { value: number }) => `¥${(x.value / 1000).toFixed(1)}k` } }],
  }), [top, p.city]);
  const role = byId(p.role);
  const lo = r.lo * 0.85, hi = r.hi * 1.15, pos = (v: number) => `${((v - lo) / (hi - lo)) * 100}%`;
  return (
    <div className="mx-auto max-w-[1120px] px-6">
      <div className="mt-12 grid gap-8 border-y border-ink py-8 md:grid-cols-5">
        <Field label="Role">
          <select className={selectCls} value={p.role} onChange={set("role")}>
            {grouped().map((g) => <optgroup key={g.category} label={g.category}>{g.roles.map((x) => <option key={x.id} value={x.id}>{x.name_en}</option>)}</optgroup>)}
          </select>
        </Field>
        <Field label="City"><select className={selectCls} value={p.city} onChange={set("city")}>{L.city.map((c) => <option key={c.id} value={c.id}>{c.en}</option>)}</select></Field>
        <Field label="Education"><select className={selectCls} value={p.edu} onChange={set("edu")}>{L.edu.map((c) => <option key={c.id} value={c.id}>{c.en}</option>)}</select></Field>
        <Field label="Experience"><select className={selectCls} value={p.exp} onChange={set("exp")}>{L.exp.map((c) => <option key={c.id} value={c.id}>{c.en}</option>)}</select></Field>
        <Field label="Company size"><select className={selectCls} value={p.size} onChange={set("size")}>{L.size.map((c) => <option key={c.id} value={c.id}>{c.id ? `${c.en} staff` : "Any"}</option>)}</select></Field>
      </div>

      <div className="mt-14 grid gap-16 md:grid-cols-[1.2fr_1fr]">
        <div>
          <div className="eyebrow">Market rate, 2026</div>
          <div className="serif mt-3 text-[96px] leading-none tabular-nums">¥{r.mid.toLocaleString()}</div>
          <p className="mt-3 text-[15px] text-mute">a month for {role.name_en} in {cityEn}. Half of comparable postings fall between ¥{r.lo.toLocaleString()} and ¥{r.hi.toLocaleString()}.</p>
          <div className="relative mt-10 h-14">
            <div className="absolute top-6 h-[2px] w-full bg-line" />
            <div className="absolute top-[22px] h-[10px] bg-ink/15" style={{ left: pos(r.lo), width: `calc(${pos(r.hi)} - ${pos(r.lo)})` }} />
            <i className="absolute top-[16px] h-[22px] w-[2px] bg-ink" style={{ left: pos(r.mid) }} />
            <span className="absolute top-10 -translate-x-1/2 text-[12px] tabular-nums text-mute" style={{ left: pos(r.lo) }}>¥{(r.lo / 1000).toFixed(1)}k</span>
            <span className="absolute top-10 -translate-x-1/2 text-[12px] tabular-nums text-mute" style={{ left: pos(r.hi) }}>¥{(r.hi / 1000).toFixed(1)}k</span>
          </div>
          <p className="mt-6 text-[12px] text-faint">
            {r.n > 0 ? `${r.n.toLocaleString()} ${role.name_en} postings in ${cityEn} since 2024 feed this estimate, alongside ${model.n.toLocaleString()} postings overall.` : `Estimated from ${model.n.toLocaleString()} postings since 2024.`}{" "}
            <Link href={`/role/${p.role}/`} className="underline decoration-line underline-offset-4 hover:text-ink">Open the {role.name_en} report</Link>
          </p>

          <div className="mt-14 grid gap-10 sm:grid-cols-2">
            {levers.map((g) => (
              <div key={g.f}>
                <div className="eyebrow mb-3">If your {g.f.toLowerCase()} were</div>
                {g.all.map((o) => (
                  <div key={o.label} className={`flex justify-between border-b border-line py-1.5 text-[13px] ${o.cur ? "font-medium" : ""}`}>
                    <span>{o.label}</span>
                    <span className="tabular-nums text-mute">¥{o.v.toLocaleString()} <span className={o.v > r.mid ? "text-human" : o.v < r.mid ? "text-auto" : ""}>{o.cur ? "" : `${o.v >= r.mid ? "+" : "−"}${Math.abs(Math.round((o.v / r.mid - 1) * 100))}%`}</span></span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div>
          <div className="eyebrow mb-4">The same job in the best-paying cities</div>
          <Chart option={opt} height={360} />
          <p className="mt-4 text-[13px] leading-relaxed text-mute">
            {cityEn} ranks {cities.findIndex((c) => c.id === p.city) + 1 || "outside the top"} of {cities.length} cities for this profile.
          </p>
        </div>
      </div>
    </div>
  );
}
