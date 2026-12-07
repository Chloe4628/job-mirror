import Link from "next/link";
import Search from "@/components/Search";
import MixBar from "@/components/MixBar";
import { AiChart, ShareChart, PremiumChart } from "@/components/HomeCharts";
import { data, families, LEVEL, HERO, WINDOW, Level } from "@/lib/data";

export default function Home() {
  const ai = data.overview.ai_rate;
  const gb = Math.round(Object.values(data.overview.file_gb).reduce((a, b) => a + b, 0));
  const cs = families.find((f) => f.id === "cs")!;
  const rows = [...families].sort((a, b) => b.mix.R - a.mix.R);
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="absolute inset-y-0 right-[-18%] w-[118%] bg-cover bg-[position:62%_center] md:right-[-30%] md:w-[130%]" style={{ backgroundImage: `url(${HERO})` }} />
        <div className="absolute inset-0 bg-gradient-to-r from-paper via-paper/85 to-paper/0 md:via-paper/70" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-paper" />
        <div className="relative mx-auto flex min-h-[86vh] max-w-[1120px] flex-col justify-start px-6 pt-[14vh]">
          <p className="eyebrow">JobMirror</p>
          <h1 className="serif mt-5 max-w-[820px] text-[52px] leading-[1.02] md:text-[88px]">
            Which part of your job <em>is still yours?</em>
          </h1>
          <p className="mt-6 max-w-[540px] text-[17px] leading-relaxed text-mute">
            We read {Math.round(data.meta.sample_rows / 1000)},000 job postings from 2020 to 2026, broke each role into the tasks employers
            actually list, and sorted every task by how much of it software can already do.
          </p>
          <div className="mt-10"><Search /></div>
        </div>
      </section>

      <section className="mx-auto max-w-[1120px] px-6">
        <div className="grid grid-cols-2 border-y border-line md:grid-cols-4">
          {[
            [`${gb} GB`, "of raw postings from one recruiting platform"],
            [`${Math.round(data.meta.sample_rows / 1000)}k`, "postings sampled evenly across seven years"],
            [`${families.length}`, "roles modeled, task by task"],
            [`${ai["2026"]}%`, `of 2026 postings mention AI, up from ${ai["2024"]}% in 2024`],
          ].map(([v, l], i) => (
            <div key={l} className={`py-8 pr-6 ${i > 0 ? "md:border-l md:border-line md:pl-6" : ""} ${i % 2 === 1 ? "border-l border-line pl-6 md:pl-6" : ""}`}>
              <div className="serif text-[44px] leading-none tabular-nums">{v}</div>
              <div className="mt-3 text-[13px] leading-snug text-mute">{l}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-28 grid max-w-[1120px] gap-16 px-6 md:grid-cols-2">
        <div>
          <p className="eyebrow">Signal 1</p>
          <h2 className="serif mt-3 text-[36px] leading-tight">Employers have started asking for AI.</h2>
          <p className="mt-3 text-[15px] leading-relaxed text-mute">
            The share of job descriptions that mention AI tools held below 1% for four years, then roughly tripled between 2024 and early 2026.
          </p>
          <div className="mt-8"><AiChart /></div>
        </div>
        <div>
          <p className="eyebrow">Signal 2</p>
          <h2 className="serif mt-3 text-[36px] leading-tight">Some roles are quietly shrinking.</h2>
          <p className="mt-3 text-[15px] leading-relaxed text-mute">
            Customer service fell to {Math.round(cs.trend["2026"])}% of its 2020 share of postings. Graphic design fell further. Foreign trade grew.
            Index, 2020 = 100.
          </p>
          <div className="mt-8"><ShareChart /></div>
        </div>
      </section>

      <section className="mx-auto mt-28 grid max-w-[1120px] gap-16 px-6 md:grid-cols-[1fr_1.2fr]">
        <div>
          <p className="eyebrow">Signal 3</p>
          <h2 className="serif mt-3 text-[36px] leading-tight">Knowing AI pays, though less than it first appears.</h2>
          <p className="mt-3 text-[15px] leading-relaxed text-mute">
            Since 2023, postings that ask for AI skills offer a median ¥{data.overview.premium.median_ai.toLocaleString()} a month, against
            ¥{data.overview.premium.median_other.toLocaleString()} for the rest. Much of that gap is about who is hiring and for what.
            Compare postings for the same kind of role, in the same year, asking for the same education and experience, and the premium settles at about {Math.round(data.overview.premium.steps[3].pct)}%.
          </p>
          <p className="mt-4 text-[12px] leading-relaxed text-faint">
            Log-salary regression on {Math.round(data.overview.premium.n / 1000)}k postings, {data.overview.premium.n_ai.toLocaleString()} of which mention AI. Standard error about one point. This is a correlation: employers who ask for AI may differ in ways we cannot see.
          </p>
        </div>
        <div className="md:pt-10">
          <div className="eyebrow mb-4">Pay premium for mentioning AI, as we compare more like with like</div>
          <PremiumChart />
        </div>
      </section>

      <section className="relative mt-32">
        <div className="h-[560px] bg-cover bg-center" style={{ backgroundImage: `url(${WINDOW})` }} />
        <div className="absolute inset-0 bg-ink/45" />
        <div className="absolute inset-0 mx-auto flex max-w-[1120px] items-end px-6 pb-16">
          <p className="serif max-w-[760px] text-[34px] leading-[1.15] text-white md:text-[46px]">
            We don&apos;t give you a probability. No one can honestly calculate one. You get three colors and the postings behind them.
          </p>
        </div>
      </section>

      <section className="mx-auto mt-24 grid max-w-[1120px] gap-10 px-6 md:grid-cols-3">
        {(["R", "Y", "G"] as Level[]).map((l) => (
          <div key={l} className="border-t-2 pt-5" style={{ borderColor: LEVEL[l].color }}>
            <div className="serif text-[28px]">{LEVEL[l].name}</div>
            <p className="mt-2 text-[14px] leading-relaxed text-mute">
              {l === "R" && "Clear rules, digital inputs, digital outputs. Software already handles most of it today."}
              {l === "Y" && "Software produces a first draft quickly. A person still checks it and makes the call."}
              {l === "G" && "Depends on being there in person, on trust between people, or on someone being accountable."}
            </p>
          </div>
        ))}
      </section>

      <section id="roles" className="mx-auto mt-28 max-w-[1120px] scroll-mt-16 px-6">
        <div className="flex items-end justify-between">
          <h2 className="serif text-[44px] leading-none">Twelve roles</h2>
          <span className="hidden text-[13px] text-mute md:block">Sorted by share of automatable work</span>
        </div>
        <div className="mt-8 border-t border-ink">
          {rows.map((f, i) => (
            <Link key={f.id} href={`/role/${f.id}/`} className="group grid grid-cols-[32px_1fr_auto] items-center gap-4 border-b border-line py-6 md:grid-cols-[48px_1.1fr_1.4fr_200px_24px] md:gap-8">
              <span className="text-[12px] tabular-nums text-faint">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <div className="serif text-[26px] leading-tight group-hover:italic">{f.name_en}</div>
                <div className="mt-1 text-[13px] text-mute md:hidden">{Math.round(f.mix.R)}% automatable</div>
              </div>
              <p className="hidden text-[14px] leading-snug text-mute md:block">{f.blurb_en}</p>
              <div className="hidden md:block">
                <MixBar mix={f.mix} />
                <div className="mt-2 flex justify-between text-[11px] tabular-nums text-mute">
                  <span>{Math.round(f.mix.R)}% auto</span><span>{f.n_text.toLocaleString()} postings</span>
                </div>
              </div>
              <span className="text-mute transition group-hover:translate-x-1 group-hover:text-ink">→</span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
