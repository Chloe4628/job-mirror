import { data, LIGHT } from "@/lib/data";

export const metadata = { title: "Method · JobMirror" };

const steps = [
  ["Sample", "The raw files hold roughly 222 GB of postings. From each year we read 300 consecutive records at 200 evenly spaced points, giving 60,000 postings per year and 420,000 in total. The raw data never leaves the laptop it lives on."],
  ["Group titles", "Job titles on Chinese platforms are messy (one reads, in translation, “200k a year + sales + housing provided”). Keyword rules collapse them into twelve role families."],
  ["List the tasks", "We read the most frequent responsibility lines for each role and wrote down six or seven recurring tasks, each with a set of keywords. Frequency is the share of postings that match those keywords."],
  ["Grade each task", "Three questions decide the color. Are the rules clear? Are inputs already digital? Does it need presence, trust, or accountability? The answer is one of three grades, never a percentage."],
  ["Read the market", "For every role: its share of postings by year, median posted salary, education and experience asked for, and how often the description names AI tools."],
  ["Suggest a move", "Each role has three plausible neighbors. They are ranked by text similarity between postings, the gain in human-led work, and demand growth. Skills that the target asks for far more often become the list of things to learn."],
];

export default function Method() {
  const cov = data.overview.desc_coverage;
  return (
    <div>
      <div className="h-[300px] bg-cover bg-center" style={{ backgroundImage: `url(${LIGHT})` }} />
      <div className="mx-auto max-w-[760px] px-6 pt-16">
        <p className="eyebrow">Method</p>
        <h1 className="serif mt-3 text-[56px] leading-[1.02] md:text-[72px]">How we got the numbers.</h1>

        <div className="mt-14 grid grid-cols-4 border-y border-line text-center md:grid-cols-7">
          {Object.entries(cov).map(([y, v]) => (
            <div key={y} className="border-line py-4 [&:not(:first-child)]:border-l">
              <div className="serif text-[22px]">{y}</div>
              <div className="mt-1 text-[11px] text-mute">{data.overview.file_gb[y]} GB</div>
              <div className="text-[11px] text-mute">{Math.round(v)}% with text</div>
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
