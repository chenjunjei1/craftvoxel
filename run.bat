@echo off
chcp 65001 >nul
title CraftVoxel

rem 检查 Python
where python >nul 2>nul
if errorlevel 1 (
  echo [错误] 未检测到 Python，请先安装 Python 3.10 或更高版本：
  echo        https://www.python.org/downloads/
  echo        安装时勾选 "Add Python to PATH"。
  pause
  exit /b 1
)

rem 安装依赖（首次运行需要联网）
python -m pip install -r requirements.txt
if errorlevel 1 (
  echo [错误] 依赖安装失败，请检查网络后重试。
  pause
  exit /b 1
)

rem 启动游戏
python main.py
pause
