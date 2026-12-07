"""AI skill premium: salary of postings that mention AI vs those that don't.
Usage: python3 premium.py ../web/src/data/jobmirror.json"""
import json, sys
import numpy as np, pandas as pd
from load import load

AI = r'(?<![A-Za-z/、，,])AI(?![A-Za-z/、，,]|软件|设计软件|等软件)|人工智能|大模型|AIGC|ChatGPT|GPT|DeepSeek|deepseek|智能体|AI工具|Midjourney|Copilot'
df = load()
df = df[df['岗位描述'].str.len() > 50]
lo = pd.to_numeric(df['最低月薪'], errors='coerce'); hi = pd.to_numeric(df['最高月薪'], errors='coerce')
df['sal'] = ((lo + hi) / 2).where((lo > 1000) & (hi < 150000) & (hi >= lo))
df['ai'] = df['岗位描述'].str.contains(AI, regex=True)
d = df[(df.year >= 2023) & df.sal.notna()].copy()
d['fam2'] = d.fam.replace('', 'other')
y = np.log(d.sal.values)

def coef(cols):
    X = pd.get_dummies(d[cols].astype(str), drop_first=True).astype(float) if cols else pd.DataFrame(index=d.index)
    X.insert(0, 'ai', d.ai.astype(float)); X.insert(0, 'const', 1.0)
    A = X.values
    b = np.linalg.lstsq(A, y, rcond=None)[0]
    e = y - A @ b; s2 = e @ e / (len(y) - A.shape[1])
    se = np.sqrt(np.linalg.inv(A.T @ A)[1, 1] * s2)
    return round(float(np.exp(b[1]) - 1) * 100, 1), round(float(se) * 100, 1)

steps = [
 ('No controls', []),
 ('Same role', ['fam2']),
 ('Same role and year', ['fam2', 'year']),
 ('Also same education and experience', ['fam2', 'year', '学历要求', '经验要求']),
]
prem = {'n': int(len(d)), 'n_ai': int(d.ai.sum()), 'median_ai': int(d[d.ai].sal.median()), 'median_other': int(d[~d.ai].sal.median()),
        'steps': [{'label': l, 'pct': coef(c)[0], 'se': coef(c)[1]} for l, c in steps]}
print(prem)

p = sys.argv[1]
j = json.load(open(p, encoding='utf-8'))
j['overview']['premium'] = prem
for f in j['families']:
    g = d[d.fam == f['id']]
    a, n = g[g.ai], g[~g.ai]
    f['premium'] = {'n_ai': int(len(a)), 'n_other': int(len(n)),
                    'median_ai': int(a.sal.median()) if len(a) else None, 'median_other': int(n.sal.median()) if len(n) else None,
                    'pct': round(float(a.sal.median() / n.sal.median() - 1) * 100, 1) if len(a) >= 20 else None}
json.dump(j, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
