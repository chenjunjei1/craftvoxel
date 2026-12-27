@echo off
chcp 65001 >nul
rem CraftVoxel 便携启动脚本：用默认浏览器打开游戏页面
rem 脚本所在目录为 installer\，游戏页面在 ..\game\index.html
start "" "%~dp0..\game\index.html"
exit
