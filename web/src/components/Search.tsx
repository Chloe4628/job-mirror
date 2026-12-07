"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { matchFamily, families } from "@/lib/data";

const EXAMPLES = ["Cashier", "Customer service", "Social media", "Developer", "Designer"];

export default function Search() {
  const [q, setQ] = useState("");
  const [miss, setMiss] = useState(false);
  const router = useRouter();
  const hits = matchFamily(q).slice(0, 3);
  const go = (id: string) => router.push(`/role/${id}/`);
  const submit = () => (hits[0] ? go(hits[0].id) : setMiss(true));
  return (
    <div className="w-full max-w-[520px]">
      <div className="flex items-center border-b border-ink/80 pb-2">
        <input
          value={q}
          onChange={(e) => { setQ(e.target.value); setMiss(false); }}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder="Your job title"
          className="flex-1 bg-transparent text-[19px] outline-none placeholder:text-faint"
        />
        <button onClick={submit} className="text-[14px] font-medium hover:opacity-60">Look it up →</button>
      </div>
      <div className="mt-3 min-h-6 text-[13px] text-mute">
        {q && hits.length > 0 && (
          <span>
            Closest match:{" "}
            {hits.map((f, i) => (
              <span key={f.id}>
                {i > 0 && ", "}
                <button onClick={() => go(f.id)} className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink">{f.name_en}</button>
              </span>
            ))}
          </span>
        )}
        {miss && <span>We have not covered that role yet. The {families.length} roles we have are listed below.</span>}
        {!q && (
          <span>
            Try{" "}
            {EXAMPLES.map((e, i) => (
              <span key={e}>
                {i > 0 && " · "}
                <button onClick={() => setQ(e)} className="hover:text-ink">{e}</button>
              </span>
            ))}
          </span>
        )}
      </div>
    </div>
  );
}
