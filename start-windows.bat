@echo off
title Zombie Rundy - serwer LAN
where node >nul 2>nul || (echo Nie znaleziono Node.js. Zainstaluj go z https://nodejs.org i uruchom ten plik ponownie. & pause & exit /b)
node "%~dp0server.js"
pause
