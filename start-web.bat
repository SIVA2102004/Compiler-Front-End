@echo off
REM ============================================================
REM  start-web.bat
REM  Launches the Simple Compiler Front-End web server and
REM  opens the browser automatically.
REM ============================================================
title Simple Compiler Web Server

echo.
echo  ================================================
echo   Simple Compiler Front-End ^| Web Interface
echo  ================================================
echo.

REM Make sure Node.js is available
where node >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed or not on PATH.
    echo         Download from: https://nodejs.org/
    pause
    exit /b 1
)

REM Go to web-app directory
cd /d "%~dp0web-app"

REM Install dependencies if node_modules missing
if not exist "node_modules" (
    echo [INFO] Installing dependencies...
    npm install
)

echo.
echo  Server starting at: http://localhost:3000
echo  Press Ctrl+C to stop.
echo.

REM Open browser after 2 seconds
start "" /b cmd /c "timeout /t 2 >nul && start http://localhost:3000"

REM Start server
node server.js
