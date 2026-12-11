import { PHOTO } from "@/lib/data";
import { PageHead } from "@/components/ui";
import Cities from "@/components/tools/Cities";

export const metadata = { title: "City bubbles · JobMirror" };

export default function Page() {
  return (
    <>
      <PageHead photo={PHOTO.cities} back={["/explore/", "Explore"]} eyebrow="City bubbles" title="Seventy cities, side by side." intro="Each bubble sits where the city is on the map and grows with the number of postings since 2024. Shade it by pay, AI adoption or how often employers ask for a degree." />
      <Cities />
    </>
  );
}
