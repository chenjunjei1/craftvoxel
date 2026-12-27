# CraftVoxel · 开源体素沙盒游戏（Python 版）

用 **Python 3 + Ursina 引擎** 编写的第一人称体素沙盒原型：在丘陵之间挖掘、放置方块，改造自己的世界。

## ✨ 特性

- ⛏️ 第一人称破坏 / 放置方块
- 🏔️ 确定性程序化地形 + 随机树木
- 🧱 7 种方块：Grass / Dirt / Stone / Sand / Wood / Leaves / Plank
- 💾 本地自动存档（`world_save.json`），关闭后进度保留
- 🐍 纯 Python，源码清晰易读，方便二次开发

## 🎮 操作

| 按键 | 作用 |
| --- | --- |
| W A S D | 移动 |
| 空格 | 跳跃 |
| 鼠标 | 视角 |
| 左键 | 破坏方块 |
| 右键 | 放置方块 |
| 1 – 7 | 切换手持方块 |
| Shift + R | 重置世界 |
| Esc | 释放鼠标 |

## 🚀 从源码运行

环境要求：**Python 3.10 或更高版本**。

```bash
# 1. 安装依赖
pip install -r requirements.txt

# 2. 启动游戏
python main.py
```

Windows 下也可以直接双击 `run.bat`，脚本会自动安装依赖并启动。

## 📦 打包成 Windows 程序（可选）

在 Windows 上用 PyInstaller 打包成单文件 exe：

```bash
pip install pyinstaller
pyinstaller --noconsole --name CraftVoxel main.py
```

生成的程序在 `dist/` 目录。仓库 `installer/` 内另附 Inno Setup 脚本，可进一步生成带开始菜单/桌面快捷方式的标准安装包。

## 🗂️ 目录结构

```
craftvoxel-py/
├── main.py              # 游戏主程序（地形、移动、交互、渲染、存档）
├── requirements.txt     # Python 依赖
├── run.bat              # Windows 一键启动脚本
├── installer/          # 安装程序脚本
├── site/                # 官网落地页
├── README.md
└── LICENSE
```

## 🗺️ 路线图（计划中）

- 更多方块类型与合成系统
- 区块化世界与更大地图
- 材质包 / 光影选项
- 更多生物群系

## ⚖️ 许可与免责

本项目基于 [MIT 协议](LICENSE) 开源。

本项目为独立学习原型，与 Mojang Studios、Microsoft 及《Minecraft》无任何隶属或授权关系，未使用其官方素材、名称或商标。

## 🔧 技术栈

- [Python 3](https://www.python.org/)
- [Ursina 8.3](https://www.ursinaengine.org/) — 3D 游戏引擎
