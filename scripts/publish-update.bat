@echo off
setlocal enabledelayedexpansion

echo.
echo ========================================================
echo   CodeByTushu - 1-Command Release Publisher
echo ========================================================
echo.

REM 1. Optional bump type argument (patch | minor | major), default: patch
set BUMP_TYPE=%1
if "%BUMP_TYPE%"=="" set BUMP_TYPE=patch

echo [1/4] Bumping app version (%BUMP_TYPE%)...
node scripts\bump-version.js %BUMP_TYPE%
if errorlevel 1 (
  echo [ERROR] Version bump failed!
  exit /b 1
)

for /f "delims=" %%v in ('node -p "require('./package.json').version"') do set NEW_VER=%%v
echo New Version: v%NEW_VER%
echo.

echo [2/4] Syncing Capacitor Android project...
call npx cap sync android
if errorlevel 1 (
  echo [ERROR] npx cap sync android failed!
  exit /b 1
)
echo.

echo [3/4] Staging and committing changes...
git add .
git commit -m "Release v%NEW_VER%: auto-bump version & publish update"
if errorlevel 1 (
  echo [WARN] Nothing new to commit or commit failed. Proceeding to push...
)
echo.

echo [4/4] Pushing to GitHub main branch...
git push origin main
if errorlevel 1 (
  echo [ERROR] git push failed! Push manually from VS Code or GitHub Desktop.
  exit /b 1
)

echo.
echo ========================================================
echo   SUCCESS! v%NEW_VER% pushed to GitHub.
echo   GitHub Actions is building signed CodeByTushu.apk now.
echo   Releases: https://github.com/Tushpendra-Kumar/CodeByTushu-App/releases
echo   Latest:   https://github.com/Tushpendra-Kumar/CodeByTushu-App/releases/latest/download/CodeByTushu.apk
echo ========================================================
echo.
endlocal
