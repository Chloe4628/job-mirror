import Link from "next/link";
import MixBar from "./MixBar";
import { CATEGORY_NOTE, grouped, yuan } from "@/lib/data";

export default function RoleList() {
  return (
    <div className="mt-8 border-t border-ink">
      {grouped().map((g) => (
        <div key={g.category} className="grid gap-2 border-b border-line py-8 md:grid-cols-[240px_1fr] md:gap-8">
          <div className="md:pt-3">
            <div className="serif text-[30px] leading-none">{g.category}</div>
            <p className="mt-2 max-w-[220px] text-[13px] leading-snug text-mute">{CATEGORY_NOTE[g.category]}</p>
          </div>
          <div>
            {g.roles.map((f) => (
              <Link key={f.id} href={`/role/${f.id}/`} className="group grid grid-cols-[1fr_auto] items-center gap-4 border-b border-line py-4 last:border-b-0 md:grid-cols-[1.1fr_1.3fr_160px_24px] md:gap-8">
                <div>
                  <div className="text-[18px] font-medium leading-tight group-hover:underline group-hover:decoration-line group-hover:underline-offset-4">{f.name_en}</div>
                  <div className="mt-1 text-[12px] tabular-nums text-mute">{yuan(f.pay_q[1])} median · {Math.round(f.mix.R)}% automatable</div>
                </div>
                <p className="hidden text-[13px] leading-snug text-mute md:block">{f.blurb_en}</p>
                <div className="hidden md:block"><MixBar mix={f.mix} /></div>
                <span className="text-mute transition group-hover:translate-x-1 group-hover:text-ink">→</span>
              </Link>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
