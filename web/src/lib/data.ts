import raw from "@/data/jobmirror.json";

export type Level = "R" | "Y" | "G";
export interface Task { name: string; name_en: string; level: Level; prevalence: number; why: string; why_en: string }
export interface Transition { to: string; similarity: number; safer_by: number; score: number; gap: string[] }
export interface Sample { title: string; city: string; year: number; salary: number | null; text: string }
export interface Family {
  id: string; name: string; name_en: string; blurb_en: string; pattern: string; aliases: string[]; n_total: number; n_text: number;
  tasks: Task[]; mix: Record<Level, number>; trend: Record<string, number>; salary: Record<string, number | null>;
  ai_rate: Record<string, number>; edu: Record<string, number>; exp: Record<string, number>;
  cities: Record<string, number>; premium: { n_ai: number; n_other: number; median_ai: number | null; median_other: number | null; pct: number | null }; skills: { name: string; name_en: string; rate: number }[]; samples: Sample[]; transitions: Transition[];
}
export interface Data {
  meta: { source: string; sample_rows: number; text_rows_2024_2026: number; note: string };
  overview: { ai_rate: Record<string, number>; desc_coverage: Record<string, number>; sample_per_year: Record<string, number>; file_gb: Record<string, number>; premium: { n: number; n_ai: number; median_ai: number; median_other: number; steps: { label: string; pct: number; se: number }[] } };
  actions_en: Record<Level, string>;
  families: Family[];
}

export const data = raw as unknown as Data;
export const families = data.families;
export const byId = (id: string) => families.find((f) => f.id === id)!;

export const LEVEL = {
  R: { name: "Automatable", short: "Auto", color: "#c4553a" },
  Y: { name: "Assisted", short: "Assist", color: "#c99a3b" },
  G: { name: "Human-led", short: "Human", color: "#4c7a64" },
} as const;

const CITY: Record<string, string> = {
  上海市: "Shanghai", 佛山市: "Foshan", 北京市: "Beijing", 南京市: "Nanjing", 合肥市: "Hefei", 宁波市: "Ningbo", 广州市: "Guangzhou",
  成都市: "Chengdu", 武汉市: "Wuhan", 深圳市: "Shenzhen", 石家庄市: "Shijiazhuang", 福州市: "Fuzhou", 苏州市: "Suzhou", 西安市: "Xi'an",
  郑州市: "Zhengzhou", 重庆市: "Chongqing", 长沙市: "Changsha", 青岛市: "Qingdao", 天津市: "Tianjin", 杭州市: "Hangzhou", 南京: "Nanjing",
};
const EDU: Record<string, string> = {
  大专: "Associate", 本科: "Bachelor's", 不限: "Not required", "中专/中技": "Vocational", 高中: "High school", 硕士: "Master's", 初中及以下: "Middle school", 博士: "PhD",
};
const EXP: Record<string, string> = {
  "1-3年": "1 to 3 yrs", 不限: "Not required", "3-5年": "3 to 5 yrs", "1年以下": "Under 1 yr", "5-10年": "5 to 10 yrs", 其他: "Other", "10年以上": "10+ yrs", "": "Unstated",
};
export const city = (s: string) => CITY[s] ?? (s || "Unstated");
export const edu = (s: string) => EDU[s] ?? s;
export const exp = (s: string) => EXP[s] ?? s;

const EN_KEYS: Record<string, string> = {
  cashier: "cashier teller cash bank", accountant: "accountant accounting bookkeeper finance tax audit", cs: "customer service support call center help desk",
  hr: "hr human resources recruiter recruiting talent payroll", admin: "admin administrator office receptionist assistant clerk secretary",
  newmedia: "social media content marketing tiktok douyin video creator", telesales: "telesales sales telemarketing phone sales",
  trade: "foreign trade export import sales international merchandiser", dev: "software developer engineer programmer java python frontend backend coder",
  designer: "graphic designer design visual artist ui", data: "data analyst analytics bi sql", qc: "quality inspector qc qa inspection",
};

export function matchFamily(q: string): Family[] {
  const s = q.trim().toLowerCase();
  if (!s) return [];
  const words = s.split(/\s+/);
  return families
    .map((f) => {
      let score = 0;
      const en = `${f.name_en.toLowerCase()} ${EN_KEYS[f.id]}`;
      for (const w of words) if (w.length > 1 && en.includes(w)) score += 5;
      if (f.name.includes(q.trim())) score += 10;
      try { if (new RegExp(f.pattern).test(q)) score += 8; } catch {}
      return { f, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.f);
}

export const years = (o: Record<string, unknown>) => Object.keys(o).sort();
export const HERO = "https://images.unsplash.com/photo-1449247709967-d4461a6a6103?auto=format&fit=crop&w=2400&q=80";
export const WINDOW = "https://images.unsplash.com/photo-1562664348-79d75d711cb4?auto=format&fit=crop&w=2000&q=80";
export const LIGHT = "https://images.unsplash.com/photo-1528398973228-8335c2bc0482?auto=format&fit=crop&w=2000&q=80";
