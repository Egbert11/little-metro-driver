# 开地铁啦！全球城市小小司机 (Little Metro Driver)

基于 Three.js + React 的儿童地铁模拟驾驶与英语启蒙网页小游戏，覆盖中国 19 个城市和海外 20 个主要城市，共 472 条地铁线路。

## 游戏特色

- **472 条城市地铁线路**：覆盖中国 19 城，以及东京、大阪、首尔、新加坡、香港、台北、伦敦、巴黎、柏林、纽约、华盛顿、多伦多、墨西哥城、圣保罗、莫斯科、伊斯坦布尔、迪拜、曼谷、新德里、雅加达；按国家/地区、城市、线路逐级选择。
- **多语到站播报**：中国内地和港澳台城市保留中文播报；海外城市使用英语播报。广州录制线路使用 MP3。上海 4 号线的普通话欢迎词、下一站和到站语音使用 [MeloTTS Chinese](https://huggingface.co/myshell-ai/MeloTTS-Chinese)（MIT）离线合成，按站名存放在 `public/assets/voice/sh4-v1/`。其他未录制内容和加载失败时的备用播报使用 Web Speech。
- **趣味驾驶玩法**：支持键盘（↑/W 加速、↓/S 刹车进站、←/→ 或 A/D 三轨道切换、空格鸣笛、C/V 切换 4 种视角）与平板/手机触屏虚拟按键（可在右上角 `🎮 触屏键` 随时切换开关）；沿途收集星星和 A-O 英文单词卡，终点按表现颁发金/银/铜牌。
- **8 种可选到站小任务**：翻牌记忆、找规律、数一数、拼拼图、找茬、听音选单词、加减法、认识汉字。

## 本地开发与校验

海外线路数据来源、快照范围和重新生成方法见 [docs/world-metro-data.md](docs/world-metro-data.md)。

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
