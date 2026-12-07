"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { matchFamily, families } from "@/lib/data";

const EXAMPLES = ["出纳", "客服专员", "新媒体运营", "Java开发", "外贸业务员", "平面设计"];

export default function Search() {
  const [q, setQ] = useState("");
  const [miss, setMiss] = useState(false);
  const router = useRouter();
  const hits = matchFamily(q).slice(0, 4);
  const go = (id: string) => router.push(`/job/${id}/`);
  const submit = () => {
    if (hits[0]) go(hits[0].id);
    else setMiss(true);
  };
  return (
    <div className="w-full max-w-2xl">
      <div className="flex gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm focus-within:ring-2 focus-within:ring-brand/30">
        <input
          value={q}
          onChange={(e) => { setQ(e.target.value); setMiss(false); }}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder="输入你的岗位名称，例如 出纳、客服、新媒体运营"
          className="flex-1 bg-transparent px-3 py-2 text-base outline-none"
        />
        <button onClick={submit} className="rounded-xl bg-brand px-5 py-2 font-medium text-white hover:opacity-90">开始体检</button>
      </div>
      {q && hits.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2 text-sm">
          <span className="text-slate-500">匹配到岗位族</span>
          {hits.map((f) => (
            <button key={f.id} onClick={() => go(f.id)} className="rounded-full bg-brand/10 px-3 py-1 text-brand hover:bg-brand/20">{f.name}</button>
          ))}
        </div>
      )}
      {miss && (
        <p className="mt-2 text-sm text-slate-500">暂未收录这个岗位，当前原型覆盖 {families.length} 个岗位族，可以从下方选择最接近的一个。</p>
      )}
      {!q && (
        <div className="mt-3 flex flex-wrap gap-2 text-sm text-slate-500">
          试试
          {EXAMPLES.map((e) => (
            <button key={e} onClick={() => setQ(e)} className="rounded-full border border-slate-200 bg-white px-3 py-0.5 hover:border-brand hover:text-brand">{e}</button>
          ))}
        </div>
      )}
    </div>
  );
}
