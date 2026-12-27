# 打包说明

CraftVoxel 是纯网页游戏，安装包本质是把 `game/`、`css/` 静态文件打包，并提供一个启动入口。

## 一、便携包（zip，无需安装）

1. 把仓库中的 `game/`、`css/` 两个文件夹，以及下面的启动脚本放到同一目录：
   ```
   CraftVoxel/
   ├── 启动游戏.bat
   ├── game/
   │   ├── index.html
   │   ├── main.js
   │   └── lib/three.min.js
   └── css/
       └── style.css
   ```
2. 启动脚本内容（`启动游戏.bat`）：
   ```bat
   @echo off
   chcp 65001 >nul
   start "" "%~dp0game\index.html"
   ```
3. 把整个 `CraftVoxel/` 文件夹压缩为 `CraftVoxel-Windows-portable.zip` 即完成便携包。
   解压后双击 `启动游戏.bat`，会用默认浏览器打开游戏。

## 二、标准安装程序（.exe，Inno Setup）

1. 在 Windows 上安装 [Inno Setup 6](https://jrsoftware.org/isdl.php)。
2. 打开本目录下的 `CraftVoxel.iss`，确认相对路径指向仓库根目录的 `game/`、`css/`。
3. 用 ISCC 编译：
   ```
   ISCC.exe CraftVoxel.iss
   ```
4. 生成结果在 `dist\CraftVoxel-Setup-1.0.0.exe`，包含开始菜单、桌面快捷方式与卸载入口。

## 三、从源码直接运行

任意静态服务器均可，例如：
```
cd 仓库根目录
npx serve .
```
浏览器打开 `http://localhost:3000/game/` 即可游玩。
