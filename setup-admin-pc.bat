@echo off
title Grillo Shawarma POS - Admin PC One-Click Setup
color 0A

echo =========================================================
echo    GRILLO SHAWARMA POS - ADMIN PC AUTOMATED INSTALLER   
echo =========================================================
echo.

cd /d "%~dp0"

echo Step 1: Installing node dependencies...
call npm install --production=false

echo.
echo Step 2: Building production bundle...
call npm run build

echo.
echo Step 3: Generating Desktop Shortcut...
cscript //nologo create-desktop-shortcut.vbs

echo.
echo =========================================================
echo    SETUP COMPLETE! Launching POS Production Server...    
echo =========================================================
echo.

call start-pos.bat
