@echo off
REM Job Tracker Backend Server Manager for Windows

setlocal enabledelayedexpansion

if "%SERVERLESS_PORT%"=="" set SERVERLESS_PORT=3002

set COMMAND=%1
if "%COMMAND%"=="" set COMMAND=start

if "%COMMAND%"=="help" goto help
if "%COMMAND%"=="start" goto start
if "%COMMAND%"=="stop" goto stop
if "%COMMAND%"=="restart" goto restart
if "%COMMAND%"=="kill" goto stop
if "%COMMAND%"=="status" goto status

:help
echo.
echo Job Tracker Backend Server Manager
echo.
echo Usage:
echo   start-server.bat [command]
echo.
echo Commands:
echo   start               Start the server (default)
echo   stop                Stop the server
echo   restart             Stop and start the server
echo   kill                Force kill the server
echo   status              Check if server is running
echo.
echo Examples:
echo   start-server.bat start
echo   start-server.bat stop
echo   start-server.bat restart
echo.
goto end

:start
echo.
echo [*] Starting Job Tracker Backend Server...
echo [*] Port: %SERVERLESS_PORT%
echo.

for /f "tokens=5" %%a in ('netstat -aon ^| find ":%SERVERLESS_PORT% " ^| find "LISTENING"') do set PID=%%a

if not "%PID%"=="" (
  echo [!] Port %SERVERLESS_PORT% is already in use!
  echo [!] Process ID: !PID!
  set /p KILL="[?] Kill existing process? (y/n): "
  if /i "!KILL!"=="y" (
    taskkill /PID !PID! /F >nul 2>&1
    echo [+] Process killed successfully
    timeout /t 1 /nobreak >nul
  ) else (
    echo [-] Aborted
    goto end
  )
)

echo [+] Starting serverless offline...
echo.
set SERVERLESS_PORT=%SERVERLESS_PORT%
call npm start
goto end

:stop
echo.
echo [*] Stopping server on port %SERVERLESS_PORT%...

for /f "tokens=5" %%a in ('netstat -aon ^| find ":%SERVERLESS_PORT% " ^| find "LISTENING"') do (
  set PID=%%a
  echo [+] Found process: !PID!
  taskkill /PID !PID! /F >nul 2>&1
  if errorlevel 0 (
    echo [+] Process killed successfully
  ) else (
    echo [-] Failed to kill process
  )
)

goto end

:restart
echo.
echo [*] Restarting server...
for /f "tokens=5" %%a in ('netstat -aon ^| find ":%SERVERLESS_PORT% " ^| find "LISTENING"') do (
  set PID=%%a
  taskkill /PID !PID! /F >nul 2>&1
)
timeout /t 2 /nobreak >nul
call npm start
goto end

:status
for /f "tokens=5" %%a in ('netstat -aon ^| find ":%SERVERLESS_PORT% " ^| find "LISTENING"') do (
  set PID=%%a
)

if not "%PID%"=="" (
  echo [+] Server is running on port %SERVERLESS_PORT% (PID: !PID!)
) else (
  echo [-] Server is not running on port %SERVERLESS_PORT%
)

goto end

:end
pause
