' File      : start-backend.vbs
' Author    : Hou Yutong 24002120119
' Time      : 2026-12-18
' Purpose   : Keep backend/server.js running with no visible window.
'             Launched by the HKCU Run key (at logon) so the admin page works
'             right after a reboot; if the server exits or crashes it restarts itself.
' How it works:
'   1) probes http://127.0.0.1:8119/api/health
'   2) if no answer, runs `node server.js` (hidden console) and waits for exit
'   3) output is appended to backend/server.log for troubleshooting

Option Explicit

Const HEALTH_URL = "http://127.0.0.1:8119/api/health"

Dim fso, sh, backendDir, exitCode, failures, logFile

Set fso = CreateObject("Scripting.FileSystemObject")
Set sh = CreateObject("WScript.Shell")
backendDir = fso.GetParentFolderName(WScript.ScriptFullName)
sh.CurrentDirectory = backendDir
logFile = backendDir & "\server.log"

' 每次启动都按脚本真实路径修复开机自启，避免项目移动或重命名后仍指向旧目录
On Error Resume Next
sh.RegWrite "HKCU\Software\Microsoft\Windows\CurrentVersion\Run\hyt-12306-backend", _
  "wscript.exe """ & WScript.ScriptFullName & """", "REG_SZ"
If Err.Number <> 0 Then
  Err.Clear
End If
On Error GoTo 0

' log and quit when node is missing (see server.log)
If sh.Run("cmd /c where node >nul 2>&1", 0, True) <> 0 Then
  Log "node not found in PATH, install Node.js first"
  WScript.Quit 1
End If

Log "guard started"

failures = 0
Do
  If IsServing() Then
    failures = 0
    WScript.Sleep 5000
  Else
    Log "backend not responding, launching node server.js"
    exitCode = sh.Run("cmd /c node server.js >> """ & logFile & """ 2>&1", 0, True)
    If exitCode = 0 Then
      ' exit code 0 means clean exit or port already in use (server.js exits 0 on EADDRINUSE)
      failures = 0
      WScript.Sleep 2000
    Else
      failures = failures + 1
      Log "node exited with code " & exitCode & ", failures=" & failures
      If failures >= 3 Then
        WScript.Sleep 30000
        failures = 0
      Else
        WScript.Sleep 3000
      End If
    End If
  End If
Loop

Sub Log(msg)
  On Error Resume Next
  Dim f
  Set f = fso.OpenTextFile(logFile, 8, True)
  f.WriteLine "[" & Now & "] " & msg
  f.Close
  On Error GoTo 0
End Sub

' Return True when the backend answers the health check on 127.0.0.1:8119
Function IsServing()
  Dim http
  IsServing = False
  On Error Resume Next
  Set http = CreateObject("MSXML2.XMLHTTP")
  http.Open "GET", HEALTH_URL, False
  http.Send
  If Err.Number = 0 Then
    If http.Status = 200 Then
      IsServing = True
    End If
  End If
  Err.Clear
  On Error GoTo 0
End Function
