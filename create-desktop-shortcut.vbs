Set WshShell = CreateObject("WScript.Shell")
strDesktop = WshShell.SpecialFolders("Desktop")
strPath = WshShell.CurrentDirectory

Set oShellLink = WshShell.CreateShortcut(strDesktop & "\Grillo Shawarma POS.lnk")
oShellLink.TargetPath = strPath & "\start-pos.bat"
oShellLink.WorkingDirectory = strPath
oShellLink.WindowStyle = 1
oShellLink.Description = "Launch Grillo Shawarma POS Billing Application"
oShellLink.Save

WScript.Echo "Desktop Shortcut created successfully!"
