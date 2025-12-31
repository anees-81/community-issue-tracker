@echo off
echo ========================================
echo   COMPREHENSIVE PROJECT TEST
echo ========================================

echo.
echo 1. Testing Backend Server...
cd backend
echo Starting backend server...
start "Backend" cmd /k "node src/app.js"

echo.
echo Waiting 5 seconds for backend to start...
timeout /t 5 /nobreak >nul

echo.
echo 2. Testing API Health...
curl -s http://localhost:5001/api/health

echo.
echo 3. Seeding Demo Data...
node src/seedDemo.js

echo.
echo 4. Starting Frontend...
cd ..\frontend
start "Frontend" cmd /k "npm start"

echo.
echo ========================================
echo   PROJECT TEST COMPLETE
echo ========================================
echo.
echo Backend: http://localhost:5001
echo Frontend: http://localhost:3000
echo.
echo Demo Accounts:
echo - john@demo.com / demo123
echo - jane@demo.com / demo123
echo - admin@demo.com / admin123
echo.
pause
