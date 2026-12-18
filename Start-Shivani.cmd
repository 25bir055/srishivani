@echo off
cd /d "%~dp0"
node setup.mjs || goto fail
findstr /C:"PASTE_SUPABASE_SESSION_POOLER_URI_HERE" server\.env >nul
if not errorlevel 1 (
 echo Replace DATABASE_URL in Notepad with your Supabase Session pooler URI. Save and run this file again.
 start "" notepad.exe server\.env
 goto done
)
if not exist server\node_modules\pg call npm --prefix server ci || goto fail
if not exist web\node_modules\next call npm --prefix web ci || goto fail
if not exist .seeded (
 call npm --prefix server run seed || goto fail
 echo done>.seeded
)
if not exist .grey-catalogue-added (
 call npm --prefix server run catalogue || goto fail
 echo done>.grey-catalogue-added
)
start "Shivani API" cmd /k "npm --prefix server start"
echo Open http://localhost:3000 when Next.js is ready.
call npm --prefix web run dev
goto done
:fail
echo Setup failed. Check Node.js 22, the Supabase URI and server/schema.sql.
:done
pause
