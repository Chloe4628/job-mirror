import type { Metadata } from "next";
import RoleReport from "@/components/RoleReport";
import { byId, families } from "@/lib/data";

export function generateStaticParams() {
  return families.map((f) => ({ id: f.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return { title: `${byId(id).name_en} · JobMirror` };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <RoleReport f={byId(id)} />;
}
