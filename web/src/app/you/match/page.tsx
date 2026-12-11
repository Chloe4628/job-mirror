import { PHOTO } from "@/lib/data";
import { PageHead } from "@/components/ui";
import Match from "@/components/tools/Match";

export const metadata = { title: "Profile match · JobMirror" };

export default function Page() {
  return (
    <>
      <PageHead photo={PHOTO.match} back={["/you/", "For you"]} eyebrow="Profile match" title="Roles that fit what you already have." intro="Your education, experience and skills against the requirements in real postings. The ranking updates as you change anything." />
      <Match />
    </>
  );
}
