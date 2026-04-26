@echo off
title WorkerHub Frontend
echo =========================================
echo       Starting WorkerHub Frontend...
echo =========================================
echo.
echo Please wait a moment for the server to start.
echo The website will open automatically in your browser.
echo.
cd frontend
start http://localhost:5173/
npm run dev
pause
