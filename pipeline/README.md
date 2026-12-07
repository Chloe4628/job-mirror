# 数据处理流程

原始招聘数据（约 222GB）只保存在本地，不进入仓库。这里的脚本把它压缩成网站使用的一个 JSON 文件 `web/src/data/jobmirror.json`。

1. `sampler.py`：在本地对每个年份的 CSV 均匀抽样，输出 `s2020.csv` 至 `s2026.csv`
2. `load.py`：读取样本，并按岗位名关键词归并为 12 个岗位族
3. `taxonomy.py`：每个岗位族的任务、匹配关键词、红黄绿等级与理由
4. `build.py`：计算任务出现率、任务构成、招聘占比趋势、薪资、AI 提及率、转型推荐，输出 JSON

```bash
pip install pandas scikit-learn
python3 build.py ../web/src/data/jobmirror.json   # load.py 中的样本目录可按需修改
```
