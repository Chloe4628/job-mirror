import Link from "next/link";
import type { ReactNode } from "react";

export function PageHead({ eyebrow, title, intro, back, photo }: { eyebrow: string; title: ReactNode; intro?: ReactNode; back?: [string, string]; photo?: string }) {
  return (
    <div className="relative overflow-hidden">
      {photo && (
        <>
          <div className="photo absolute inset-y-0 right-0 w-full md:w-[62%]" style={{ backgroundImage: `url(${photo})` }} />
          <div className="tint absolute inset-y-0 right-0 w-full md:w-[62%]" />
          <div className="absolute inset-0 bg-gradient-to-r from-paper via-paper/90 to-paper/10 md:via-paper/70" />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-paper" />
        </>
      )}
      <div className={`relative mx-auto max-w-[1120px] px-6 pt-16 md:pt-20 ${photo ? "pb-16 md:pb-24" : ""}`}>
        {back && <Link href={back[0]} className="text-[13px] text-mute hover:text-ink">← {back[1]}</Link>}
        <p className={`eyebrow ${back ? "mt-8" : ""}`}>{eyebrow}</p>
        <h1 className="serif mt-4 max-w-[860px] text-[48px] leading-[1.0] md:text-[72px]">{title}</h1>
        {intro && <p className="mt-6 max-w-[600px] text-[16px] leading-relaxed text-mute">{intro}</p>}
      </div>
    </div>
  );
}

export function Head({ n, title, note }: { n: string; title: string; note?: ReactNode }) {
  return (
    <div className="grid gap-4 border-t border-ink pt-6 md:grid-cols-[200px_1fr]">
      <span className="text-[12px] tabular-nums text-mute">{n}</span>
      <div>
        <h2 className="serif text-[40px] leading-none">{title}</h2>
        {note && <p className="mt-3 max-w-[620px] text-[14px] leading-relaxed text-mute">{note}</p>}
      </div>
    </div>
  );
}

export function Bars({ title, rows, max = 100, fmt = (v: number) => `${Math.round(v)}%` }: { title?: string; rows: [string, number, number?][]; max?: number; fmt?: (v: number) => string }) {
  return (
    <div>
      {title && <div className="eyebrow mb-4">{title}</div>}
      {rows.map(([k, v, ref]) => (
        <div key={k} className="mb-2.5">
          <div className="flex justify-between gap-4 text-[13px]"><span>{k}</span><span className="tabular-nums text-mute">{fmt(v)}</span></div>
          <div className="relative mt-1 h-[2px] bg-line">
            <div className="h-[2px] bg-ink" style={{ width: `${Math.min(100, (v / max) * 100)}%` }} />
            {ref !== undefined && <i className="absolute top-[-3px] h-[8px] w-px bg-auto" style={{ left: `${Math.min(100, (ref / max) * 100)}%` }} />}
          </div>
        </div>
      ))}
    </div>
  );
}

export function ToolCard({ href, n, title, text, tag }: { href: string; n: string; title: string; text: string; tag?: string }) {
  return (
    <Link href={href} className="group flex flex-col bg-paper p-7 transition hover:bg-sand">
      <div className="flex justify-between text-[12px] text-mute"><span className="tabular-nums">{n}</span>{tag && <span>{tag}</span>}</div>
      <div className="serif mt-8 text-[32px] leading-[1.05] group-hover:text-accent">{title}</div>
      <p className="mt-3 flex-1 text-[14px] leading-relaxed text-mute">{text}</p>
      <span className="mt-6 text-[13px] text-ink">Open <span className="inline-block transition group-hover:translate-x-1">→</span></span>
    </Link>
  );
}

export function Seg<T extends string>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="inline-flex flex-wrap gap-1 text-[13px]">
      {options.map(([v, l]) => (
        <button key={v} onClick={() => onChange(v)} className={`border px-3 py-1.5 transition ${v === value ? "border-ink bg-ink text-paper" : "border-line text-mute hover:border-ink hover:text-ink"}`}>{l}</button>
      ))}
    </div>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="eyebrow">{label}</span>
      <div className="mt-2">{children}</div>
    </label>
  );
}

export const selectCls = "w-full appearance-none border-b border-ink/70 bg-transparent py-2 pr-6 text-[16px] outline-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2210%22 height=%226%22><path d=%22M0 0l5 6 5-6z%22 fill=%22%2393a1b3%22/></svg>')] bg-no-repeat bg-[position:right_4px_center]";
export const inputCls = "w-full border-b border-ink/70 bg-transparent py-2 text-[16px] outline-none placeholder:text-faint";
