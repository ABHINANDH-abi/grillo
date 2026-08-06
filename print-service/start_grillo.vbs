' ============================================================
'  GRILLO THERMAL PRINT SERVICE — AUTO-UPDATE LAUNCHER v4.0
'  Save as: C:\Grilloprint\start_grillo.vbs
'  Double-click to start.
'  AUTO-DOWNLOADS latest server.js from GitHub on every start!
'  No manual file copying ever needed again.
' ============================================================

Dim WshShell, fso
Set WshShell = CreateObject("WScript.Shell")
Set fso      = CreateObject("Scripting.FileSystemObject")

Const SERVER_PATH = "C:\Grilloprint\server.js"
Const LOG_PATH    = "C:\Grilloprint\grillo_print_log.txt"
Const GITHUB_URL  = "https://raw.githubusercontent.com/ABHINANDH-abi/grillo/main/print-service/server.js"

' Step 1: Kill any existing node.exe (clears port 9123)
WshShell.Run "cmd /c taskkill /F /IM node.exe", 0, True

' Step 2: Wait for port to release
WScript.Sleep 1000

' Step 3: Auto-download latest server.js from GitHub
Dim psCmd
psCmd = "powershell -NoProfile -ExecutionPolicy Bypass -Command " & _
        """try { Invoke-WebRequest -Uri '" & GITHUB_URL & "' -OutFile '" & SERVER_PATH & "' -UseBasicParsing -TimeoutSec 10; Write-Output 'UPDATE OK' } " & _
        "catch { Write-Output 'UPDATE FAILED - using existing file' }"""
WshShell.Run psCmd, 0, True

' Step 4: Start node server.js silently, log output to file
WshShell.Run "cmd /c node """ & SERVER_PATH & """ > """ & LOG_PATH & """ 2>&1", 0, False

Set WshShell = Nothing
Set fso      = Nothing
