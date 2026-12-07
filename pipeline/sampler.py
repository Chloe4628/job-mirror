"""在本地从超大 CSV 中均匀抽样，只保留产品需要的字段。
用法：python3 sampler.py 招聘平台A_2024.csv s2024.csv 200 300
含义：在文件中均匀选取 200 个位置，每个位置连续读取 300 条。全程只顺序读取，不把整份文件读入内存。
"""
import csv, io, os, sys
csv.field_size_limit(10**9)
path, out, nseek, per = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
keep = ['发布日期','企业类型','行业门类','行业大类','招聘岗位','岗位描述','工作性质','最低月薪','最高月薪','学历要求','经验要求','工作省份','工作城市']
size = os.path.getsize(path)
f = open(path, 'rb')
header = next(csv.reader([f.readline().decode('utf-8-sig')]))
idx = [header.index(k) for k in keep]
w = csv.writer(open(out, 'w', encoding='utf-8', newline=''))
w.writerow(keep)
n = 0
for s in range(nseek):
    f.seek(int(size * (s + 0.5) / nseek)); f.readline()
    while True:  # 对齐到下一条以日期开头的记录
        l = f.readline()
        if not l: break
        if l[:2] == b'20' and len(l) > 11 and l[4:5] == b'-' and l[10:11] == b',':
            f.seek(-len(l), 1); break
    tf = io.TextIOWrapper(f, encoding='utf-8', errors='replace', newline='')
    got = 0
    try:
        for row in csv.reader(tf):
            if len(row) != len(header): continue
            row = [row[i] for i in idx]; row[5] = row[5][:800]
            w.writerow(row); got += 1
            if got >= per: break
    except Exception:
        pass
    tf.detach(); n += got
print(path, n)
