import json, re
from load import FAM
from taxonomy import TAX
from english import FAM as FEN, TASKS as TEN
from new_roles import NEW, CATEGORY, ORDER
roles = []
for k in ORDER:
    if k in NEW:
        cat, zh, en, blurb, pat, tasks = NEW[k]
        roles.append({'id': k, 'category': cat, 'name_zh': zh, 'name_en': en, 'blurb_en': blurb, 'pattern': pat,
                      'tasks': [{'re': t[0], 'level': t[1], 'name_en': t[2], 'why_en': t[3]} for t in tasks]})
    else:
        zh, pat = FAM[k]; en, blurb = FEN[k]
        roles.append({'id': k, 'category': CATEGORY[k], 'name_zh': zh, 'name_en': en, 'blurb_en': blurb, 'pattern': pat,
                      'tasks': [{'re': a[1], 'level': a[2], 'name_en': b[0], 'why_en': b[1]} for a, b in zip(TAX[k], TEN[k])]})
for r in roles:
    re.compile(r['pattern']); [re.compile(t['re']) for t in r['tasks']]
json.dump(roles, open('roles.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(roles), sum(len(r['tasks']) for r in roles))
