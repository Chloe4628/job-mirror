import { PHOTO } from "@/lib/data";
import { PageHead } from "@/components/ui";
import Benchmark from "@/components/tools/Benchmark";

export const metadata = { title: "Job ad benchmark · JobMirror" };

export default function Page() {
  return (
    <>
      <PageHead photo={PHOTO.benchmark} back={["/employers/", "For employers"]} eyebrow="Job ad benchmark" title="How your job ad compares." intro="Enter the role, the offer and the description. We compare pay, requirements, benefits and skills with competing postings, and grade the work the description lists." />
      <Benchmark />
    </>
  );
}
