# little-metro-driver (开地铁啦！全国城市小小司机)

## 项目定位
- 基于 Three.js + React 的儿童地铁模拟驾驶与英语启蒙网页小游戏（`https://metro.kvlab.cn/`），覆盖全国 19 个城市、252 条地铁线路。
- 支持普通话、粤语、英语三语到站/下站播报（16 条广州录制线路采用 MP3，其余采用 Web Speech API；欢迎词按城市生成），并内置 8 种到站启蒙小任务与 4 种视角。
- 技术栈：React 19 + TypeScript + Vite 8 + Three.js (`0.171.0`) + Vitest + `oxlint`。

## 目录结构
- `src/logic/`：纯游戏逻辑与线路数据（`lines.ts`、`linesExtra.ts`、`linesShenzhen.ts`、`cityRoutes.ts`、`data/`、`world.ts`、`path.ts`、`minigames.ts`、`touchInput.ts`）
- `src/view/`：Three.js 3D 场景与模型渲染（`world3d.ts`、`scene.ts`、`sceneState.ts`、`train.ts`、`stations.ts`、`items.ts`、`posters.ts`、`textures.ts`）
- `src/audio/`：三语报站与音频资源管理（`announcer.ts`、`clips.ts`、`stationText.ts`）
- `src/ui/`：驾驶 HUD 与小游戏弹窗（`Hud.tsx`、`MinigamePanel.tsx`、`hud.module.css`）
- `src/kit/`：应用与测试基础设施（`app/`、`engine/`、`testing/`、`ui/`）
- `public/assets/`：Polyfork 3D 模型（`polyfork/`）、广州报站 MP3（`voice/`）与资源清单（`assets.json`）
- `tests/world.test.ts`：世界状态与运行逻辑单元测试
- `.github/workflows/deploy.yml`：推送 `main` 后自动执行 `test -> lint -> build -> SSH/tar 部署 dist/`

## 常用命令
- 安装依赖：`npm install`
- 本地开发：`npm run dev -- --host`
- 单元测试：`npm test`（Vitest）
- 代码检查：`npm run lint`（`oxlint`）
- 生产构建：`npm run build`（`tsc -b && vite build`）

## 本项目约定与已知坑点
- **构建门禁**：每次提交前必须确保 `npm test`、`npm run lint`、`npm run build` 全部通过。
- **路由基准路径**：`vite.config.ts` 默认 `base` 为 `'/'`，支持通过 `VITE_BASE_PATH` 环境变量覆盖。
- **跨平台触屏与音频**：移动端需通过用户点击解锁音频与语音播报；修改 3D 场景注意资源销毁与 WebGL 性能。
- **部署安全**：服务器密钥全走 GitHub Secrets（`SERVER_HOST` / `SERVER_PORT` / `SERVER_USER` / `SERVER_SSH_KEY` / `SERVER_DEPLOY_PATH`），严禁写入仓库。
