import { PHOTO } from "@/lib/data";
import { PageHead } from "@/components/ui";
import PayCalc from "@/components/tools/PayCalc";

export const metadata = { title: "Pay calculator · JobMirror" };

export default function Page() {
  return (
    <>
      <PageHead photo={PHOTO.pay} back={["/you/", "For you"]} eyebrow="Pay calculator" title="What the market pays for your job." intro="Set the role, the city and your background. The estimate comes from a pay model fitted on half a million postings since 2024." />
      <PayCalc />
    </>
  );
}
