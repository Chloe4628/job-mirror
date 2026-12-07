import Link from "next/link";
import MixBar from "@/components/MixBar";
import { families, LEVEL } from "@/lib/data";

export const metadata = { title: "For employers · JobMirror" };

export default function Employers() {
  const rows = [...families].sort((a, b) => b.mix.R - a.mix.R);
  return (
    <div className="mx-auto max-w-[1120px] px-6 pt-20">
      <p className="eyebrow">For employers</p>
      <h1 className="serif mt-3 max-w-[760px] text-[56px] leading-[1.02] md:text-[72px]">Where to automate, and where to retrain.</h1>
      <p className="mt-5 max-w-[560px] text-[16px] leading-relaxed text-mute">
        One table for HR and team leads. The tasks in red are the ones worth trying software on first. Roles with growing demand and a large human-led share are good destinations for people you want to keep.
      </p>
      <div className="mt-14 overflow-x-auto">
        <table className="w-full min-w-[820px] text-left text-[14px]">
          <thead>
            <tr className="border-b border-ink text-[11px] uppercase tracking-wider text-faint">
              <th className="py-3 pr-6 font-normal">Role</th>
              <th className="py-3 pr-6 font-normal">Task mix</th>
              <th className="py-3 pr-6 font-normal">Automate first</th>
              <th className="py-3 pr-6 text-right font-normal">Demand, 2026</th>
              <th className="py-3 text-right font-normal">AI in postings</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((f) => {
              const reds = f.tasks.filter((t) => t.level === "R").sort((a, b) => b.prevalence - a.prevalence).slice(0, 2);
              return (
                <tr key={f.id} className="border-b border-line align-top">
                  <td className="py-5 pr-6"><Link href={`/role/${f.id}/`} className="serif text-[22px] hover:italic">{f.name_en}</Link></td>
                  <td className="w-56 py-6 pr-6"><MixBar mix={f.mix} /><div className="mt-2 text-[11px] tabular-nums text-mute">{Math.round(f.mix.R)} / {Math.round(f.mix.Y)} / {Math.round(f.mix.G)}</div></td>
                  <td className="py-5 pr-6 text-[13px] leading-6">{reds.length ? reds.map((t) => t.name_en).join("; ") : <span className="text-faint">Nothing clearly automatable</span>}</td>
                  <td className="py-5 pr-6 text-right tabular-nums">{Math.round(f.trend["2026"])}</td>
                  <td className="py-5 text-right tabular-nums">{f.ai_rate["2026"] !== undefined ? `${f.ai_rate["2026"]}%` : <span className="text-faint">n/a</span>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-6 text-[12px] text-faint">
        Task mix is {LEVEL.R.name.toLowerCase()} / {LEVEL.Y.name.toLowerCase()} / {LEVEL.G.name.toLowerCase()}, weighted by how often each task appears. Demand is the role&apos;s share of postings, 2020 = 100.
      </p>
    </div>
  );
}
