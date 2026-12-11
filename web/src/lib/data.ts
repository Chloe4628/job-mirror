import ov from "@/data/overview.json";
import rl from "@/data/roles.json";
import md from "@/data/model.json";

export type Level = "R" | "Y" | "G";
export type Mix = Record<Level, number>;
export interface Task { name_en: string; level: Level; prevalence: number; why_en: string }
export interface Share { id: string; en: string; share: number }
export interface Transition { to: string; similarity: number; safer_by: number; pay: number | null; gap: string[] }
export interface Employer { name: string; n: number; median: number | null; city: string; industry: string; size: string }
export interface Role {
  id: string; category: string; name: string; name_en: string; blurb_en: string; pattern: string;
  n_total: number; n_recent: number; n_text: number; tasks: Task[]; mix: Mix;
  share: Record<string, number>; pay: Record<string, number | null>; pay_q: [number, number, number]; ai_rate: Record<string, number | null>;
  edu: Share[]; exp: Share[]; size: Share[]; ftype: Share[]; industry: Share[];
  cities: { id: string; en: string; n: number; median: number | null }[];
  skills: { id: string; name: string; rate: number; lift: number | null }[];
  employers: Employer[];
  premium: { n_ai: number; n_other: number; median_ai: number | null; median_other: number | null; pct: number | null };
  welfare: { id: string; en: string; rate: number; all: number }[];
  edu_cdf: number[]; exp_cdf: number[]; transitions: Transition[];
}
export interface Skill { id: string; name: string; group: string; re: string; n: number; rate: Record<string, number>; median: number; premium: number | null; growth: number | null; roles: { id: string; rate: number }[] }
export interface City { id: string; en: string; lon: number; lat: number; n: number; median: number; ai: number; top: string[]; bach: number; share: number }
export interface Overview {
  meta: { rows: number; recent: number; recent_text: number; months: string; model_r2: number };
  ai_rate: Record<string, number>; desc_coverage: Record<string, number>;
  premium: { n: number; n_ai: number; median_ai: number; median_other: number; steps: { label: string; pct: number; se: number }[] };
  pulse: { m: string; n: number; median: number; ai: number | null; bach: number; entry: number }[];
  categories: string[]; cat_share: Record<string, Record<string, number>>;
  industries: { id: string; en: string; share: number; median: number; ai: number; ai_y: Record<string, number> }[];
  cities: City[]; skills: Skill[];
  roles: { id: string; category: string; name_en: string; n: number; median: number; auto: number; human: number; mix: Mix; ai: number; growth: number | null; share: Record<string, number> }[];
  welfare: { id: string; en: string; rate: number; by_size: Record<string, number> }[];
}
export interface Model {
  intercept: number; coef: Record<string, Record<string, number>>; band: Record<string, [number, number]>; r2: number; n: number;
  levels: Record<"city" | "edu" | "exp" | "size", { id: string; en: string }[]>; counts: Record<string, number>;
}

export const overview = ov as unknown as Overview;
export const roles = rl as unknown as Role[];
export const model = md as unknown as Model;
export const byId = (id: string) => roles.find((r) => r.id === id)!;
export const skillById = (id: string) => overview.skills.find((s) => s.id === id);

export const CATEGORY_ORDER = ["Finance", "Sales & service", "People & admin", "Marketing & design", "Tech & data", "Operations", "Education"];
export const CATEGORY_NOTE: Record<string, string> = {
  Finance: "Money in, money out, and the paperwork that proves it.",
  "Sales & service": "Talking to customers, by phone, chat or in person.",
  "People & admin": "Hiring, onboarding and keeping an office running.",
  "Marketing & design": "Content, campaigns and the visuals behind them.",
  "Tech & data": "Building software, products and the numbers behind them.",
  Operations: "Factories, warehouses, buying and moving goods.",
  Education: "Teaching and tutoring, mostly outside public schools.",
};
export const grouped = () => CATEGORY_ORDER.map((c) => ({ category: c, roles: roles.filter((r) => r.category === c) })).filter((g) => g.roles.length);

export const LEVEL = {
  R: { name: "Automatable", short: "Auto", color: "#ff7a66" },
  Y: { name: "Assisted", short: "Assist", color: "#f2c14e" },
  G: { name: "Human-led", short: "Human", color: "#4fd1b0" },
} as const;

export const CAT_COLOR: Record<string, string> = {
  Finance: "#9aa7ff", "Sales & service": "#ff7a66", "People & admin": "#f2c14e", "Marketing & design": "#e58fd0",
  "Tech & data": "#58b8ff", Operations: "#4fd1b0", Education: "#7b8a9c",
};

export const yuan = (v: number | null | undefined) => (v == null ? "n/a" : `¥${Math.round(v).toLocaleString()}`);
export const k = (v: number) => `¥${(v / 1000).toFixed(v % 1000 ? 1 : 0)}k`;

const EN_KEYS: Record<string, string> = {
  cashier: "cashier teller cash bank", accountant: "accountant accounting bookkeeper finance tax audit", cs: "customer service support call center help desk",
  hr: "hr human resources recruiter recruiting talent payroll", admin: "admin administrator office receptionist assistant clerk secretary",
  newmedia: "social media content marketing tiktok douyin video creator", telesales: "telesales telemarketing phone sales",
  trade: "foreign trade export import international merchandiser", dev: "software developer programmer java python frontend backend coder",
  designer: "graphic designer design visual artist ui", data: "data analyst analytics bi sql", qc: "quality inspector qc qa inspection",
  sales: "sales representative salesperson account manager business development real estate agent", purchasing: "purchasing buyer procurement sourcing",
  warehouse: "warehouse stock keeper inventory logistics", worker: "factory worker production operator assembly line",
  driver: "driver delivery chauffeur truck", teacher: "teacher tutor instructor education trainer", pm: "product manager pm product owner",
  engineer: "mechanical electrical engineer hardware automation manufacturing",
};

export function matchRole(q: string): Role[] {
  const s = q.trim().toLowerCase();
  if (!s) return [];
  const words = s.split(/\s+/);
  return roles
    .map((f) => {
      let score = 0;
      const en = `${f.name_en.toLowerCase()} ${EN_KEYS[f.id] ?? ""}`;
      for (const w of words) if (w.length > 1 && en.includes(w)) score += 5;
      if (f.name.includes(q.trim())) score += 10;
      try { if (new RegExp(f.pattern).test(q)) score += 8; } catch {}
      return { f, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.f);
}

export const keys = (o: Record<string, unknown>) => Object.keys(o).sort();

/** Predicted monthly pay from the log-linear model. */
export function predictPay(p: { role: string; city: string; edu: string; exp: string; size: string; year?: string }) {
  const c = model.coef;
  const lvl = (f: string, v: string) => c[f][v] ?? 0;
  const logp = model.intercept + lvl("role", p.role) + lvl("city", p.city) + lvl("edu", p.edu) + lvl("exp", p.exp) + lvl("size", p.size) + lvl("year", p.year ?? "2026");
  const b = model.band[p.role || "other"] ?? [-0.25, 0.25];
  const r = (x: number) => Math.round(Math.exp(x) / 100) * 100;
  return { mid: r(logp), lo: r(logp + b[0]), hi: r(logp + b[1]), n: model.counts[`${p.role || "other"}|${p.city}`] ?? 0 };
}

// Unsplash photos (free to use under the Unsplash License).
const U = (id: string, w = 2000) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;
export const PHOTO = {
  hero: U("1477959858617-67f85cf4f1df", 2400),
  band: U("1514565131-fce0801e5785"),
  explore: U("1451187580459-43490279c0fa"),
  you: U("1498050108023-c5249f4df085"),
  employers: U("1486406146926-c627a92ad1ab"),
  method: U("1518770660439-4636190af475"),
  pulse: U("1480714378408-67cf0d13bc1b"),
  roles: U("1497366216548-37526070297c"),
  skills: U("1555066931-4365d14bab8c"),
  cities: U("1545893835-abaa50cbe628"),
  pay: U("1460925895917-afdab827c52f"),
  match: U("1521737604893-d14cc237f11d"),
  benchmark: U("1542744173-8e7e53415bb0"),
  team: U("1522071820081-009f0129c71c"),
};
export const CAT_PHOTO: Record<string, string> = {
  Finance: U("1554224155-6726b3ff858f"),
  "Sales & service": U("1556761175-5973dc0f32e7"),
  "People & admin": U("1521737604893-d14cc237f11d"),
  "Marketing & design": U("1561070791-2526d30994b5"),
  "Tech & data": U("1555066931-4365d14bab8c"),
  Operations: U("1553413077-190dd305871c"),
  Education: U("1503676260728-1c00da094a0b"),
};
