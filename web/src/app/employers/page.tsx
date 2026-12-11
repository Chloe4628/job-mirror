import { LEVEL, PHOTO, grouped, yuan } from "@/lib/data";
import Link from "next/link";
import MixBar from "@/components/MixBar";
import { PageHead, ToolCard } from "@/components/ui";

export const metadata = { title: "For employers · JobMirror" };

export default function Employers() {
  return (
    <>
      <PageHead photo={PHOTO.employers} eyebrow="For employers" title="Where to automate, and where to retrain." intro="Two tools for HR and team leads, and one table that puts all twenty roles side by side." />
      <div className="mx-auto mt-12 max-w-[1120px] px-6">
        <div className="grid gap-px border-y border-ink bg-line md:grid-cols-2">
          <ToolCard href="/employers/benchmark/" n="01" title="Job ad benchmark" text="Paste a job description and your offer. See how pay, requirements, benefits and skills compare with competing postings." />
          <ToolCard href="/employers/team/" n="02" title="Team AI planner" text="Enter your team by role and headcount. Size the capacity software can free up, and see which tasks to automate first." />
        </div>
      </div>
      <div className="mx-auto mt-24 max-w-[1120px] px-6">
        <h2 className="serif text-[44px] leading-none">All roles at a glance</h2>
        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-[14px]">
            <thead>
              <tr className="border-b border-ink text-[11px] uppercase tracking-wider text-faint">
                <th className="py-3 pr-6 font-normal">Role</th>
                <th className="py-3 pr-6 font-normal">Task mix</th>
                <th className="py-3 pr-6 font-normal">Automate first</th>
                <th className="py-3 pr-6 text-right font-normal">Median pay</th>
                <th className="py-3 text-right font-normal">AI in postings, 2025</th>
              </tr>
            </thead>
            {grouped().map((g) => (
              <tbody key={g.category}>
                <tr><td colSpan={5} className="pb-2 pt-8 text-[11px] uppercase tracking-wider text-mute">{g.category}</td></tr>
                {g.roles.map((f) => {
                  const reds = f.tasks.filter((t) => t.level === "R").sort((a, b) => b.prevalence - a.prevalence).slice(0, 2);
                  return (
                    <tr key={f.id} className="border-b border-line align-top">
                      <td className="py-4 pr-6"><Link href={`/role/${f.id}/`} className="serif text-[22px] hover:italic">{f.name_en}</Link></td>
                      <td className="w-52 py-5 pr-6"><MixBar mix={f.mix} /><div className="mt-2 text-[11px] tabular-nums text-mute">{Math.round(f.mix.R)} / {Math.round(f.mix.Y)} / {Math.round(f.mix.G)}</div></td>
                      <td className="py-4 pr-6 text-[13px] leading-6">{reds.length ? reds.map((t) => t.name_en).join("; ") : <span className="text-faint">Nothing clearly automatable</span>}</td>
                      <td className="py-4 pr-6 text-right tabular-nums">{yuan(f.pay_q[1])}</td>
                      <td className="py-4 text-right tabular-nums">{f.ai_rate["2025"] != null ? `${f.ai_rate["2025"]}%` : <span className="text-faint">n/a</span>}</td>
                    </tr>
                  );
                })}
              </tbody>
            ))}
          </table>
        </div>
        <p className="mt-6 text-[12px] text-faint">
          Task mix is {LEVEL.R.name.toLowerCase()} / {LEVEL.Y.name.toLowerCase()} / {LEVEL.G.name.toLowerCase()}, weighted by how often each task appears in postings.
        </p>
      </div>
    </>
  );
}
