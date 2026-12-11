"""Run locally next to the raw CSVs. Samples a year file and writes compact derived rows (no description text).
Usage: python3 extract.py RAW.csv OUT.tsv.gz NSEEK PER [START END]"""
import csv, gzip, io, json, os, re, sys
csv.field_size_limit(10**9)
here = os.path.dirname(os.path.abspath(__file__))
roles = json.load(open(os.path.join(here, 'roles.json'), encoding='utf-8'))
sys.path.insert(0, here)
from skills import SKILLS, WELFARE
path, out, nseek, per = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
a, b = (float(sys.argv[5]), float(sys.argv[6])) if len(sys.argv) > 6 else (0.0, 1.0)
fam_re = [(r['id'], re.compile(r['pattern'])) for r in roles]
task_re = {r['id']: [re.compile(t['re']) for t in r['tasks']] for r in roles}
sk = re.compile('|'.join(f'(?P<{i}>{p})' for i, _, _, p in SKILLS))
wf = [(n, re.compile(p)) for n, p in WELFARE]
size = os.path.getsize(path)
f = open(path, 'rb')
header = next(csv.reader([f.readline().decode('utf-8-sig')]))
H = {h: i for i, h in enumerate(header)}
def bucket_size(v):
    try: n = float(v)
    except: return ''
    return 'micro' if n < 20 else 'small' if n < 100 else 'medium' if n < 1000 else 'large'
def ftype(t):
    if not t: return ''
    if '个体' in t: return 'sole'
    if '外商' in t or '外资' in t or '台港澳' in t or '外国' in t: return 'foreign'
    if '国有' in t or '国资' in t or '全民所有' in t: return 'state'
    if '事业' in t or '社会团体' in t or '民办非企业' in t or '律师' in t or '基金会' in t: return 'public'
    return 'private'
w = gzip.open(out, 'wt', encoding='utf-8')
n = 0
for s in range(nseek):
    f.seek(int(size * (a + (b - a) * (s + 0.5) / nseek))); f.readline()
    while True:
        l = f.readline()
        if not l: break
        if l[:2] == b'20' and len(l) > 11 and l[4:5] == b'-' and l[10:11] == b',':
            f.seek(-len(l), 1); break
    tf = io.TextIOWrapper(f, encoding='utf-8', errors='replace', newline='')
    got = 0
    try:
        for row in csv.reader(tf):
            if len(row) != len(header): continue
            title, desc = row[H['招聘岗位']], row[H['岗位描述']]
            fam = next((k for k, r in fam_re if r.search(title)), '')
            hasd = len(desc) > 50
            skills = sorted({m.lastgroup for m in sk.finditer(desc)}) if hasd else []
            tasks = [str(i) for i, r in enumerate(task_re[fam]) if r.search(desc)] if fam and hasd else []
            wtxt = row[H['福利标签']] + ' ' + (desc if hasd else '')
            welf = ''.join('1' if r.search(wtxt) else '0' for _, r in wf)
            hc = re.match(r'\d+', row[H['招聘人数']] or '')
            w.write('\t'.join([row[H['发布日期']][:7], fam, row[H['工作城市']], row[H['工作省份']], row[H['最低月薪']], row[H['最高月薪']],
                row[H['学历要求']], row[H['经验要求']], row[H['行业门类']], bucket_size(row[H['参保人数']]), ftype(row[H['企业类型']]),
                row[H['工作性质']], hc.group(0) if hc else '', welf, ';'.join(skills), ';'.join(tasks),
                (row[H['企业名称']] if fam else '').replace('\t', ' '), '1' if hasd else '0']) + '\n')
            got += 1
            if got >= per: break
    except Exception:
        pass
    tf.detach(); n += got
w.close()
print(path, n)
