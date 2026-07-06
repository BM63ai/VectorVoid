@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  start "" "%~dp0arcade.html"
  exit /b
)
start "Vector Void Server" /min node "%~dp0server.js"
timeout /t 1 /nobreak >nul
start "" "http://127.0.0.1:8020/arcade.html"
