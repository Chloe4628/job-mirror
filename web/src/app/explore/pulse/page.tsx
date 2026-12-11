import { PHOTO } from "@/lib/data";
import { PageHead } from "@/components/ui";
import Pulse from "@/components/tools/Pulse";

export const metadata = { title: "Market pulse · JobMirror" };

export default function Page() {
  return (
    <>
      <PageHead photo={PHOTO.pulse} back={["/explore/", "Explore"]} eyebrow="Market pulse" title="What employers asked for, month by month." intro="The latest month next to the same month a year earlier. Click a number to chart it." />
      <Pulse />
    </>
  );
}
