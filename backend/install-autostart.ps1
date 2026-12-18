# 文件名：install-autostart.ps1
# 姓名：侯雨彤
# 学号：24002120119
# 时间：2026-12-18
# 说明：注册当前用户的后端开机任务，项目路径变化后重新运行即可自动校正。

param(
  [switch]$Start
)

$ErrorActionPreference = 'Stop'
$hytTaskName = 'hyt-12306-backend'
$hytBackendDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$hytGuardScript = Join-Path $hytBackendDir 'start-backend.vbs'
$hytUser = [System.Security.Principal.WindowsIdentity]::GetCurrent().Name
$hytWscript = Join-Path $env:SystemRoot 'System32\wscript.exe'

if (-not (Test-Path -LiteralPath $hytGuardScript)) {
  throw "找不到后端守护脚本：$hytGuardScript"
}

$hytAction = New-ScheduledTaskAction -Execute $hytWscript -Argument ('"{0}"' -f $hytGuardScript)
$hytTrigger = New-ScheduledTaskTrigger -AtLogOn -User $hytUser
$hytPrincipal = New-ScheduledTaskPrincipal -UserId $hytUser -LogonType Interactive -RunLevel Limited
$hytSettings = New-ScheduledTaskSettingsSet `
  -StartWhenAvailable `
  -ExecutionTimeLimit ([TimeSpan]::Zero) `
  -MultipleInstances IgnoreNew `
  -RestartCount 3 `
  -RestartInterval (New-TimeSpan -Minutes 1)

Register-ScheduledTask `
  -TaskName $hytTaskName `
  -Action $hytAction `
  -Trigger $hytTrigger `
  -Principal $hytPrincipal `
  -Settings $hytSettings `
  -Description '铁路 12306 后端登录系统后自动启动，进程异常退出后自动恢复。' `
  -Force | Out-Null

# 旧版本使用注册表 Run 项，迁移后删除，避免同一服务被重复启动。
$hytRunPath = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run'
if (Get-ItemProperty -Path $hytRunPath -Name $hytTaskName -ErrorAction SilentlyContinue) {
  Remove-ItemProperty -Path $hytRunPath -Name $hytTaskName -Force
}

if ($Start) {
  $hytTask = Get-ScheduledTask -TaskName $hytTaskName
  if ($hytTask.State -ne 'Running') {
    Start-ScheduledTask -TaskName $hytTaskName
  }
}
