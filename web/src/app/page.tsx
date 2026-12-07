import Link from "next/link";
import Search from "@/components/Search";
import OverviewCharts from "@/components/OverviewCharts";
import MixBar from "@/components/MixBar";
import { data, families } from "@/lib/data";

export default function Home() {
  const totalGb = Object.values(data.overview.file_gb).reduce((a, b) => a + b, 0);
  const ai = data.overview.ai_rate;
  return (
    <div className="mx-auto max-w-6xl px-5">
      <section className="flex flex-col items-center py-16 text-center">
        <span className="rounded-full bg-brand/10 px-3 py-1 text-xs text-brand">基于 2020 至 2026 年真实招聘数据</span>
        <h1 className="mt-5 text-4xl font-bold tracking-tight md:text-5xl">照一照，你的工作里<br className="md:hidden" />哪些部分正在被 AI 接手</h1>
        <p className="mt-4 max-w-2xl text-slate-600">
          职镜把岗位拆成招聘方真正写在 JD 里的任务，逐项判断 AI 的影响，再结合市场需求变化，给出转型方向和行动清单。
        </p>
        <div className="mt-8 flex w-full justify-center"><Search /></div>
      </section>

      <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          [`${Math.round(totalGb)} GB`, "原始招聘数据规模"],
          [`${(data.meta.sample_rows / 10000).toFixed(0)} 万条`, "分层抽样分析"],
          [`${families.length} 个`, "已建模岗位族"],
          [`${ai["2024"]}% → ${ai["2026"]}%`, "JD 提及 AI 的比例（2024 → 2026）"],
        ].map(([v, l]) => (
          <div key={l} className="card !p-5">
            <div className="text-2xl font-bold">{v}</div>
            <div className="mt-1 text-xs text-slate-500">{l}</div>
          </div>
        ))}
      </section>

      <section className="mt-10"><OverviewCharts /></section>

      <section className="mt-12 mb-16">
        <h2 className="text-xl font-semibold">选择一个岗位开始体检</h2>
        <p className="mt-1 text-sm text-slate-500">色条表示该岗位任务构成中三类任务的占比，按 JD 出现频率加权</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {families.map((f) => (
            <Link key={f.id} href={`/job/${f.id}/`} className="card group !p-5 transition hover:border-brand hover:shadow-md">
              <div className="flex items-baseline justify-between">
                <h3 className="font-semibold group-hover:text-brand">{f.name}</h3>
                <span className="text-xs text-slate-400">{f.n_text.toLocaleString()} 条 JD</span>
              </div>
              <div className="mt-4"><MixBar mix={f.mix} /></div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
