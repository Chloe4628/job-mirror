import { PHOTO } from "@/lib/data";
import { PageHead } from "@/components/ui";
import Team from "@/components/tools/Team";

export const metadata = { title: "Team AI planner · JobMirror" };

export default function Page() {
  return (
    <>
      <PageHead photo={PHOTO.team} back={["/employers/", "For employers"]} eyebrow="Team AI planner" title="How much of your team's work can software take?" intro="List the roles on your team and how many people do each. Pick how far you want to go. We size the capacity freed and suggest where to start." />
      <Team />
    </>
  );
}
