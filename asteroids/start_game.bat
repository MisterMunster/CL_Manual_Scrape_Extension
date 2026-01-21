@echo off
echo Starting Asteroids...
echo Checking dependencies...
call npm install
if %errorlevel% neq 0 (
    echo Error installing dependencies.
    pause
    exit /b %errorlevel%
)
echo Launching Game...
call npm start
if %errorlevel% neq 0 (
    echo Error starting game.
    pause
    exit /b %errorlevel%
)
