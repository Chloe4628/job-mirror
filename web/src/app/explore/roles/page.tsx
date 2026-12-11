import { PHOTO } from "@/lib/data";
import { PageHead } from "@/components/ui";
import RoleMap from "@/components/tools/RoleMap";

export const metadata = { title: "Role map · JobMirror" };

export default function Page() {
  return (
    <>
      <PageHead photo={PHOTO.roles} back={["/explore/", "Explore"]} eyebrow="Role map" title="Twenty roles on one chart." intro="Pay on the vertical axis. Switch the horizontal axis between automatable work, AI adoption and the change in demand." />
      <RoleMap />
    </>
  );
}
