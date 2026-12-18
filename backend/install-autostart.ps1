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

$hytXmlScript = [System.Security.SecurityElement]::Escape($hytGuardScript)
$hytXmlUser = [System.Security.SecurityElement]::Escape($hytUser)
$hytStartBoundary = (Get-Date).AddMinutes(-1).ToString('yyyy-MM-ddTHH:mm:ss')

# 关键配置说明：
#   DisallowStartIfOnBatteries / StopIfGoingOnBatteries 必须为 false，
#   否则笔记本用电池开机时 Windows 会直接跳过任务，后台页面就打不开。
#   Repetition 不写 Duration 表示无限重复，每 2 分钟自愈一次。
$hytTaskXml = @"
<?xml version="1.0" encoding="UTF-16"?>
<Task version="1.3" xmlns="http://schemas.microsoft.com/windows/2004/02/mit/task">
  <RegistrationInfo>
    <Description>铁路 12306 后端登录系统后自动启动，进程异常退出后自动恢复。</Description>
    <URI>\$hytTaskName</URI>
  </RegistrationInfo>
  <Triggers>
    <LogonTrigger>
      <Enabled>true</Enabled>
      <UserId>$hytXmlUser</UserId>
    </LogonTrigger>
    <CalendarTrigger>
      <StartBoundary>$hytStartBoundary</StartBoundary>
      <Enabled>true</Enabled>
      <Repetition>
        <Interval>PT2M</Interval>
        <StopAtDurationEnd>false</StopAtDurationEnd>
      </Repetition>
      <ScheduleByDay>
        <DaysInterval>1</DaysInterval>
      </ScheduleByDay>
    </CalendarTrigger>
  </Triggers>
  <Principals>
    <Principal id="Author">
      <UserId>$hytXmlUser</UserId>
      <LogonType>InteractiveToken</LogonType>
      <RunLevel>LeastPrivilege</RunLevel>
    </Principal>
  </Principals>
  <Settings>
    <MultipleInstancesPolicy>IgnoreNew</MultipleInstancesPolicy>
    <DisallowStartIfOnBatteries>false</DisallowStartIfOnBatteries>
    <StopIfGoingOnBatteries>false</StopIfGoingOnBatteries>
    <AllowHardTerminate>false</AllowHardTerminate>
    <StartWhenAvailable>true</StartWhenAvailable>
    <RunOnlyIfNetworkAvailable>false</RunOnlyIfNetworkAvailable>
    <IdleSettings>
      <StopOnIdleEnd>false</StopOnIdleEnd>
      <RestartOnIdle>false</RestartOnIdle>
    </IdleSettings>
    <AllowStartOnDemand>true</AllowStartOnDemand>
    <Enabled>true</Enabled>
    <Hidden>false</Hidden>
    <RunOnlyIfIdle>false</RunOnlyIfIdle>
    <WakeToRun>false</WakeToRun>
    <ExecutionTimeLimit>PT0S</ExecutionTimeLimit>
    <Priority>7</Priority>
    <RestartOnFailure>
      <Interval>PT1M</Interval>
      <Count>3</Count>
    </RestartOnFailure>
  </Settings>
  <Actions Context="Author">
    <Exec>
      <Command>$hytWscript</Command>
      <Arguments>"$hytXmlScript"</Arguments>
    </Exec>
  </Actions>
</Task>
"@

Register-ScheduledTask -TaskName $hytTaskName -Xml $hytTaskXml -Force | Out-Null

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
