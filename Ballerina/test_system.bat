@echo off
REM KindPaws Pet Adoption System - Integration Test Script (Windows)
REM This script tests the complete system integration

echo 🐾 KindPaws Pet Adoption System - Integration Test
echo ==================================================

REM Configuration
set BACKEND_URL=http://localhost:8080
set FRONTEND_URL=http://localhost:5173
set API_URL=%BACKEND_URL%/api

REM Test counters
set /a TESTS_PASSED=0
set /a TESTS_FAILED=0

echo.
echo 1. Testing Backend Services
echo ----------------------------

REM Test backend health
echo Testing: Backend health check
curl -s "%API_URL%/health" >nul 2>&1
if %errorlevel% equ 0 (
    echo ✓ PASS: Backend health check
    set /a TESTS_PASSED+=1
) else (
    echo ✗ FAIL: Backend health check
    set /a TESTS_FAILED+=1
)

REM Test pets endpoint
echo Testing: Pets API endpoint
curl -s "%API_URL%/pets" >nul 2>&1
if %errorlevel% equ 0 (
    echo ✓ PASS: Pets API endpoint
    set /a TESTS_PASSED+=1
) else (
    echo ✗ FAIL: Pets API endpoint
    set /a TESTS_FAILED+=1
)

echo.
echo 2. Testing File Structure
echo --------------------------

REM Check important files exist
set files=backend\main.bal backend\Ballerina.toml backend\comprehensive_supabase_schema.sql Pet-adoption-frontend\Pet-adoption-frontend\package.json Pet-adoption-frontend\Pet-adoption-frontend\src\App.jsx README.md supabase_setup.md DEPLOYMENT.md

for %%f in (%files%) do (
    if exist "%%f" (
        echo ✓ PASS: File exists: %%f
        set /a TESTS_PASSED+=1
    ) else (
        echo ✗ FAIL: File missing: %%f
        set /a TESTS_FAILED+=1
    )
)

echo.
echo 3. Testing Configuration
echo ------------------------

REM Check if backend has Supabase configuration
findstr /c:"supabase.co" backend\main.bal >nul 2>&1
if %errorlevel% equ 0 (
    echo ✓ PASS: Backend has Supabase URL configured
    set /a TESTS_PASSED+=1
) else (
    echo ✗ FAIL: Backend missing Supabase URL configuration
    set /a TESTS_FAILED+=1
)

REM Check if frontend has API configuration
findstr /c:"localhost:8080" Pet-adoption-frontend\Pet-adoption-frontend\src\services\api.js >nul 2>&1
if %errorlevel% equ 0 (
    echo ✓ PASS: Frontend has API URL configured
    set /a TESTS_PASSED+=1
) else (
    echo ✗ FAIL: Frontend missing API URL configuration
    set /a TESTS_FAILED+=1
)

echo.
echo 4. Testing Frontend Build
echo -------------------------

if exist "Pet-adoption-frontend\Pet-adoption-frontend\dist" (
    echo ✓ PASS: Frontend build directory exists
    set /a TESTS_PASSED+=1
    
    if exist "Pet-adoption-frontend\Pet-adoption-frontend\dist\index.html" (
        echo ✓ PASS: Frontend index.html exists
        set /a TESTS_PASSED+=1
    ) else (
        echo ✗ FAIL: Frontend index.html missing
        set /a TESTS_FAILED+=1
    )
) else (
    echo ✗ FAIL: Frontend build directory missing (run 'npm run build')
    set /a TESTS_FAILED+=1
)

echo.
echo Test Results Summary
echo ====================
echo Tests Passed: %TESTS_PASSED%
echo Tests Failed: %TESTS_FAILED%
set /a TOTAL_TESTS=%TESTS_PASSED%+%TESTS_FAILED%
echo Total Tests: %TOTAL_TESTS%

if %TESTS_FAILED% equ 0 (
    echo.
    echo 🎉 All tests passed! Your system is ready.
    echo.
    echo Next Steps:
    echo 1. Set up Supabase following supabase_setup.md
    echo 2. Start backend: cd backend ^&^& bal run
    echo 3. Start frontend: cd Pet-adoption-frontend\Pet-adoption-frontend ^&^& npm run dev
    echo 4. Open http://localhost:5173 in your browser
) else (
    echo.
    echo ❌ Some tests failed. Please check the issues above.
    echo.
    echo Common Solutions:
    echo 1. Make sure all files are in the correct locations
    echo 2. Check Supabase configuration in backend\main.bal
    echo 3. Build the frontend: cd Pet-adoption-frontend\Pet-adoption-frontend ^&^& npm run build
    echo 4. Follow the setup guide in supabase_setup.md
)

pause