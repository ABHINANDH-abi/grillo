@echo off
title Grillo Shawarma POS Production Launcher
color 0A

echo ===================================================
echo     GRILLO SHAWARMA POS - ADMIN COMPUTER LAUNCHER  
echo ===================================================
echo.

cd /d "%~dp0"

IF NOT EXIST "dist\index.html" (
    echo Building production app bundle...
    call npm run build
)

echo Starting POS HTTP Production Server on Port 8080...
start /b node server.js > pos_server.log 2>&1

timeout /t 2 /nobreak >nul

echo Opening Dedicated Desktop POS App Window...
start msedge --app=http://localhost:8080 || start chrome --app=http://localhost:8080 || start http://localhost:8080

echo.
echo POS Application is running! Keep this window open or minimized.
echo URL: http://localhost:8080
echo ===================================================
