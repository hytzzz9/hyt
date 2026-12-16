@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 正在启动铁路12306本地服务（端口 8119）...
start "" cmd /c "timeout /t 2 >nul & start http://localhost:8119/admin/login.html"
set PORT=8119
node backend\server.js
echo.
echo 服务已停止，按任意键关闭窗口。
pause >nul
