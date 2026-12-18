@echo off
chcp 936 >nul
cd /d "%~dp0"
set "PORT=8119"

echo ========================================
echo   铁路12306 本地服务（端口 8119）
echo ========================================
echo.

rem 0) 检查 Node.js 是否可用
where node >nul 2>nul
if errorlevel 1 (
  echo [错误] 未检测到 Node.js，请先安装 Node.js 后重试。
  echo        下载地址：https://nodejs.org/
  pause
  exit /b 1
)

echo 正在检查后端服务是否已运行...
powershell -NoProfile -Command "try{ if((Invoke-WebRequest -Uri 'http://127.0.0.1:8119/api/health' -UseBasicParsing -TimeoutSec 2).StatusCode -eq 200){ exit 0 } }catch{}; exit 1"
if not errorlevel 1 goto :ready

echo 后端未运行，正在后台启动（无窗口，关闭本窗口不影响服务）...
start "" wscript.exe "%~dp0backend\start-backend.vbs"

set /a HYT_WAIT=0
echo 正在等待服务就绪（最多约 60 秒）...
:wait
ping -n 2 127.0.0.1 >nul
set /a HYT_WAIT+=1
powershell -NoProfile -Command "try{ if((Invoke-WebRequest -Uri 'http://127.0.0.1:8119/api/health' -UseBasicParsing -TimeoutSec 2).StatusCode -eq 200){ exit 0 } }catch{}; exit 1"
if not errorlevel 1 goto :ready
if %HYT_WAIT% EQU 20 echo   服务仍在启动中，请稍候...
if %HYT_WAIT% GEQ 60 goto :failed
goto :wait

:ready
echo 服务已就绪，正在打开后台管理页面...
start "" http://localhost:8119/admin/login.html
ping -n 3 127.0.0.1 >nul
exit /b 0

:failed
echo.
echo [失败] 后端约 60 秒内未响应，请依次检查：
echo        1. 错误日志：backend\server.log
echo        2. 手动前台运行看报错：node backend\server.js
echo        3. 8119 端口是否被其他程序占用
echo.
echo ---- backend\server.log 最后 20 行 ----
powershell -NoProfile -Command "if(Test-Path '%~dp0backend\server.log'){Get-Content '%~dp0backend\server.log' -Tail 20}"
pause
exit /b 1
