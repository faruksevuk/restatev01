@echo off
title Premium Real Estate - Demo Launcher
cd /d "%~dp0"

echo ===============================================
echo    Premium Real Estate - local demo
echo ===============================================
echo.
echo Launching two windows:
echo    - S3 mock (s3rver)   http://localhost:4568
echo    - Next dev server    http://localhost:3000
echo.

start "S3 mock (s3rver)" cmd /k pnpm s3:dev
start "Next dev server" cmd /k pnpm dev

echo Waiting ~8s for the dev server to boot...
timeout /t 8 /nobreak >nul

start "" "http://localhost:3000/tr"

echo.
echo Public site : http://localhost:3000/tr   (also /en /ar /ru)
echo Admin panel : http://localhost:3000/admin   (login: admin / admin123)
echo.
echo To STOP the demo, close the two opened windows.
echo.
pause
