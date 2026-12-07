import Link from "next/link";
import MixBar from "@/components/MixBar";
import { families, LEVEL } from "@/lib/data";

export default function Enterprise() {
  const rows = [...families].sort((a, b) => b.mix.R - a.mix.R);
  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <h1 className="text-2xl font-bold">企业视图</h1>
      <p className="mt-2 text-sm text-slate-500">面向 HR 与管理者：哪些岗位的任务适合优先引入 AI 工具，哪些岗位值得投入培训与转岗。</p>
      <div className="card mt-6 overflow-x-auto !p-0">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs text-slate-500">
            <tr>
              <th className="px-5 py-3">岗位族</th>
              <th className="px-5 py-3 w-64">任务构成</th>
              <th className="px-5 py-3">优先引入 AI 的任务</th>
              <th className="px-5 py-3">招聘占比指数</th>
              <th className="px-5 py-3">2026 JD 提及 AI</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((f) => {
              const reds = f.tasks.filter((t) => t.level === "R").sort((a, b) => b.prevalence - a.prevalence).slice(0, 2);
              return (
                <tr key={f.id} className="border-t border-slate-100">
                  <td className="px-5 py-4 font-medium"><Link href={`/job/${f.id}/`} className="hover:text-brand">{f.name}</Link></td>
                  <td className="px-5 py-4"><MixBar mix={f.mix} showLabel={false} /><div className="mt-1 text-xs text-slate-400">红 {Math.round(f.mix.R)}% · 黄 {Math.round(f.mix.Y)}% · 绿 {Math.round(f.mix.G)}%</div></td>
                  <td className="px-5 py-4 text-xs">
                    {reds.map((t) => <span key={t.name} className="mr-1.5 inline-block rounded px-1.5 py-0.5" style={{ background: `${LEVEL.R.color}1a`, color: LEVEL.R.color }}>{t.name}</span>)}
                  </td>
                  <td className="px-5 py-4">{f.trend["2026"]}</td>
                  <td className="px-5 py-4">{f.ai_rate["2026"] !== undefined ? `${f.ai_rate["2026"]}%` : "样本不足"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
