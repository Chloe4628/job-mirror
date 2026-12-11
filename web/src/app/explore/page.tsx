import { PHOTO, overview } from "@/lib/data";
import { PageHead, ToolCard } from "@/components/ui";

export const metadata = { title: "Explore · JobMirror" };

export default function Explore() {
  return (
    <>
      <PageHead photo={PHOTO.explore} eyebrow="Explore" title="The job market, four ways." intro={`Built from ${(overview.meta.rows / 1e6).toFixed(1)} million postings, ${overview.meta.months}. Pick a lens.`} />
      <div className="mx-auto mt-14 max-w-[1120px] px-6">
        <div className="grid gap-px border-y border-ink bg-line md:grid-cols-2">
          <ToolCard href="/explore/pulse/" n="01" title="Market pulse" text="Pay, AI mentions, degree requirements and entry-level openings, month by month. Plus which fields and industries are growing." />
          <ToolCard href="/explore/roles/" n="02" title="Role map" text="Every role on one chart. Pay against how much of the work is automatable, sized by demand." />
          <ToolCard href="/explore/skills/" n="03" title="Skills radar" text="Which skills are spreading fastest, and which ones come with higher pay once you compare within the same role." />
          <ToolCard href="/explore/cities/" n="04" title="City bubbles" text="Seventy cities placed where they sit on the map, sized by demand and shaded by pay, AI adoption or degree requirements." />
        </div>
      </div>
    </>
  );
}
