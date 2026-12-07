"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import Chart from "./Chart";
import MixBar from "./MixBar";
import { Family, LEVEL, Level, byId, data, years } from "@/lib/data";

const pct = (v: number) => `${Math.round(v)}%`;

function Section({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <section className="card">
      <h2 className="text-lg font-semibold">{title}</h2>
      {sub && <p className="mt-1 text-sm text-slate-500">{sub}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

export default function JobReport({ f }: { f: Family }) {
  const init = useMemo(() => {
    const s = f.tasks.reduce((a, t) => a + t.prevalence, 0) || 1;
    return f.tasks.map((t) => Math.round((t.prevalence / s) * 100));
  }, [f]);
  const [share, setShare] = useState<number[]>(init);
  const total = share.reduce((a, b) => a + b, 0) || 1;
  const my: Record<Level, number> = { R: 0, Y: 0, G: 0 };
  f.tasks.forEach((t, i) => (my[t.level] += (share[i] / total) * 100));

  const verdict =
    my.R >= 45 ? { t: "高度暴露", d: "你将近一半的时间花在 AI 已能接手的任务上，建议尽快调整工作重心。", c: "text-red" }
    : my.R >= 30 ? { t: "中度暴露", d: "部分日常任务正在被自动化，现在是补充新技能的好时机。", c: "text-yellow" }
    : { t: "相对稳健", d: "你的工作以协作与判断类任务为主，重点是学会让 AI 为你所用。", c: "text-green" };

  const ty = years(f.trend);
  const aiY = years(f.ai_rate);
  const best = f.transitions[0];

  const ranked = f.tasks.map((t, i) => ({ ...t, my: share[i] })).sort((a, b) => b.my - a.my);
  const redTop = ranked.filter((t) => t.level === "R").slice(0, 2);
  const yTop = ranked.filter((t) => t.level === "Y").slice(0, 2);
  const gTop = ranked.filter((t) => t.level === "G").slice(0, 2);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-5 py-10">
      <Link href="/" className="text-sm text-slate-500 hover:text-brand">← 返回首页</Link>

      <section className="card grid gap-6 md:grid-cols-[1.4fr_1fr]">
        <div>
          <div className="text-sm text-slate-500">岗位体检报告</div>
          <h1 className="mt-1 text-3xl font-bold">{f.name}</h1>
          <p className="mt-2 text-sm text-slate-500">
            基于 {f.n_text.toLocaleString()} 条 2024 至 2026 年招聘描述，常见岗位名包括 {f.aliases.slice(0, 5).join("、")}
          </p>
          <div className="mt-5">
            <div className="mb-2 text-xs text-slate-500">市场平均任务构成</div>
            <MixBar mix={f.mix} />
          </div>
        </div>
        <div className="rounded-xl bg-slate-50 p-5">
          <div className="text-xs text-slate-500">按你的时间分配计算</div>
          <div className={`mt-1 text-2xl font-bold ${verdict.c}`}>{verdict.t}</div>
          <div className="mt-3"><MixBar mix={my} /></div>
          <p className="mt-3 text-sm text-slate-600">{verdict.d}</p>
          <p className="mt-2 text-xs text-slate-400">只分三档，不输出精确概率。拖动下方滑块即可按你的实际情况调整。</p>
        </div>
      </section>

      <Section title="① 任务地图" sub="任务来自招聘描述的归纳，出现率表示提到该任务的 JD 占比；滑块表示你在这项任务上投入的时间">
        <div className="space-y-3">
          {f.tasks.map((t, i) => (
            <div key={t.name} className="grid items-center gap-3 rounded-xl border border-slate-100 p-4 md:grid-cols-[2fr_1.2fr_1.3fr]">
              <div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold text-white" style={{ background: LEVEL[t.level].color }}>{LEVEL[t.level].label}</span>
                  <span className="font-medium">{t.name}</span>
                </div>
                <p className="mt-1 text-xs text-slate-500">{t.why}</p>
              </div>
              <div>
                <div className="flex justify-between text-xs text-slate-500"><span>JD 出现率</span><span>{t.prevalence}%</span></div>
                <div className="mt-1 h-1.5 rounded-full bg-slate-100"><div className="h-1.5 rounded-full" style={{ width: `${Math.min(t.prevalence, 100)}%`, background: LEVEL[t.level].color }} /></div>
              </div>
              <div>
                <div className="flex justify-between text-xs text-slate-500"><span>我的时间占比</span><span>{pct((share[i] / total) * 100)}</span></div>
                <input type="range" min={0} max={60} value={share[i]} onChange={(e) => setShare(share.map((v, j) => (j === i ? Number(e.target.value) : v)))} className="mt-1 w-full" />
              </div>
            </div>
          ))}
        </div>
        <button onClick={() => setShare(init)} className="mt-4 text-sm text-brand hover:underline">恢复为市场平均</button>
      </Section>

      <Section title="② 市场温度计" sub="招聘占比指数以 2020 年为 100；薪资为样本岗位月薪区间中位数">
        <div className="grid gap-6 md:grid-cols-2">
          <Chart
            option={{
              grid: { left: 48, right: 56, top: 40, bottom: 30 },
              tooltip: { trigger: "axis" },
              legend: { top: 0 },
              xAxis: { type: "category", data: ty },
              yAxis: [{ type: "value", name: "指数" }, { type: "value", name: "元/月", splitLine: { show: false } }],
              series: [
                { name: "招聘占比指数", type: "line", smooth: true, data: ty.map((y) => f.trend[y]), itemStyle: { color: "#3b5bdb" }, areaStyle: { opacity: 0.08 } },
                { name: "薪资中位数", type: "bar", yAxisIndex: 1, data: ty.map((y) => f.salary[y]), itemStyle: { color: "#cbd5e1", borderRadius: [4, 4, 0, 0] }, barWidth: 14 },
              ],
            }}
          />
          <Chart
            option={{
              grid: { left: 40, right: 16, top: 40, bottom: 30 },
              tooltip: { trigger: "axis", valueFormatter: (v: number) => `${v}%` },
              legend: { top: 0 },
              xAxis: { type: "category", data: aiY },
              yAxis: { type: "value", axisLabel: { formatter: "{value}%" } },
              series: [
                { name: "本岗位 JD 提及 AI", type: "line", smooth: true, data: aiY.map((y) => f.ai_rate[y]), itemStyle: { color: "#e5484d" } },
                { name: "全部岗位", type: "line", smooth: true, lineStyle: { type: "dashed" }, data: aiY.map((y) => data.overview.ai_rate[y] ?? null), itemStyle: { color: "#94a3b8" } },
              ],
            }}
          />
        </div>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {[["学历要求", f.edu], ["经验要求", f.exp]].map(([title, obj]) => (
            <div key={title as string}>
              <div className="mb-2 text-sm font-medium">{title as string}</div>
              {Object.entries(obj as Record<string, number>).map(([k, v]) => (
                <div key={k} className="mb-1.5 flex items-center gap-2 text-xs">
                  <span className="w-20 shrink-0 text-slate-500">{k}</span>
                  <div className="h-2 flex-1 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-brand/70" style={{ width: `${v}%` }} /></div>
                  <span className="w-10 text-right text-slate-500">{v}%</span>
                </div>
              ))}
            </div>
          ))}
          <div>
            <div className="mb-2 text-sm font-medium">需求最多的城市</div>
            <div className="flex flex-wrap gap-2">
              {Object.entries(f.cities).map(([c, n]) => (
                <span key={c} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">{c} · {n}</span>
              ))}
            </div>
            <div className="mb-2 mt-5 text-sm font-medium">JD 高频技能要求</div>
            <div className="flex flex-wrap gap-2">
              {f.skills.map((s) => (
                <span key={s.name} className="rounded-full bg-brand/10 px-2.5 py-1 text-xs text-brand">{s.name} {s.rate}%</span>
              ))}
            </div>
          </div>
        </div>
      </Section>

      <Section title="③ 转型导航" sub="候选方向由任务相近度、人的优势任务占比和需求增长综合排序">
        <div className="grid gap-4 md:grid-cols-3">
          {f.transitions.map((c, i) => {
            const t = byId(c.to);
            return (
              <Link key={c.to} href={`/job/${c.to}/`} className={`rounded-xl border p-5 transition hover:shadow-md ${i === 0 ? "border-brand bg-brand/5" : "border-slate-200"}`}>
                {i === 0 && <div className="mb-2 text-xs font-medium text-brand">推荐方向</div>}
                <div className="text-lg font-semibold">{t.name}</div>
                <div className="mt-3 space-y-1.5 text-sm text-slate-600">
                  <div>JD 文本相近度 <b>{c.similarity}%</b></div>
                  <div>人的优势任务 {c.safer_by >= 0 ? "多出" : "少了"} <b>{Math.abs(c.safer_by)}</b> 个百分点</div>
                  <div>招聘占比指数 <b>{t.trend["2026"]}</b></div>
                </div>
                <div className="mt-3"><MixBar mix={t.mix} showLabel={false} /></div>
                {c.gap.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <span className="text-xs text-slate-500">需补技能</span>
                    {c.gap.map((g) => <span key={g} className="rounded bg-yellow/20 px-1.5 py-0.5 text-xs">{g}</span>)}
                  </div>
                )}
              </Link>
            );
          })}
        </div>
      </Section>

      <Section title="④ 行动清单" sub="根据你的时间分配与推荐方向自动生成">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-5">
            <div className="font-semibold">未来 30 天</div>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-slate-700">
              {redTop.map((t) => <li key={t.name}>把 <b>{t.name}</b> 交给 AI 或自动化工具完成，记录节省的时间</li>)}
              {yTop.slice(0, 1).map((t) => <li key={t.name}>在 <b>{t.name}</b> 中试用 AI 出初稿，自己专注审核与修改</li>)}
              <li>每周整理一次工作成果，重点记录{gTop.map((t) => t.name).join("、") || "需要判断与沟通的工作"}</li>
            </ol>
          </div>
          <div className="rounded-xl bg-slate-50 p-5">
            <div className="font-semibold">未来 90 天</div>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-slate-700">
              {best && best.gap.length > 0 && <li>补齐 <b>{byId(best.to).name}</b> 方向的关键技能：{best.gap.join("、")}</li>}
              {best && <li>主动争取一个与 {byId(best.to).name} 相关的项目或兼任工作，积累可展示的案例</li>}
              {gTop.slice(0, 1).map((t) => <li key={t.name}>在 <b>{t.name}</b> 上承担更多责任，把它变成你的核心竞争力</li>)}
              <li>复测一次职镜体检，对比红区时间占比的变化</li>
            </ol>
          </div>
        </div>
        <div className="mt-4 grid gap-3 text-xs text-slate-500 md:grid-cols-3">
          {(["R", "Y", "G"] as Level[]).map((l) => (
            <div key={l} className="flex gap-2"><i className="mt-1 inline-block h-2 w-2 shrink-0 rounded-full" style={{ background: LEVEL[l].color }} />{data.actions[l]}</div>
          ))}
        </div>
        <button onClick={() => window.print()} className="mt-5 rounded-lg border border-slate-200 px-4 py-2 text-sm hover:border-brand hover:text-brand">打印或保存为 PDF</button>
      </Section>

      <Section title="⑤ 数据证据" sub="随机抽取的真实招聘描述片段，企业名称已隐去">
        <div className="grid gap-4 md:grid-cols-2">
          {f.samples.map((s, i) => (
            <div key={i} className="rounded-xl border border-slate-100 p-4">
              <div className="flex justify-between text-sm"><b>{s.title}</b><span className="text-slate-400">{s.city || "未注明"} · {s.year}{s.salary ? ` · 约 ${s.salary} 元/月` : ""}</span></div>
              <p className="mt-2 line-clamp-5 text-xs leading-relaxed text-slate-600">{s.text}</p>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}
