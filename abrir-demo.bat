@echo off
cd /d "%~dp0"
where npm >nul 2>nul
if errorlevel 1 (
  echo Falta Node.js. Instalalo desde https://nodejs.org y volve a abrir este archivo.
  pause
  exit /b 1
)
if not exist node_modules call npm install
if errorlevel 1 (
  echo No se pudieron instalar los paquetes.
  pause
  exit /b 1
)
call npm run dev
pause
