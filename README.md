# 开地铁啦！广州深圳小小司机 (Little Metro Driver)

基于 Three.js + React 的儿童地铁模拟驾驶与英语启蒙网页小游戏，覆盖广州地铁 18 条线路与深圳地铁 17 条线路（共 35 条线路）。

## 游戏特色

- **35 条真实城市地铁线路**：广州 18 条（含 1/2/3/4/5/6/7/8/9/10/11/12/13/14/18/21/22/APM 线）与深圳 17 条线路，还原站名、换乘标识、主题色、列车涂装与高架/隧道切换。
- **三语到站播报**：支持普通话、粤语、英语三语到站与下站播报（16 条广州录制线路使用真实 MP3 播报，其余线路使用 Web Speech 语音合成）。
- **趣味驾驶玩法**：支持键盘（↑/W 加速、↓/S 刹车进站、←/→ 或 A/D 三轨道切换、空格鸣笛、C/V 切换 4 种视角）与平板/手机触屏虚拟按键（可在右上角 `🎮 触屏键` 随时切换开关）；沿途收集星星、A-O 英文单词卡、躲避路障，终点按表现颁发金/银/铜牌。
- **8 种可选到站小任务**：翻牌记忆、找规律、数一数、拼拼图、找茬、听音选单词、加减法、认识汉字。

## 本地开发与校验

```bash
npm install
npm run dev -- --host
```

质量门禁：

```bash
npm test
npm run lint
npm run build
```

## 独立域名部署（1Panel 静态站点 + GitHub Actions）

本项目默认按独立域名根路径 `/` 构建（`vite.config.ts` 中 `base` 默认为 `'/'`，同时支持 `VITE_BASE_PATH` 环境变量覆盖）。推送至 `main` 分支后，`.github/workflows/deploy.yml` 会自动执行 `npm test`、`npm run lint`、`npm run build`；配置好服务器 Secrets 后会自动将 `dist/` 部署到 1Panel 静态站点目录。

### GitHub Actions 配置

- **Secrets**（部署时配置）：
  - `SERVER_HOST`：服务器域名或公网 IP
  - `SERVER_USER`：SSH 登录用户名
  - `SERVER_SSH_KEY`：无密码部署私钥内容
  - `SERVER_DEPLOY_PATH`：1Panel 静态站点根目录，例如 `/opt/1panel/www/sites/<域名>/index`
  - `SERVER_PORT`（可选）：SSH 端口，默认 `22`
- **Variables**（可选）：
  - `VITE_BASE_PATH`：默认 `'/'`；仅在非根路径部署时设置。

### 资源声明

列车基础 3D 模型来自 Polyfork [City Tram](https://polyfork.dev/asset/city-tram-0d092d)（见 `public/assets/assets.json`）。
