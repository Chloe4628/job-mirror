import { PHOTO } from "@/lib/data";
import { PageHead, ToolCard } from "@/components/ui";
import RoleList from "@/components/RoleList";
import Search from "@/components/Search";

export const metadata = { title: "For you · JobMirror" };

export default function You() {
  return (
    <>
      <PageHead photo={PHOTO.you} eyebrow="For you" title="Your job, measured against the market." intro="Start with your role report, then check what you should be paid and which other roles fit what you already know." />
      <div className="mx-auto mt-10 max-w-[1120px] px-6"><Search /></div>
      <div className="mx-auto mt-12 max-w-[1120px] px-6">
        <div className="grid gap-px border-y border-ink bg-line md:grid-cols-2">
          <ToolCard href="/you/pay/" n="01" title="Pay calculator" text="Role, city, education, experience and company size in. A market range for the job out, and what moves it most." />
          <ToolCard href="/you/match/" n="02" title="Profile match" text="Tell us your education, experience and skills. We rank the roles you qualify for by fit, pay and how much of the work stays human." />
        </div>
      </div>
      <section id="roles" className="mx-auto mt-24 max-w-[1120px] scroll-mt-16 px-6">
        <h2 className="serif text-[44px] leading-none">Role reports</h2>
        <p className="mt-3 max-w-[560px] text-[14px] leading-relaxed text-mute">Each report grades the tasks of one role, lets you set how you spend your week, and shows the market, the employers hiring and where to move next.</p>
        <RoleList />
      </section>
    </>
  );
}
