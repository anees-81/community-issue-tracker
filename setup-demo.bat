@echo off
echo ========================================
echo   Community Issue Tracker - Demo Setup
echo ========================================

echo.
echo Starting MongoDB (if installed locally)...
net start MongoDB 2>nul

echo.
echo Setting up demo data...
cd backend
node src/seedDemo.js

echo.
echo Starting Backend Server...
start "Backend Server" cmd /k "npm run dev"

echo.
echo Waiting 5 seconds for backend to start...
timeout /t 5 /nobreak >nul

echo.
echo Starting Frontend Server...
cd ..\frontend
start "Frontend Server" cmd /k "npm start"

echo.
echo ========================================
echo   DEMO SETUP COMPLETE!
echo ========================================
echo.
echo Demo Accounts:
echo   john@demo.com / demo123
echo   jane@demo.com / demo123  
echo   mike@demo.com / demo123
echo   admin@demo.com / admin123 (Admin)
echo.
echo Frontend: http://localhost:3000
echo Backend:  http://localhost:5001
echo.
echo Press any key to exit...
pause >nul
