@echo off
REM ============================================================
REM  FILE    : setup_bison.bat
REM  PROJECT : Simple Compiler Front-End
REM  PURPOSE : Downloads and sets up Bison (win_bison) from
REM            the WinFlexBison GitHub releases into the
REM            local tools\bison\ directory.
REM
REM  Run ONCE before building:
REM    setup_bison.bat
REM
REM  After this, build.bat will automatically find bison.
REM ============================================================

setlocal

set TOOLS_DIR=%~dp0tools\bison
set DOWNLOAD_ZIP=%TEMP%\winflexbison.zip
set WINFLEX_URL=https://github.com/lexxmark/winflexbison/releases/download/v2.5.25/win_flex_bison-2.5.25.zip

echo.
echo ============================================
echo  Setting up Bison for Simple Compiler
echo ============================================
echo.

REM ---- Create tools directory ----
if not exist "%TOOLS_DIR%\bin" mkdir "%TOOLS_DIR%\bin"
if not exist "%TOOLS_DIR%\share\bison" mkdir "%TOOLS_DIR%\share\bison"

REM ---- Download WinFlexBison ----
echo [1/3] Downloading WinFlexBison from GitHub...
powershell -Command "Invoke-WebRequest -Uri '%WINFLEX_URL%' -OutFile '%DOWNLOAD_ZIP%' -UseBasicParsing"
if errorlevel 1 (
    echo [ERROR] Download failed. Check your internet connection.
    echo         Manual download: https://github.com/lexxmark/winflexbison/releases
    exit /b 1
)
echo  Download complete.

REM ---- Extract ----
echo [2/3] Extracting...
powershell -Command "Expand-Archive -Path '%DOWNLOAD_ZIP%' -DestinationPath '%TEMP%\winflexbison_tmp' -Force"
if errorlevel 1 (
    echo [ERROR] Extraction failed.
    exit /b 1
)

REM ---- Copy bison + data files ----
echo [3/3] Installing to tools\bison\...
copy /Y "%TEMP%\winflexbison_tmp\win_bison.exe"  "%TOOLS_DIR%\bin\bison.exe"  >nul
copy /Y "%TEMP%\winflexbison_tmp\win_flex.exe"   "%TOOLS_DIR%\bin\flex.exe"   >nul 2>nul
REM Copy bison data directory if it exists
if exist "%TEMP%\winflexbison_tmp\data" (
    xcopy /E /Y /Q "%TEMP%\winflexbison_tmp\data\*" "%TOOLS_DIR%\share\bison\" >nul
)

REM ---- Cleanup ----
del /f /q "%DOWNLOAD_ZIP%" >nul 2>nul
rmdir /s /q "%TEMP%\winflexbison_tmp" >nul 2>nul

echo.
echo ============================================
echo  Bison setup COMPLETE!
echo  Installed to: %TOOLS_DIR%\bin\bison.exe
echo.
echo  Now run:  build.bat
echo ============================================
echo.
