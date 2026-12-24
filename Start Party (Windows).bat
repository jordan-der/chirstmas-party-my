@echo off
setlocal
title Christmas Party
cd /d "%~dp0"
if not exist "laptop\party.mjs" (
  echo.
  echo  Please unzip the whole folder first.
  echo  Right-click the ZIP you downloaded, choose "Extract All", then open this file again from the new folder.
  echo.
  pause
  exit /b 1
)
set "V=v26.15.1"
set "A=win-x64"
set "H=b1ace379282a421fdd144e7b4b6870bec23daba268f8919e3405b307d7c5500e"
if /i "%PROCESSOR_ARCHITECTURE%"=="ARM64" (
  set "A=win-arm64"
  set "H=149eaec8839d431e279706dd85edb1d3405571a1f70b40cea217ee6500929ba4"
)
set "NODE=.runtime\node-%V%.exe"
if exist "%NODE%" goto run
echo.
echo  First time only: downloading what the game needs, about 90 MB. This can take a few minutes.
echo.
if not exist ".runtime" mkdir ".runtime"
"%SystemRoot%\System32\curl.exe" -fL --retry 3 -o ".runtime\download.tmp" "https://nodejs.org/dist/%V%/%A%/node.exe"
if errorlevel 1 goto failed
"%SystemRoot%\System32\certutil.exe" -hashfile ".runtime\download.tmp" SHA256 | "%SystemRoot%\System32\findstr.exe" /i "%H%" >nul
if errorlevel 1 goto failed
move /y ".runtime\download.tmp" "%NODE%" >nul
if errorlevel 1 goto failed
:run
"%NODE%" "laptop\party.mjs"
echo.
echo  The party has stopped. Scores are saved in the party-data folder.
pause
exit /b 0
:failed
del ".runtime\download.tmp" 2>nul
echo.
echo  The download did not finish. Check the internet connection and open this file again.
echo.
pause
exit /b 1
