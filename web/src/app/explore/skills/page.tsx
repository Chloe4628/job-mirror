import { PHOTO } from "@/lib/data";
import { PageHead } from "@/components/ui";
import Skills from "@/components/tools/Skills";

export const metadata = { title: "Skills radar · JobMirror" };

export default function Page() {
  return (
    <>
      <PageHead photo={PHOTO.skills} back={["/explore/", "Explore"]} eyebrow="Skills radar" title="The skills employers are adding." intro="Eighty-three skills, tracked from 2022 to 2026. How fast each one is spreading, and whether it comes with more pay." />
      <Skills />
    </>
  );
}
