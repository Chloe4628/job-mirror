"""Turn the derived rows from extract.py (v2/y*.tsv.gz) into the site's JSON files.
Usage: python3 aggregate.py ROWS_DIR OUT_DIR
Writes OUT_DIR/overview.json, OUT_DIR/model.json and OUT_DIR/roles.json."""
import glob, gzip, json, math, os, re, sys
from collections import Counter, defaultdict
import numpy as np

here = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, here)
from skills import SKILLS, WELFARE

src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
ROLES = json.load(open(os.path.join(here, 'roles.json'), encoding='utf-8'))
RID = [r['id'] for r in ROLES]
AI = {'llm', 'aigc', 'prompt', 'ai'}
SKN = {i: (n, g) for i, n, g, _ in SKILLS}
SKRE = {i: p for i, _, _, p in SKILLS}
WF = [n for n, _ in WELFARE]

# --- load ---------------------------------------------------------------------------------------
rows = []
for f in sorted(glob.glob(os.path.join(src, 'y*.tsv.gz'))):
    for l in gzip.open(f, 'rt', encoding='utf-8'):
        p = l.rstrip('\n').split('\t')
        if len(p) != 18: continue
        ym, fam, cty, prov, lo, hi, ed, ex, ind, size, ft, wt, hc, welf, sk, tk, comp, hasd = p
        try:
            lo, hi = float(lo), float(hi)
            pay = (lo + hi) / 2 if hi >= lo > 0 else None
        except ValueError:
            pay = None
        if pay is not None and not (1500 <= pay <= 100000): pay = None
        sks = set(sk.split(';')) if sk else set()
        rows.append(dict(ym=ym, y=ym[:4], fam=fam, city=cty or prov, prov=prov, pay=pay, edu=ed, exp=ex, ind=ind, size=size,
                         ft=ft, welf=welf, sk=sks, tk=[int(t) for t in tk.split(';')] if tk else [], comp=comp.strip(),
                         d=hasd == '1', ai=bool(sks & AI)))
print('rows', len(rows))
YEARS = [str(y) for y in range(2020, 2027)]
RECENT = {'2024', '2025', '2026'}


def med(v):
    v = sorted(x for x in v if x is not None)
    return round(v[len(v) // 2]) if v else None


def q(v, p):
    v = sorted(x for x in v if x is not None)
    return round(v[min(len(v) - 1, int(p * len(v)))]) if v else None


def pct(a, b): return round(100 * a / b, 1) if b else None


def rnd(x, k=1): return None if x is None else round(x, k)


# --- English labels ------------------------------------------------------------------------------
CITY = {  # name: (English, lon, lat)
 '北京市': ('Beijing', 116.4, 39.9), '上海市': ('Shanghai', 121.47, 31.23), '广州市': ('Guangzhou', 113.26, 23.13), '深圳市': ('Shenzhen', 114.06, 22.54),
 '成都市': ('Chengdu', 104.07, 30.57), '郑州市': ('Zhengzhou', 113.62, 34.75), '西安市': ('Xi\'an', 108.94, 34.34), '杭州市': ('Hangzhou', 120.16, 30.27),
 '合肥市': ('Hefei', 117.23, 31.82), '武汉市': ('Wuhan', 114.31, 30.59), '南京市': ('Nanjing', 118.8, 32.06), '青岛市': ('Qingdao', 120.38, 36.07),
 '苏州市': ('Suzhou', 120.59, 31.3), '重庆市': ('Chongqing', 106.55, 29.56), '石家庄市': ('Shijiazhuang', 114.51, 38.04), '天津市': ('Tianjin', 117.2, 39.13),
 '长沙市': ('Changsha', 112.94, 28.23), '沈阳市': ('Shenyang', 123.43, 41.8), '佛山市': ('Foshan', 113.12, 23.02), '长春市': ('Changchun', 125.32, 43.82),
 '福州市': ('Fuzhou', 119.3, 26.08), '东莞市': ('Dongguan', 113.75, 23.02), '太原市': ('Taiyuan', 112.55, 37.87), '无锡市': ('Wuxi', 120.31, 31.49),
 '哈尔滨市': ('Harbin', 126.53, 45.8), '南昌市': ('Nanchang', 115.86, 28.68), '厦门市': ('Xiamen', 118.09, 24.48), '宁波市': ('Ningbo', 121.55, 29.87),
 '保定市': ('Baoding', 115.46, 38.87), '大连市': ('Dalian', 121.61, 38.91), '贵阳市': ('Guiyang', 106.63, 26.65), '常州市': ('Changzhou', 119.97, 31.81),
 '昆明市': ('Kunming', 102.83, 24.88), '南宁市': ('Nanning', 108.37, 22.82), '廊坊市': ('Langfang', 116.68, 39.54), '惠州市': ('Huizhou', 114.42, 23.11),
 '芜湖市': ('Wuhu', 118.43, 31.35), '烟台市': ('Yantai', 121.45, 37.46), '潍坊市': ('Weifang', 119.16, 36.71), '徐州市': ('Xuzhou', 117.28, 34.2),
 '洛阳市': ('Luoyang', 112.45, 34.62), '临沂市': ('Linyi', 118.36, 35.1), '兰州市': ('Lanzhou', 103.83, 36.06), '珠海市': ('Zhuhai', 113.58, 22.27),
 '唐山市': ('Tangshan', 118.18, 39.63), '海口市': ('Haikou', 110.2, 20.04), '南通市': ('Nantong', 120.89, 31.98), '温州市': ('Wenzhou', 120.7, 28.0),
 '嘉兴市': ('Jiaxing', 120.75, 30.75), '中山市': ('Zhongshan', 113.39, 22.52), '金华市': ('Jinhua', 119.65, 29.08), '乌鲁木齐市': ('Urumqi', 87.62, 43.83),
 '呼和浩特市': ('Hohhot', 111.75, 40.84), '泉州市': ('Quanzhou', 118.68, 24.87), '邯郸市': ('Handan', 114.54, 36.63), '扬州市': ('Yangzhou', 119.41, 32.39),
 '沧州市': ('Cangzhou', 116.84, 38.3), '济南市': ('Jinan', 117.12, 36.65), '济宁市': ('Jining', 116.59, 35.41), '绍兴市': ('Shaoxing', 120.58, 30.0),
 '新乡市': ('Xinxiang', 113.93, 35.3), '台州市': ('Taizhou', 121.42, 28.66), '开封市': ('Kaifeng', 114.31, 34.8), '银川市': ('Yinchuan', 106.23, 38.49),
 '邢台市': ('Xingtai', 114.5, 37.07), '秦皇岛市': ('Qinhuangdao', 119.6, 39.94), '盐城市': ('Yancheng', 120.16, 33.35), '淄博市': ('Zibo', 118.05, 36.81),
 '江门市': ('Jiangmen', 113.08, 22.58), '威海市': ('Weihai', 122.12, 37.51), '西宁市': ('Xining', 101.78, 36.62), '拉萨市': ('Lhasa', 91.11, 29.65),
 '镇江市': ('Zhenjiang', 119.43, 32.19), '襄阳市': ('Xiangyang', 112.14, 32.04), '宜昌市': ('Yichang', 111.29, 30.69), '赣州市': ('Ganzhou', 114.93, 25.83),
 '桂林市': ('Guilin', 110.29, 25.27), '三亚市': ('Sanya', 109.51, 18.25), '绵阳市': ('Mianyang', 104.68, 31.47), '株洲市': ('Zhuzhou', 113.13, 27.83),
 '包头市': ('Baotou', 109.84, 40.66), '鞍山市': ('Anshan', 122.99, 41.11), '吉林市': ('Jilin', 126.55, 43.84), '湖州市': ('Huzhou', 120.09, 30.89),
 '泰州市': ('Taizhou (JS)', 119.92, 32.46), '连云港市': ('Lianyungang', 119.22, 34.6), '淮安市': ('Huai\'an', 119.02, 33.61), '漳州市': ('Zhangzhou', 117.65, 24.51),
 '蚌埠市': ('Bengbu', 117.39, 32.92), '南阳市': ('Nanyang', 112.53, 33.0), '肇庆市': ('Zhaoqing', 112.47, 23.05), '汕头市': ('Shantou', 116.68, 23.35),
 '柳州市': ('Liuzhou', 109.41, 24.33), '遵义市': ('Zunyi', 106.93, 27.73), '宿迁市': ('Suqian', 118.28, 33.96), '日照市': ('Rizhao', 119.53, 35.42),
}
EDU = {'不限': 'Not required', '初中及以下': 'Middle school', '高中': 'High school', '中专/中技': 'Vocational', '大专': "Associate",
       '本科': "Bachelor's", '硕士': "Master's", '博士': 'PhD'}
EDU_RANK = {'不限': 0, '初中及以下': 1, '高中': 2, '中专/中技': 2, '大专': 3, '本科': 4, '硕士': 5, '博士': 6}
EXP = {'不限': 'Not required', '1年以下': 'Under 1 yr', '1-3年': '1 to 3 yrs', '3-5年': '3 to 5 yrs', '5-10年': '5 to 10 yrs', '10年以上': '10+ yrs'}
EXP_RANK = {'不限': 0, '1年以下': 1, '1-3年': 2, '3-5年': 3, '5-10年': 4, '10年以上': 5}
IND = {'租赁和商务服务业': 'Business services', '科学研究和技术服务业': 'R&D and technical services', '制造业': 'Manufacturing',
       '信息传输、软件和信息技术服务业': 'Software and IT', '批发和零售业': 'Wholesale and retail', '建筑业': 'Construction', '房地产业': 'Real estate',
       '金融业': 'Finance', '文化、体育和娱乐业': 'Culture and media', '交通运输、仓储和邮政业': 'Transport and logistics',
       '居民服务、修理和其他服务业': 'Consumer services', '住宿和餐饮业': 'Hotels and dining', '卫生和社会工作': 'Health and social work', '教育': 'Education',
       '农、林、牧、渔业': 'Agriculture', '水利、环境和公共设施管理业': 'Environment and utilities management',
       '电力、热力、燃气及水生产和供应业': 'Power and utilities', '采矿业': 'Mining'}
SIZE = {'micro': 'Under 20', 'small': '20 to 99', 'medium': '100 to 999', 'large': '1,000+'}
FT = {'private': 'Private', 'foreign': 'Foreign-invested', 'state': 'State-owned', 'public': 'Public sector', 'sole': 'Sole proprietor'}
WF_EN = {'insurance': 'Social insurance', 'weekend': 'Weekends off', 'housing': 'Housing', 'meals': 'Meals', 'bonus': 'Bonus or 13th month',
         'leave': 'Paid leave', 'health': 'Health cover', 'flex': 'Flexible hours'}

recent = [r for r in rows if r['y'] in RECENT]
recent_d = [r for r in recent if r['d']]
by_year = defaultdict(list)
for r in rows: by_year[r['y']].append(r)

# --- pay model: log(pay) ~ role + city + edu + exp + size + year ------------------------------
top_cities = [c for c, _ in Counter(r['city'] for r in recent if r['city'] in CITY).most_common(60)]
FACT = {
    'role': RID + [''],
    'city': top_cities + ['other'],
    'edu': list(EDU), 'exp': list(EXP), 'size': list(SIZE) + [''], 'year': sorted(RECENT),
}


def key(r, f):
    v = {'role': r['fam'], 'city': r['city'] if r['city'] in top_cities else 'other', 'edu': r['edu'], 'exp': r['exp'],
         'size': r['size'], 'year': r['y']}[f]
    return v if v in FACT[f] else None


cols = []
for f, vals in FACT.items():
    for v in vals[1:]: cols.append((f, v))
ci = {c: i for i, c in enumerate(cols)}
fit = [r for r in recent if r['pay'] and all(key(r, f) is not None for f in FACT)]
X = np.zeros((len(fit), len(cols) + 1), dtype=np.float32)
X[:, -1] = 1
yv = np.log(np.array([r['pay'] for r in fit], dtype=np.float64))
for i, r in enumerate(fit):
    for f in FACT:
        k = (f, key(r, f))
        if k in ci: X[i, ci[k]] = 1
beta, *_ = np.linalg.lstsq(X.astype(np.float64), yv, rcond=None)
res = yv - X @ beta
r2 = 1 - res.var() / yv.var()
print('pay model n', len(fit), 'R2', round(r2, 3))
coef = {f: {vals[0]: 0.0} for f, vals in FACT.items()}
for (f, v), i in ci.items(): coef[f][v] = round(float(beta[i]), 4)
fam_idx = defaultdict(list)
for i, r in enumerate(fit): fam_idx[r['fam']].append(i)
band = {}
for fam, ix in fam_idx.items():
    rr = np.sort(res[ix])
    band[fam or 'other'] = [round(float(rr[int(.25 * len(rr))]), 4), round(float(rr[int(.75 * len(rr))]), 4)]
# counts of postings per role x city (for "based on N postings")
rc = Counter((r['fam'], r['city'] if r['city'] in top_cities else 'other') for r in fit)
model = {
    'intercept': round(float(beta[-1]), 4), 'coef': coef, 'band': band, 'r2': round(float(r2), 3), 'n': len(fit),
    'levels': {
        'city': [{'id': c, 'en': CITY[c][0] if c in CITY else 'Elsewhere'} for c in FACT['city']],
        'edu': [{'id': e, 'en': EDU[e]} for e in FACT['edu']],
        'exp': [{'id': e, 'en': EXP[e]} for e in FACT['exp']],
        'size': [{'id': s, 'en': SIZE.get(s, 'Unstated')} for s in FACT['size']],
    },
    'counts': {f'{a or "other"}|{b}': n for (a, b), n in rc.items() if n >= 5},
}

# --- skills --------------------------------------------------------------------------------------
dy = {y: [r for r in by_year[y] if r['d']] for y in YEARS}
RD_BY = defaultdict(list)
for r in recent_d: RD_BY[r['fam']].append(r)
role_med = {f: med(r['pay'] for r in recent if r['fam'] == f) for f in RID + ['']}
skill_rows = []
for sid, (sname, grp) in SKN.items():
    rate = {y: pct(sum(1 for r in dy[y] if sid in r['sk']), len(dy[y])) for y in YEARS if y >= '2022'}
    has = [r for r in recent_d if sid in r['sk']]
    if len(has) < 150: continue
    # role-adjusted premium: within each role, median(with) / median(without), weighted by postings with the skill
    num = den = 0
    for f in RID + ['']:
        w_ = [r['pay'] for r in has if r['fam'] == f and r['pay']]
        wo = [r['pay'] for r in RD_BY[f] if r['pay'] and sid not in r['sk']]
        if len(w_) >= 30 and len(wo) >= 30:
            num += len(w_) * (med(w_) / med(wo) - 1); den += len(w_)
    roles_c = Counter(r['fam'] for r in has if r['fam'])
    rshare = {f: pct(n, len(RD_BY[f])) for f, n in roles_c.most_common(3)}
    skill_rows.append(dict(id=sid, name=sname, group=grp, re=SKRE[sid], n=len(has), rate=rate, median=med(r['pay'] for r in has),
                           premium=rnd(100 * num / den) if den else None, roles=[{'id': f, 'rate': v} for f, v in rshare.items()]))
for s in skill_rows:
    a, b = s['rate'].get('2023'), s['rate'].get('2026')
    s['growth'] = rnd(b / a, 2) if a and b and a >= 0.2 else None
skill_rows.sort(key=lambda s: -s['n'])

# --- per role ------------------------------------------------------------------------------------
tot_year = Counter(r['y'] for r in rows)
all_welf = [pct(sum(1 for r in recent if r['welf'][i] == '1'), len(recent)) for i in range(len(WF))]


def dist(rs, field, labels, top=None):
    c = Counter(r[field] for r in rs if r[field] in labels)
    n = sum(c.values())
    items = [(k, v) for k, v in c.most_common()] if top else [(k, c[k]) for k in labels if c[k]]
    return [{'id': k, 'en': labels[k], 'share': pct(v, n)} for k, v in items[:top or 99]]


def clean_company(s):
    return re.sub(r'\s+', '', s)


role_out, role_sum = {}, []
for R in ROLES:
    f = R['id']
    rs = [r for r in rows if r['fam'] == f]
    rr = [r for r in rs if r['y'] in RECENT]
    rd = [r for r in rs if r['d'] and r['y'] >= '2023']
    rrd = [r for r in rr if r['d']]
    # tasks
    tasks = []
    for i, t in enumerate(R['tasks']):
        tasks.append(dict(name_en=t['name_en'], level=t['level'], why_en=t['why_en'],
                          prevalence=pct(sum(1 for r in rd if i in r['tk']), len(rd)) or 0))
    tw = sum(t['prevalence'] for t in tasks) or 1
    mix = {L: round(100 * sum(t['prevalence'] for t in tasks if t['level'] == L) / tw, 1) for L in 'RYG'}
    # time series
    share = {y: rnd(1000 * sum(1 for r in by_year[y] if r['fam'] == f) / tot_year[y], 2) for y in YEARS}  # per 1,000 postings
    pay_y = {y: med(r['pay'] for r in rs if r['y'] == y) for y in YEARS}
    ai_y = {y: pct(sum(1 for r in rs if r['y'] == y and r['d'] and r['ai']), sum(1 for r in rs if r['y'] == y and r['d'])) for y in YEARS if y >= '2022'}
    # cities
    cc = Counter(r['city'] for r in rr if r['city'] in CITY)
    cities = [{'id': c, 'en': CITY[c][0], 'n': n, 'median': med(r['pay'] for r in rr if r['city'] == c)} for c, n in cc.most_common(10)]
    # skills
    sk = Counter(s for r in rrd for s in r['sk'])
    allrate = {s['id']: (s['rate'].get('2025') or 0) for s in skill_rows}
    skills = [{'id': s, 'name': SKN[s][0], 'rate': pct(n, len(rrd)), 'lift': rnd(100 * n / len(rrd) / allrate[s], 1) if allrate.get(s) else None}
              for s, n in sk.most_common(16) if s in SKN]
    # employers
    comp = Counter(clean_company(r['comp']) for r in rr if r['comp'])
    employers = []
    for name, n in comp.most_common(12):
        if n < 2: break
        er = [r for r in rr if clean_company(r['comp']) == name]
        cty = Counter(r['city'] for r in er if r['city']).most_common(1)
        employers.append({'name': name, 'n': n, 'median': med(r['pay'] for r in er),
                          'city': CITY[cty[0][0]][0] if cty and cty[0][0] in CITY else (cty[0][0] if cty else ''),
                          'industry': IND.get(Counter(r['ind'] for r in er).most_common(1)[0][0], ''),
                          'size': SIZE.get(Counter(r['size'] for r in er).most_common(1)[0][0], '')})
    # pay
    pays = [r['pay'] for r in rr if r['pay']]
    ai_p = [r['pay'] for r in rrd if r['ai'] and r['pay']]
    no_p = [r['pay'] for r in rrd if not r['ai'] and r['pay']]
    prem = {'n_ai': len(ai_p), 'n_other': len(no_p), 'median_ai': med(ai_p), 'median_other': med(no_p),
            'pct': rnd(100 * (med(ai_p) / med(no_p) - 1)) if len(ai_p) >= 30 and med(no_p) else None}
    welf = [{'id': WF[i], 'en': WF_EN[WF[i]], 'rate': pct(sum(1 for r in rr if r['welf'][i] == '1'), len(rr)), 'all': all_welf[i]} for i in range(len(WF))]
    edu_rank = Counter(EDU_RANK[r['edu']] for r in rr if r['edu'] in EDU_RANK)
    exp_rank = Counter(EXP_RANK[r['exp']] for r in rr if r['exp'] in EXP_RANK)
    o = dict(id=f, category=R['category'], name=R['name_zh'], name_en=R['name_en'], blurb_en=R['blurb_en'], pattern=R['pattern'],
             n_total=len(rs), n_recent=len(rr), n_text=len(rd), tasks=tasks, mix=mix, share=share, pay=pay_y,
             pay_q=[q(pays, .25), q(pays, .5), q(pays, .75)], ai_rate=ai_y,
             edu=dist(rr, 'edu', EDU), exp=dist(rr, 'exp', EXP), size=dist(rr, 'size', SIZE), ftype=dist(rr, 'ft', FT),
             industry=dist(rr, 'ind', IND, top=6), cities=cities, skills=skills, employers=employers, premium=prem, welfare=welf,
             edu_cdf=[pct(sum(v for k, v in edu_rank.items() if k <= i), sum(edu_rank.values())) for i in range(7)],
             exp_cdf=[pct(sum(v for k, v in exp_rank.items() if k <= i), sum(exp_rank.values())) for i in range(6)],
             _skvec={s: n / max(1, len(rrd)) for s, n in sk.items()})
    role_out[f] = o
    g = lambda a, b: rnd(100 * (share[b] / share[a] - 1)) if share[a] else None
    role_sum.append(dict(id=f, category=R['category'], name_en=R['name_en'], name=R['name_zh'], n=len(rr), median=pay_y['2025'] or pay_y['2024'],
                         auto=mix['R'], human=mix['G'], mix=mix, ai=ai_y.get('2025'), growth=g('2023', '2025'), share=share))

# transitions: similar skills and education, less automatable
def cos(a, b):
    ks = set(a) | set(b)
    num = sum(a.get(k, 0) * b.get(k, 0) for k in ks)
    da = math.sqrt(sum(v * v for v in a.values())); db = math.sqrt(sum(v * v for v in b.values()))
    return num / da / db if da and db else 0


GENERIC = {'comm', 'recruit', 'teamwork', 'pressure', 'learning', 'payroll', 'detail', 'logic', 'mandarin', 'labor', 'training', 'office'}
for o in role_out.values():
    o['_hv'] = {k: v for k, v in o['_skvec'].items() if k not in GENERIC}
for f, o in role_out.items():
    cand, alt = [], []
    for g_, p in role_out.items():
        if g_ == f: continue
        safer = o['mix']['R'] - p['mix']['R']
        sim = 0.65 * cos(o['_hv'], p['_hv']) + 0.35 * (1 - sum(abs((a or 0) - (b or 0)) for a, b in zip(o['edu_cdf'], p['edu_cdf'])) / 700)
        gap = [SKN[s][0] for s, v in sorted(p['_hv'].items(), key=lambda x: -x[1])
               if s in SKN and v >= 0.05 and v >= 2 * o['_hv'].get(s, 0)][:4]
        (cand if safer >= 3 and sim >= 0.45 else alt).append(dict(to=g_, similarity=round(100 * sim, 1), safer_by=round(safer, 1), pay=p['pay']['2025'], gap=gap, score=sim * (1 + safer / 120)))
    cand.sort(key=lambda c: -c['score'])
    alt.sort(key=lambda c: (-((c['pay'] or 0) > (o['pay']['2025'] or 0)), -c['similarity']))
    cand = (cand + alt)[:3]
    o['transitions'] = [{k: v for k, v in c.items() if k != 'score'} for c in cand[:3]]

# --- overview -----------------------------------------------------------------------------------
months = sorted({r['ym'] for r in rows if r['ym'] >= '2021-01'})
bym = defaultdict(list)
for r in rows: bym[r['ym']].append(r)
pulse = []
for m in months:
    rs = bym[m]
    if len(rs) < 800: continue
    d = [r for r in rs if r['d']]
    pulse.append(dict(m=m, n=len(rs), median=med(r['pay'] for r in rs), ai=pct(sum(1 for r in d if r['ai']), len(d)) if len(d) >= 400 else None,
                      bach=pct(sum(1 for r in rs if r['edu'] in ('本科', '硕士', '博士')), sum(1 for r in rs if r['edu'] in EDU)),
                      entry=pct(sum(1 for r in rs if r['exp'] in ('不限', '1年以下')), sum(1 for r in rs if r['exp'] in EXP))))
cats = sorted({R['category'] for R in ROLES})
cat_share = {c: {y: rnd(100 * sum(1 for r in by_year[y] if r['fam'] and role_out[r['fam']]['category'] == c) / tot_year[y], 2) for y in YEARS} for c in cats}
ind_rows = []
for k, en in IND.items():
    rs = [r for r in recent if r['ind'] == k]
    if len(rs) < 2000: continue
    d = [r for r in rs if r['d']]
    ind_rows.append(dict(id=k, en=en, share=pct(len(rs), len(recent)), median=med(r['pay'] for r in rs), ai=pct(sum(1 for r in d if r['ai']), len(d)),
                         ai_y={y: pct(sum(1 for r in by_year[y] if r['ind'] == k and r['d'] and r['ai']), sum(1 for r in by_year[y] if r['ind'] == k and r['d'])) for y in ('2023', '2024', '2025', '2026')}))
city_rows = []
R_BY_CITY = defaultdict(list)
for r in recent: R_BY_CITY[r['city']].append(r)
for c, n in Counter(r['city'] for r in recent if r['city'] in CITY).most_common(70):
    rs = R_BY_CITY[c]
    d = [r for r in rs if r['d']]
    top = Counter(r['fam'] for r in rs if r['fam']).most_common(3)
    city_rows.append(dict(id=c, en=CITY[c][0], lon=CITY[c][1], lat=CITY[c][2], n=n, median=med(r['pay'] for r in rs),
                          ai=pct(sum(1 for r in d if r['ai']), len(d)), top=[t for t, _ in top],
                          bach=pct(sum(1 for r in rs if r['edu'] in ('本科', '硕士', '博士')), sum(1 for r in rs if r['edu'] in EDU))))
for c in city_rows: c['share'] = pct(c['n'], len(recent))
# headline AI premium (unchanged definition from v1, recomputed)
ai_all = [r['pay'] for r in recent_d if r['ai'] and r['pay']]
no_all = [r['pay'] for r in recent_d if not r['ai'] and r['pay']]
import pandas as pd
pd_ = pd.DataFrame([dict(pay=r['pay'], ai=r['ai'], fam=r['fam'] or 'other', y=r['y'], edu=r['edu'], exp=r['exp'],
                         city=r['city'] if r['city'] in top_cities else 'other') for r in rows if r['d'] and r['pay'] and r['y'] >= '2023'])
ly = np.log(pd_.pay.values)


def ai_coef(cols):
    X = pd.get_dummies(pd_[cols].astype(str), drop_first=True).astype(float) if cols else pd.DataFrame(index=pd_.index)
    X.insert(0, 'ai', pd_.ai.astype(float)); X.insert(0, 'const', 1.0)
    A = X.values
    b = np.linalg.lstsq(A, ly, rcond=None)[0]
    e = ly - A @ b; s2 = e @ e / (len(ly) - A.shape[1])
    se = np.sqrt(np.linalg.inv(A.T @ A)[1, 1] * s2)
    return round(float(np.exp(b[1]) - 1) * 100, 1), round(float(se) * 100, 1)


steps = [('No controls', []), ('Same role', ['fam']), ('Same role and year', ['fam', 'y']),
         ('Also same education and experience', ['fam', 'y', 'edu', 'exp']), ('Also same city', ['fam', 'y', 'edu', 'exp', 'city'])]
prem_steps = []
for l, c in steps:
    p_, se_ = ai_coef(c); prem_steps.append({'label': l, 'pct': p_, 'se': se_})
print('premium', prem_steps)
overview = dict(
    meta=dict(rows=len(rows), recent=len(recent), recent_text=len(recent_d), months=f'{months[0]} to {months[-1]}', model_r2=model['r2']),
    ai_rate={y: pct(sum(1 for r in dy[y] if r['ai']), len(dy[y])) for y in YEARS if y >= '2022'},
    desc_coverage={y: pct(len(dy[y]), len(by_year[y])) for y in YEARS},
    premium=dict(n=len(pd_), n_ai=int(pd_.ai.sum()), median_ai=med(ai_all), median_other=med(no_all), steps=prem_steps),
    pulse=pulse, categories=cats, cat_share=cat_share, industries=sorted(ind_rows, key=lambda x: -x['share']),
    cities=city_rows, skills=skill_rows, roles=role_sum,
    welfare=[{'id': WF[i], 'en': WF_EN[WF[i]], 'rate': all_welf[i],
              'by_size': {SIZE[s]: pct(sum(1 for r in recent if r['size'] == s and r['welf'][i] == '1'), sum(1 for r in recent if r['size'] == s)) for s in SIZE}}
             for i in range(len(WF))],
)
json.dump(overview, open(os.path.join(out, 'overview.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
json.dump(model, open(os.path.join(out, 'model.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
for f, o in role_out.items():
    o.pop('_skvec'); o.pop('_hv')
json.dump([role_out[f] for f in RID], open(os.path.join(out, 'roles.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('done', len(role_out), 'roles', len(skill_rows), 'skills', len(city_rows), 'cities')
