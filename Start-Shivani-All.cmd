@echo off
title SHIVANI SILKS - All-in-One Launcher
cd /d "%~dp0"

echo ===================================================
echo             SHIVANI SILKS E-COMMERCE
echo ===================================================
echo.

:: 1. Check Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed or not in PATH.
    echo Please install Node.js (v20 or v22) from https://nodejs.org
    pause
    exit /b 1
)

:: 2. Check npm
where npm >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] npm is not installed or not in PATH.
    pause
    exit /b 1
)

echo [OK] Node.js and npm detected.
echo.

:: 3. Check environment configuration
if not exist "server\.env" (
    echo [INFO] Creating server\.env from .env.example...
    copy "server\.env.example" "server\.env" >nul
)

if not exist "web\.env.local" (
    echo [INFO] Creating web\.env.local...
    copy "web\.env.example" "web\.env.local" >nul
)

:: 4. Install missing dependencies safely
if not exist "server\node_modules" (
    echo [INFO] Installing server dependencies...
    call npm --prefix server install
)

if not exist "web\node_modules" (
    echo [INFO] Installing web dependencies...
    call npm --prefix web install
)

echo [OK] Dependencies verified.
echo.

:: 5. Start Backend API
echo [INFO] Starting Backend API (http://localhost:5000)...
start "Shivani API (Port 5000)" powershell -NoExit -Command "cd server; npm start"

:: 6. Start Customer Website & Admin Portal
echo [INFO] Starting Customer Website & Admin Portal (http://localhost:3000)...
start "Shivani Web (Port 3000)" powershell -NoExit -Command "cd web; npm run dev"

echo.
echo ===================================================
echo Services launching:
echo  - Customer Website: http://localhost:3000
echo  - Admin Portal:     http://localhost:3000/admin
echo  - Backend API:      http://localhost:5000/api/v1
echo  - Health Check:     http://localhost:5000/health
echo  - Readiness Check:  http://localhost:5000/ready
echo ===================================================
echo.

:: 8. Wait for services to initialize
echo Waiting for services to initialize...
timeout /t 5 >nul

:: 9. Open Website in browser
echo Opening Customer Website in default browser...
start http://localhost:3000

:: 10. Open Admin Portal in browser
echo Opening Admin Portal in default browser...
start http://localhost:3000/admin

echo.
echo Startup completed! Keep the running terminal windows open.
pause
