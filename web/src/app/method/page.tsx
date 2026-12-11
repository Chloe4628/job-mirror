import { overview, model, roles, PHOTO } from "@/lib/data";

export const metadata = { title: "Method · JobMirror" };

const steps = [
  ["Sample", `The raw files hold roughly 222 GB of postings. From each year we read short runs of consecutive records at 800 evenly spaced points, about 200,000 postings per year and ${(overview.meta.rows / 1e6).toFixed(1)} million in total. The raw data stays on the laptop it lives on. Only counts, medians and shares leave it.`],
  ["Group titles", `Job titles are messy (one reads, in translation, “200k a year + sales + housing provided”). Keyword rules sort them into ${roles.length} roles across seven fields. The first matching rule wins, so a “sales assistant” counts as admin, not sales.`],
  ["List the tasks", "For each role we read the most frequent responsibility lines and wrote down six or seven recurring tasks, each with a set of keywords. A task's frequency is the share of descriptions that match its keywords."],
  ["Grade each task", "Three questions decide the color. Are the rules clear? Are inputs already digital? Does it need presence, trust, or accountability? The answer is one of three grades, never a percentage."],
  ["Tag skills and benefits", `${overview.skills.length} skills and eight benefits are tagged with keyword patterns. A skill's pay premium compares postings in the same role, with and without it.`],
  ["Model pay", `A log-linear model on ${model.n.toLocaleString()} postings since 2024 explains pay by role, city, education, experience, company size and year. It accounts for ${Math.round(model.r2 * 100)}% of the variation in posted pay. The calculator ranges are the middle half of each role's residuals.`],
  ["Suggest a move", "Neighboring roles are ranked by how closely their skill requirements match, with similar education asked for, and by how much less of the work is automatable. Skills the target asks for at least twice as often become the list of things to learn."],
];

export default function Method() {
  const cov = overview.desc_coverage;
  return (
    <div>
      <div className="relative h-[320px]"><div className="photo absolute inset-0" style={{ backgroundImage: `url(${PHOTO.method})` }} /><div className="tint absolute inset-0" /><div className="absolute inset-0 bg-gradient-to-b from-transparent to-paper" /></div>
      <div className="mx-auto max-w-[760px] px-6 pt-16">
        <p className="eyebrow">Method</p>
        <h1 className="serif mt-3 text-[56px] leading-[1.02] md:text-[72px]">How we got the numbers.</h1>

        <div className="mt-14 grid grid-cols-4 border-y border-line text-center md:grid-cols-7">
          {Object.entries(cov).map(([y, v]) => (
            <div key={y} className="border-line py-4 [&:not(:first-child)]:border-l">
              <div className="serif text-[22px]">{y}</div>
              <div className="mt-1 text-[11px] text-mute">{Math.round(v)}% with text</div>
            </div>
          ))}
        </div>

        <ol className="mt-16 space-y-10">
          {steps.map(([t, d], i) => (
            <li key={t} className="grid grid-cols-[48px_1fr] gap-4">
              <span className="serif text-[28px] leading-none text-faint">{i + 1}</span>
              <div>
                <h2 className="text-[17px] font-medium">{t}</h2>
                <p className="mt-2 text-[15px] leading-relaxed text-mute">{d}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
