import raw from "@/data/jobmirror.json";

export type Level = "R" | "Y" | "G";
export interface Task { name: string; level: Level; prevalence: number; why: string }
export interface Transition { to: string; similarity: number; safer_by: number; score: number; gap: string[] }
export interface Sample { title: string; city: string; year: number; salary: number | null; text: string }
export interface Family {
  id: string; name: string; pattern: string; aliases: string[]; n_total: number; n_text: number;
  tasks: Task[]; mix: Record<Level, number>; trend: Record<string, number>; salary: Record<string, number | null>;
  ai_rate: Record<string, number>; edu: Record<string, number>; exp: Record<string, number>;
  cities: Record<string, number>; skills: { name: string; rate: number }[]; samples: Sample[]; transitions: Transition[];
}
export interface Data {
  meta: { source: string; sample_rows: number; text_rows_2024_2026: number; note: string };
  overview: { ai_rate: Record<string, number>; desc_coverage: Record<string, number>; sample_per_year: Record<string, number>; file_gb: Record<string, number> };
  actions: Record<Level, string>;
  families: Family[];
}

export const data = raw as unknown as Data;
export const families = data.families;
export const byId = (id: string) => families.find((f) => f.id === id)!;

export const LEVEL = {
  R: { label: "红", name: "AI 可接手", color: "#e5484d", bg: "bg-red/10", text: "text-red" },
  Y: { label: "黄", name: "人机协作", color: "#f5a524", bg: "bg-yellow/15", text: "text-yellow" },
  G: { label: "绿", name: "人的优势", color: "#30a46c", bg: "bg-green/10", text: "text-green" },
} as const;

export function matchFamily(q: string): Family[] {
  const s = q.trim();
  if (!s) return [];
  const scored = families.map((f) => {
    let score = 0;
    if (f.name.includes(s) || s.includes(f.name.split("/")[0])) score += 10;
    try { if (new RegExp(f.pattern).test(s)) score += 8; } catch {}
    for (const a of f.aliases) {
      if (a === s) score += 6;
      else if (a.includes(s) || s.includes(a)) score += 3;
    }
    for (const ch of new Set(s)) if (f.name.includes(ch)) score += 0.5;
    return { f, score };
  });
  return scored.filter((x) => x.score >= 1).sort((a, b) => b.score - a.score).map((x) => x.f);
}

export const years = (o: Record<string, unknown>) => Object.keys(o).sort();
