import json, re, sys
import numpy as np, pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from load import load, FAM
from taxonomy import TAX, ACTIONS

OUT = sys.argv[1]
df = load()
df['desc_ok'] = df['岗位描述'].str.len() > 50
lo = pd.to_numeric(df['最低月薪'], errors='coerce'); hi = pd.to_numeric(df['最高月薪'], errors='coerce')
df['sal'] = ((lo + hi) / 2).where((lo > 500) & (hi < 200000))
AI_RE = r'(?<![A-Za-z/、，,])AI(?![A-Za-z/、，,]|软件|设计软件|等软件)|人工智能|大模型|AIGC|ChatGPT|GPT|DeepSeek|deepseek|智能体|Agent|AI工具|Midjourney|Copilot'
df['ai'] = df['岗位描述'].str.contains(AI_RE, regex=True)
YEARS = list(range(2020, 2027))
FILE_GB = {2020: 3.8, 2021: 12, 2022: 21, 2023: 48, 2024: 61, 2025: 76, 2026: 0.4}
SKILLS = {'Excel/Office': r'Excel|excel|Office|office|办公软件', '财务软件': r'用友|金蝶|财务软件|SAP|ERP', '英语': r'英语|英文|CET|六级|四级',
 'AI 工具': AI_RE, 'Python': r'Python|python', 'SQL': r'SQL|sql|数据库', 'PS/AI 设计软件': r'PS|Photoshop|Illustrator|CDR|AE|PR',
 '剪辑': r'剪辑|剪映', '普通话': r'普通话', '驾照': r'驾照|驾驶证', '数据分析': r'数据分析', '沟通能力': r'沟通', '抗压': r'抗压',
 'Java': r'Java|java', '前端框架': r'Vue|React|vue|react', '证书': r'证书|资格证|初级会计|中级会计|CPA'}

ok = df[df.desc_ok]
recent = df[(df.year >= 2024) & df.desc_ok]

overview = {
 'ai_rate': {y: round(float(ok[ok.year == y].ai.mean()) * 100, 2) for y in YEARS if (ok.year == y).sum() > 1000},
 'desc_coverage': {y: round(float(df[df.year == y].desc_ok.mean()) * 100, 1) for y in YEARS},
 'sample_per_year': {y: int((df.year == y).sum()) for y in YEARS},
 'file_gb': FILE_GB,
}

fams = []
centroid_texts = {}
for k, (name, pat) in FAM.items():
    f = df[df.fam == k]; fr = recent[recent.fam == k]
    texts = fr['岗位描述']
    centroid_texts[k] = ' '.join(texts.head(1500))
    tasks = []
    for tname, tre, lvl, why in TAX[k]:
        prev = float(texts.str.contains(tre, regex=True).mean()) if len(texts) else 0
        tasks.append({'name': tname, 'level': lvl, 'prevalence': round(prev * 100, 1), 'why': why})
    w = np.array([t['prevalence'] for t in tasks]) + 1e-9
    lv = np.array([t['level'] for t in tasks])
    mix = {L: round(float(w[lv == L].sum() / w.sum()) * 100, 1) for L in 'RYG'}
    share = {y: float((df[df.year == y].fam == k).mean()) for y in YEARS}
    base = share[2020] or 1e-9
    trend = {y: round(share[y] / base * 100, 1) for y in YEARS}
    sal = {y: (int(f[f.year == y].sal.median()) if f[f.year == y].sal.notna().sum() > 30 else None) for y in YEARS}
    fok = ok[ok.fam == k]
    ai = {y: round(float(fok[fok.year == y].ai.mean()) * 100, 2) for y in YEARS if (fok.year == y).sum() > 150}
    edu = (fr['学历要求'].value_counts(normalize=True).head(6) * 100).round(1).to_dict()
    exp = (fr['经验要求'].value_counts(normalize=True).head(6) * 100).round(1).to_dict()
    cities = fr[fr['工作城市'] != '']['工作城市'].value_counts().head(8).to_dict()
    skills = sorted(({'name': s, 'rate': round(float(texts.str.contains(r, regex=True).mean()) * 100, 1)} for s, r in SKILLS.items()), key=lambda x: -x['rate'])
    skills = [s for s in skills if s['rate'] >= 2][:8]
    titles = fr['招聘岗位'].value_counts().head(12).index.tolist()
    samp = fr[fr['岗位描述'].str.len().between(120, 400)].sample(min(4, len(fr)), random_state=7)
    samples = [{'title': r['招聘岗位'], 'city': r['工作城市'], 'year': int(r['year']), 'salary': (int(r['sal']) if pd.notna(r['sal']) else None), 'text': r['岗位描述'][:300]} for _, r in samp.iterrows()]
    fams.append({'id': k, 'name': name, 'pattern': pat, 'aliases': titles, 'n_total': int(len(f)), 'n_text': int(len(fr)),
                 'tasks': tasks, 'mix': mix, 'trend': trend, 'salary': sal, 'ai_rate': ai, 'edu': edu, 'exp': exp,
                 'cities': cities, 'skills': skills, 'samples': samples})

# 转型相似度：JD 文本字符 2-gram TF-IDF
ids = list(centroid_texts)
vec = TfidfVectorizer(analyzer='char', ngram_range=(2, 2), max_features=30000, sublinear_tf=True)
X = vec.fit_transform([centroid_texts[i] for i in ids])
S = cosine_similarity(X)
byid = {f['id']: f for f in fams}
CAND = {'cashier':['accountant','data','admin'],'accountant':['data','hr','trade'],'cs':['newmedia','hr','trade'],
 'hr':['data','admin','trade'],'admin':['hr','newmedia','data'],'newmedia':['designer','trade','data'],
 'telesales':['trade','newmedia','hr'],'trade':['newmedia','data','accountant'],'dev':['data','designer','newmedia'],
 'designer':['newmedia','dev','trade'],'data':['dev','accountant','newmedia'],'qc':['data','admin','hr']}
for i, a in enumerate(ids):
    cands = []
    for j, b in enumerate(ids):
        if b not in CAND[a]: continue
        fb = byid[b]
        g_gain = fb['mix']['G'] + fb['mix']['Y'] * 0.5 - (byid[a]['mix']['G'] + byid[a]['mix']['Y'] * 0.5)
        growth = fb['trend'][2026] / 100
        rel = S[i, j] - (S[:, j].sum() - 1) / (len(ids) - 1)
        score = rel * 3 * 0.6 + max(min(g_gain / 50, 1), -1) * 0.25 + min(growth, 2) / 2 * 0.15
        cands.append({'to': b, 'similarity': round(float(S[i, j]) * 100, 1), 'safer_by': round(float(g_gain), 1), 'score': round(float(score), 3)})
    byid[a]['transitions'] = sorted(cands, key=lambda c: -c['score'])[:3]
    # 差距技能：目标岗位常见、本岗位少见
    for c in byid[a]['transitions']:
        mine = {s['name']: s['rate'] for s in byid[a]['skills']}
        c['gap'] = [s['name'] for s in byid[c['to']]['skills'] if s['rate'] - mine.get(s['name'], 0) > 5][:4]

out = {'meta': {'source': '招聘平台A 2020-2026 年招聘数据（本地抽样）', 'sample_rows': int(len(df)), 'text_rows_2024_2026': int(len(recent)),
                'note': '每年在文件中均匀抽取 200 个位置、各连续读取 300 条。比例与趋势均基于样本估计，仅供展示。'},
       'overview': overview, 'actions': ACTIONS, 'families': fams}
json.dump(out, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1, default=int)
for f in fams:
    print(f['id'], f['n_text'], f['mix'], f['trend'][2026], f['ai_rate'], [ (c['to'],c['similarity']) for c in f['transitions']])
print(overview['ai_rate'])
