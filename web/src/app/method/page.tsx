import { data } from "@/lib/data";

const steps = [
  ["抽样", "从 2020 至 2026 年每年的招聘数据文件中均匀选取 200 个位置，各连续读取 300 条，共 42 万条。原始数据保留在本地，不上传。"],
  ["岗位归并", "用岗位名关键词把杂乱的岗位名称归并为 12 个岗位族，例如 出纳、客服专员、新媒体运营。"],
  ["任务归纳", "阅读高频的岗位职责条目，为每个岗位族整理 6 至 7 项典型任务，并用关键词统计每项任务在 JD 中的出现率。"],
  ["红黄绿判断", "依据规则化程度、输入是否已数字化、是否依赖现场人际或担责三个维度给每项任务定级，只分三档，不输出概率。"],
  ["市场信号", "统计各岗位族的招聘占比变化、薪资中位数、学历经验要求，以及 JD 中提及 AI 的比例。"],
  ["转型推荐", "在候选方向中，按 JD 文本相近度、人的优势任务占比和需求增长综合排序，并比较两类岗位的技能要求得出需补技能。"],
];

const limits = [
  "数据来自单一招聘平台，偏向中小民营企业与大专本科学历岗位，不能代表全部劳动力市场。",
  "JD 反映的是雇主写下的要求，和员工实际的工作内容存在差距。",
  "招聘数量不等于实际录用人数，占比变化也可能受平台自身业务变化影响。",
  "2020 至 2022 年的样本大多没有岗位描述，涉及文本的指标主要依据 2023 年以后的数据。",
  "红黄绿等级来自团队依据评分维度的判断，属于专家规则，可能存在主观偏差。",
  "所有比例均为抽样估计，适合看方向和相对差异，不适合当作精确数值引用。",
];

export default function Method() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-5 py-10">
      <h1 className="text-2xl font-bold">方法与局限</h1>
      <div className="card">
        <h2 className="font-semibold">数据来源</h2>
        <p className="mt-2 text-sm text-slate-600">{data.meta.source}。{data.meta.note}</p>
        <div className="mt-4 grid grid-cols-4 gap-2 text-center text-xs md:grid-cols-7">
          {Object.entries(data.overview.desc_coverage).map(([y, v]) => (
            <div key={y} className="rounded-lg bg-slate-50 p-2">
              <div className="font-semibold">{y}</div>
              <div className="text-slate-500">原始 {data.overview.file_gb[y]} GB</div>
              <div className="text-slate-500">含描述 {v}%</div>
            </div>
          ))}
        </div>
      </div>
      <div className="card">
        <h2 className="font-semibold">分析流程</h2>
        <ol className="mt-4 space-y-4">
          {steps.map(([t, d], i) => (
            <li key={t} className="flex gap-4">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand text-sm text-white">{i + 1}</span>
              <div><div className="font-medium">{t}</div><p className="text-sm text-slate-600">{d}</p></div>
            </li>
          ))}
        </ol>
      </div>
      <div className="card">
        <h2 className="font-semibold">局限与说明</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-600">
          {limits.map((l) => <li key={l}>{l}</li>)}
        </ul>
      </div>
    </div>
  );
}
