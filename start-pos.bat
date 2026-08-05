@echo off
title Grillo Shawarma POS Production Launcher
color 0A

echo ===================================================
echo     GRILLO SHAWARMA POS - ADMIN COMPUTER LAUNCHER  
echo ===================================================
echo.

cd /d "%~dp0"

echo Building latest production app bundle...
call npm run build

echo Stopping any existing print/web services...
powershell -NoProfile -Command "Get-NetTCPConnection -LocalPort 9123,8080 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }"

echo Starting Direct Thermal Print Service (Port 9123)...
start /b node print-service/server.js > print_service.log 2>&1

echo Starting POS Web Server (Port 8080)...
start /b node server.js > pos_server.log 2>&1

timeout /t 3 /nobreak >nul

echo Opening Dedicated Desktop POS App Window...
start msedge --app=http://localhost:8080 || start chrome --app=http://localhost:8080 || start http://localhost:8080

echo.
echo ===================================================
echo POS Application and Thermal Print Service are running!
echo URL: http://localhost:8080
echo Print Service: http://localhost:9123
echo ===================================================
