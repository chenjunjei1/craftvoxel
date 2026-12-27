# CraftVoxel · 开源体素沙盒游戏

一个纯 **JavaScript + Three.js** 编写的第一人称体素沙盒原型：在浏览器里挖掘、放置方块，改造随机生成的丘陵世界。无需安装运行库，打开网页即玩；也可打包成 Windows 便携包或安装程序。

> 📖 官网：仓库根目录 `index.html`（落地页）｜🎮 在线游玩：`game/index.html`

## ✨ 特性

- ⛏️ 第一人称破坏 / 放置方块（体素 DDA 射线检测）
- 🏔️ 确定性程序化地形 + 随机树木
- 🧱 7 种方块：草方块、泥土、石头、沙子、木头、树叶、木板
- 💾 本地自动存档（localStorage），关闭后进度保留
- 🌐 纯浏览器运行，跨平台，无构建步骤
- 📖 MIT 协议完全开源，永久免费

## 🎮 操作

| 按键 | 作用 |
| --- | --- |
| W A S D | 移动 |
| 空格 | 跳跃 |
| Shift | 疾跑 |
| 鼠标 | 视角 |
| 左键 | 破坏方块 |
| 右键 | 放置方块 |
| 1 – 7 | 切换手持方块 |
| Shift + R | 重置世界 |
| Esc | 释放鼠标 |

## 🚀 从源码运行

无需安装构建步骤；Three.js 引擎在本地缺失时自动从 CDN 加载 r128（离线安装包则已内置）。

```bash
# 方式一：直接用浏览器打开
game/index.html

# 方式二：本地静态服务器（推荐）
npx serve .
# 访问 http://localhost:3000/game/
```

## 📦 打包

详见 [`installer/README-打包说明.md`](installer/README-打包说明.md)：

- **便携包**：`game/`、`css/` 加启动脚本压缩为 zip，解压双击即玩。
- **Windows 安装程序**：用 Inno Setup 6 编译 `installer/CraftVoxel.iss` 生成 `.exe`。

## 🌐 在线部署（GitHub Pages）

仓库根目录 `index.html` 即官网，`game/` 为在线游玩页。开启 Pages 后即可公开访问：

1. 仓库 **Settings → Pages**
2. **Source** 选 `Deploy from a branch`，分支选 `main`，目录选 `/ (root)`，保存
3. 约一分钟后访问 `https://<用户名>.github.io/craftvoxel/`

安装包 zip 可在 **Releases → Draft a new release** 中作为附件上传，供访客下载。

## 🗂️ 目录结构

```
craftvoxel/
├── index.html              # 官网落地页
├── css/
│   ├── style.css           # 游戏内样式
│   └── site.css            # 官网样式
├── game/
│   ├── index.html          # 游戏入口
│   ├── main.js             # 游戏逻辑（生成/物理/交互/渲染）
│   └── lib/                # 离线引擎说明（引擎随 Release 包内置）
├── installer/              # 启动脚本与安装包脚本
├── README.md
└── LICENSE
```

## 🗺️ 路线图（计划中）

- 更多方块类型与合成系统
- 区块化世界与无限地形
- 多人联机
- 材质包 / 光影选项

## ⚖️ 许可与免责

本项目基于 [MIT 协议](LICENSE) 开源。

本项目为独立学习原型，与 Mojang Studios、Microsoft 及《Minecraft》无任何隶属或授权关系，未使用其官方素材、名称或商标。

## 🔧 技术栈

- [Three.js r128](https://threejs.org/) — 3D 渲染
- 原生 JavaScript（ES5 风格 IIFE，无框架）
- HTML5 / CSS3
