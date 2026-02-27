# 深夜图书馆 · 番茄钟

> 专注不是孤军奋战，而是与同路人隔屏守望。

一款具有「静谧陪伴感」的极简生产力工具，基于番茄工作法，结合虚拟自习室氛围。

## 功能概览

- **专注计时**：25 分钟工作 / 5 分钟休息，支持自定义；计时时点亮座位灯光；严格模式（离页超 5 秒即失败）
- **白噪音**：计时开始自动淡入图书馆环境音
- **虚拟自习室**：学生楼层、职场楼层；8×8 座位网格；悬停/点击可查看他人状态
- **无声咖啡**：完成番茄钟后可向房间内的人送咖啡；对方下次专注结束会收到温情反馈
- **统计与成就**：点灯日志（日历视图）、身份标签（学生/职场区时长比例）
- **排行看板**：今日各区「最长点灯人」

## 技术栈

- Vue 3 + TypeScript
- Vite 4
- Vue Router 4
- Pinia

## 快速开始

```bash
npm install
npm run dev
```

建议 Node.js 16+ 或 18+。构建与预览：

```bash
npm run build
npm run preview
```

## 部署到 Vercel

1. 将项目推送到 GitHub
2. 打开 [vercel.com](https://vercel.com)，用 GitHub 登录
3. 点击「Add New Project」，导入仓库
4. Vercel 会自动识别 Vite 项目（`vercel.json` 已配置 SPA 路由）

## PWA 安装

项目已配置 PWA，部署后可通过浏览器「安装应用」添加到主屏幕。图标位于 `public/icon.svg`，如需更好兼容性可补充 `icon-192.png`、`icon-512.png` 到 `public/`。

## 白噪音说明

当前使用 Web Audio API 生成棕色噪音模拟图书馆氛围。如需替换为真实图书馆环境音，可将音频文件放入 `public/`，并在 `src/composables/useWhiteNoise.ts` 中切换为 `AudioBufferSourceNode` 加载该文件。
