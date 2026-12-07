import type { Level } from "./data";

// Keyword rules for a task the user types in. English and Chinese.
const RULES: Record<Level, [RegExp, string][]> = {
  G: [
    [/\bnegotiat|\bbargain|谈判|议价/i, "negotiation"],
    [/\bvisit|\bon[- ]site|\bin person|\btravel|\btrade fair|\bexhibition|拜访|现场|出差|展会/i, "being there in person"],
    [/\binterview|\bhire|\bhiring|面试|录用/i, "judging people"],
    [/\bcomplain|\bdispute|\bangry|\bupset|投诉|纠纷|安抚/i, "handling upset people"],
    [/\bmanage (a |\bthe |\bmy )?team|\bmentor|\bcoach|\btrain(ing)? (new|\bstaff|\bcolleagues)|带团队|培训新人|辅导/i, "leading people"],
    [/\bapprove|\bsign off|\bdecide|\bresponsib|\baccountab|审批|签字|决策|负责人/i, "accountability"],
    [/\bclient|\bcustomer relation|\bpartner|\brelationship|关系|客户维护|合作方/i, "relationships"],
    [/\bcash|\bsafe|\bvault|现金|保险柜/i, "handling physical cash"],
    [/\binspect|\brepair|\binstall|\bwarehouse|驾驶|\bdrive|检修|安装|仓库/i, "physical work"],
    [/\bpersuad|\bpitch to|\bpresent to|\bclose (the )?(deal|\bsale)|说服|成交|签单/i, "persuasion"],
  ],
  Y: [
    [/\bwrite|\bdraft|\bcopy|\barticle|\bpost content|撰写|文案|起草/i, "writing"],
    [/\bdesign|\blayout|\bposter|\blogo|设计/i, "design"],
    [/\bedit|\bvideo|剪辑|视频/i, "editing"],
    [/\banaly|\binsight|\bresearch|调研|分析/i, "analysis"],
    [/\bplan(?:s|ning|ned)?\b|\bstrategy|\bcampaign|\bbudget|\bforecast|策划|计划|预算|预测/i, "planning"],
    [/\bcode|\bprogram|\bdevelop|\bdebug|\btest|编程|开发|测试/i, "coding"],
    [/\breview|\bcheck|\baudit|\bproofread|审核|校对/i, "reviewing"],
    [/\bpresentation|\bslides|\bppt|演示/i, "presentations"],
  ],
  R: [
    [/\bcompile|\bsummar|\bweekly report|\bdaily report|\bmonthly report|汇总|日报|周报|月报|报表/i, "routine reporting"],
    [/\benter|\binput|\bdata entry|\brecord|\blog |\blogging|录入|登记|记录/i, "data entry"],
    [/\breconcil|\bmatch|对账|核对/i, "matching records"],
    [/\bschedul|\bcalendar|\bbook (a )?meeting|\bappointment|排班|预约|安排会议/i, "scheduling"],
    [/\binvoice|\breceipt|\breimburs|发票|报销/i, "paperwork"],
    [/\bspreadsheet|\bexcel|表格/i, "spreadsheets"],
    [/\btranslat|翻译/i, "translation"],
    [/\btranscri|\bminutes|纪要/i, "transcription"],
    [/\bsort|\bfile |\bfiling|\barchive|归档|整理/i, "filing"],
    [/\breply to (emails|\bmessages)|\banswer (faq|\bquestions)|\brespond to inquir|回复|答复|咨询/i, "routine replies"],
    [/\bpayroll|\battendance|考勤|工资/i, "payroll and attendance"],
    [/\bscreen (resumes|\bcvs)|筛选简历/i, "screening"],
    [/\bpublish|\bpost (on|\bto)|\bupload|发布|上传/i, "publishing"],
    [/\bcalculat|\bcount|统计|计算/i, "calculation"],
    [/\bcall list|\bcold call|外呼/i, "scripted calls"],
  ],
};

export interface Classified { level: Level; reasons: string[]; confident: boolean }

export function classify(text: string): Classified {
  const hits: Record<Level, string[]> = { R: [], Y: [], G: [] };
  (Object.keys(RULES) as Level[]).forEach((l) => RULES[l].forEach(([re, why]) => re.test(text) && hits[l].push(why)));
  // A single human-led signal outweighs routine signals: the task cannot be fully handed off.
  if (hits.G.length) return { level: "G", reasons: hits.G, confident: true };
  if (hits.Y.length && hits.Y.length >= hits.R.length) return { level: "Y", reasons: hits.Y, confident: true };
  if (hits.R.length) return { level: "R", reasons: hits.R, confident: true };
  return { level: "Y", reasons: [], confident: false };
}
