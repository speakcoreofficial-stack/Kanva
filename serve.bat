@echo off
rem Kanvas ko local server par chalao (PWA / mobile testing ke liye)
cd /d "%~dp0"
where python >nul 2>nul
if errorlevel 1 (
  echo Python nahi mila. Aap index.html ko seedha double-click bhi kar sakte hain.
  pause
  exit /b 1
)
start "" http://localhost:5173/
python -m http.server 5173
pause
