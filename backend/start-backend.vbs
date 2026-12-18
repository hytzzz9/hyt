' File      : start-backend.vbs
' Author    : Hou Yutong 24002120119
' Time      : 2026-12-18
' Purpose   : Keep backend/server.js running with no visible window.
'             Launched at logon by the Startup shortcut, so the admin page works
'             right after a reboot; if the server exits or crashes it restarts itself.
' How it works:
'   1) probes http://127.0.0.1:8119/api/health
'   2) if no answer, runs `node server.js` (hidden console) and waits for exit
'   3) output is appended to backend/server.log for troubleshooting

Option Explicit

Const HEALTH_URL = "http://127.0.0.1:8119/api/health"

Dim fso, sh, backendDir, exitCode, failures

Set fso = CreateObject("Scripting.FileSystemObject")
Set sh = CreateObject("WScript.Shell")
backendDir = fso.GetParentFolderName(WScript.ScriptFullName)
sh.CurrentDirectory = backendDir

' node must be available on PATH; if not, quit silently (the .bat prints the hint)
If sh.Run("cmd /c node -v > """ & backendDir & "\server.log"" 2>&1", 0, True) <> 0 Then
  WScript.Quit 1
End If

failures = 0
Do
  If IsServing() Then
    failures = 0
    WScript.Sleep 5000
  Else
    exitCode = sh.Run("cmd /c node server.js >> ""server.log"" 2>&1", 0, True)
    If exitCode = 0 Then
      ' 0 means either a clean exit or "port already in use" (server.js exits 0)
      failures = 0
      WScript.Sleep 2000
    Else
      failures = failures + 1
      If failures >= 3 Then
        WScript.Sleep 30000
        failures = 0
      Else
        WScript.Sleep 3000
      End If
    End If
  End If
Loop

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
