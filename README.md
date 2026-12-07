# 职镜 JobMirror

AI 时代岗位任务诊断与转型导航的展示原型。把岗位拆成真实招聘描述中的任务，按红黄绿三档判断 AI 影响，结合市场需求变化给出转型方向与行动清单。

- `web/`：Next.js 静态网站，推送到 main 后由 GitHub Actions 自动部署到 GitHub Pages
- `pipeline/`：本地数据处理脚本，原始数据不进入仓库

本地预览：`cd web && npm install && npm run dev`，打开 http://localhost:3000
