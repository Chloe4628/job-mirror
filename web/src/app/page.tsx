import Search from "@/components/Search";
import RoleList from "@/components/RoleList";
import { ToolCard } from "@/components/ui";
import { AiChart, PremiumChart } from "@/components/HomeCharts";
import { overview, roles, LEVEL, PHOTO, Level } from "@/lib/data";

export default function Home() {
  const ai = overview.ai_rate;
  const st = overview.premium.steps;
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="photo absolute inset-0 bg-[position:60%_center]" style={{ backgroundImage: `url(${PHOTO.hero})` }} />
        <div className="tint absolute inset-0" />
        <div className="absolute inset-0 bg-gradient-to-r from-paper via-paper/85 to-paper/0 md:via-paper/70" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-paper" />
        <div className="relative mx-auto flex min-h-[86vh] max-w-[1120px] flex-col justify-start px-6 pt-[14vh]">
          <p className="eyebrow">JobMirror</p>
          <h1 className="serif mt-5 max-w-[820px] text-[52px] leading-[1.02] md:text-[88px]">
            Which part of your job <em>is still yours?</em>
          </h1>
          <p className="mt-6 max-w-[540px] text-[17px] leading-relaxed text-mute">
            We read {(overview.meta.rows / 1e6).toFixed(1)} million job postings from 2020 to 2026, broke {roles.length} roles into the tasks employers
            actually list, and sorted every task by how much of it software can already do.
          </p>
          <div className="mt-10"><Search /></div>
        </div>
      </section>

      <section className="mx-auto max-w-[1120px] px-6">
        <div className="grid grid-cols-2 border-y border-line md:grid-cols-4">
          {[
            [`${(overview.meta.rows / 1e6).toFixed(1)}M`, "postings sampled evenly across seven years"],
            [`${roles.length}`, "roles in seven fields, modeled task by task"],
            [`${overview.cities.length}`, "cities compared on pay, demand and AI"],
            [`${ai["2026"]}%`, `of 2026 postings mention AI, up from ${ai["2024"]}% in 2024`],
          ].map(([v, l], i) => (
            <div key={l} className={`py-8 pr-6 ${i > 0 ? "md:border-l md:border-line md:pl-6" : ""} ${i % 2 === 1 ? "border-l border-line pl-6 md:pl-6" : ""}`}>
              <div className="serif text-[44px] leading-none tabular-nums">{v}</div>
              <div className="mt-3 text-[13px] leading-snug text-mute">{l}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-28 max-w-[1120px] px-6">
        <div className="flex items-end justify-between">
          <h2 className="serif text-[44px] leading-none">Start somewhere</h2>
        </div>
        <div className="mt-8 grid gap-px border-y border-ink bg-line md:grid-cols-3">
          <ToolCard href="/explore/" n="Explore" title="Read the market" text="Monthly pulse, a map of every role, the skills that are rising and a bubble map of seventy cities." />
          <ToolCard href="/you/" n="For you" title="Check your own job" text="Grade your week task by task, estimate your pay, and see which roles fit your background." />
          <ToolCard href="/employers/" n="For employers" title="Plan a team" text="Benchmark a job ad against the market and size up how much of a team's work software can take." />
        </div>
      </section>

      <section className="mx-auto mt-28 grid max-w-[1120px] gap-16 px-6 md:grid-cols-2">
        <div>
          <p className="eyebrow">Signal 1</p>
          <h2 className="serif mt-3 text-[36px] leading-tight">Employers have started asking for AI.</h2>
          <p className="mt-3 text-[15px] leading-relaxed text-mute">
            The share of job descriptions that mention AI tools stayed below 1% through 2024. It reached {ai["2025"]}% in 2025 and {ai["2026"]}% in the first quarter of 2026.
          </p>
          <div className="mt-8"><AiChart /></div>
        </div>
        <div>
          <p className="eyebrow">Signal 2</p>
          <h2 className="serif mt-3 text-[36px] leading-tight">Knowing AI pays, though less than it first appears.</h2>
          <p className="mt-3 text-[15px] leading-relaxed text-mute">
            Postings that ask for AI skills offer a median ¥{overview.premium.median_ai.toLocaleString()} a month, against ¥{overview.premium.median_other.toLocaleString()} for
            the rest. Compare like with like, same role, year, education, experience and city, and the premium settles at about {Math.round(st[st.length - 1].pct)}%.
          </p>
          <div className="mt-6"><PremiumChart /></div>
        </div>
      </section>

      <section className="relative mt-32">
        <div className="photo h-[560px]" style={{ backgroundImage: `url(${PHOTO.band})` }} />
        <div className="tint absolute inset-0" />
        <div className="absolute inset-0 bg-gradient-to-t from-paper via-paper/30 to-paper/60" />
        <div className="absolute inset-0 mx-auto flex max-w-[1120px] items-end px-6 pb-16">
          <p className="serif max-w-[760px] text-[34px] leading-[1.1] md:text-[46px]">
            Three colors for every task, graded on what the work actually involves.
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
          <h2 className="serif text-[44px] leading-none">{roles.length} roles, seven fields</h2>
          <span className="hidden text-[13px] text-mute md:block">Bar shows automatable, assisted and human-led work</span>
        </div>
        <RoleList />
      </section>
    </>
  );
}
