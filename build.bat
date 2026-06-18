@echo off
REM ============================================================
REM  FILE    : build.bat
REM  PROJECT : Simple Compiler Front-End
REM  PURPOSE : One-click build script for Windows.
REM
REM  Automatically detects Flex and Bison from:
REM    - System PATH
REM    - GnuWin32  (C:\Program Files (x86)\GnuWin32\bin)
REM    - WinFlexBison (common install paths)
REM  GCC is auto-detected from MinGW64 / PATH.
REM
REM  Usage:
REM    build.bat          <- build compiler
REM    build.bat run      <- build and run on sample_input.c
REM    build.bat clean    <- remove generated files
REM    build.bat test     <- build and run all test files
REM ============================================================

setlocal

REM ---- Paths -----------------------------------------------
set GNUWIN32=C:\Program Files (x86)\GnuWin32\bin
set MINGW64=C:\mingw64\mingw64\bin

REM ---- Auto-detect FLEX ------------------------------------
set FLEX_EXE=flex
where flex >nul 2>&1
if errorlevel 1 (
    if exist "%GNUWIN32%\flex.exe" (
        set FLEX_EXE="%GNUWIN32%\flex.exe"
    ) else (
        echo [ERROR] flex.exe not found on PATH or in GnuWin32.
        echo         Download from: https://gnuwin32.sourceforge.net/packages/flex.htm
        exit /b 1
    )
)

REM ---- Auto-detect BISON -----------------------------------
set BISON_EXE=bison
where bison >nul 2>&1
if errorlevel 1 (
    REM Check local tools\bison folder (bundled in this project if you ran setup)
    if exist "%~dp0tools\bison\bin\bison.exe" (
        set BISON_EXE="%~dp0tools\bison\bin\bison.exe"
        set BISON_PKGDATADIR=%~dp0tools\bison\share\bison
    ) else (
        echo.
        echo [ERROR] bison.exe not found.
        echo.
        echo  How to install Bison on Windows (choose ONE):
        echo.
        echo  Option 1 - WinFlexBison (recommended):
        echo    1. Download from: https://github.com/lexxmark/winflexbison/releases
        echo    2. Extract the zip to a folder, e.g. C:\winflexbison\
        echo    3. Copy win_bison.exe to the same folder as bison.exe
        echo       (rename win_bison.exe to bison.exe)
        echo       OR add the folder to your System PATH.
        echo    4. Re-run build.bat
        echo.
        echo  Option 2 - Download GnuWin32 bison:
        echo    Run: setup_bison.bat   (provided in this project)
        echo.
        exit /b 1
    )
)

REM ---- Auto-detect GCC -------------------------------------
set CC_EXE=gcc
where gcc >nul 2>&1
if errorlevel 1 (
    if exist "%MINGW64%\gcc.exe" (
        set CC_EXE="%MINGW64%\gcc.exe"
    ) else (
        echo [ERROR] gcc.exe not found.
        echo         Install MinGW-w64 from: https://www.msys2.org/
        exit /b 1
    )
)

set CFLAGS=-Wall -std=c99 -g
set TARGET=compiler.exe

echo.
echo  Detected tools:
echo    FLEX  : %FLEX_EXE%
echo    BISON : %BISON_EXE%
echo    GCC   : %CC_EXE%
echo.

if "%1"=="clean" goto :clean
if "%1"=="run"   goto :run
if "%1"=="test"  goto :test

:build
echo [1/3] Generating parser with Bison...
%BISON_EXE% -d parser.y
if errorlevel 1 (
    echo [ERROR] Bison failed.
    exit /b 1
)

echo [2/3] Generating lexer with Flex...
%FLEX_EXE% lexer.l
if errorlevel 1 (
    echo [ERROR] Flex failed.
    exit /b 1
)

echo [3/3] Compiling with GCC...
%CC_EXE% %CFLAGS% lex.yy.c parser.tab.c symboltable.c main.c -o %TARGET%
if errorlevel 1 (
    echo [ERROR] GCC compilation failed.
    exit /b 1
)

echo.
echo ============================================
echo  Build SUCCESSFUL!  Executable: %TARGET%
echo  Run with:  %TARGET% ^< sample_input.c
echo ============================================
echo.
goto :eof

REM ---- Run -------------------------------------------------
:run
call :build
if errorlevel 1 exit /b 1
echo.
echo ===== Running compiler on sample_input.c =====
echo.
%TARGET% < sample_input.c
goto :eof

REM ---- Test all error scenarios ----------------------------
:test
call :build
if errorlevel 1 exit /b 1
echo.
echo ===== TEST 1: sample_input.c (should SUCCEED) =====
%TARGET% < sample_input.c
echo.
echo ===== TEST 2: test_duplicate.c (duplicate decl errors) =====
%TARGET% < test_duplicate.c
echo.
echo ===== TEST 3: test_undeclared.c (undeclared var errors) =====
%TARGET% < test_undeclared.c
echo.
echo ===== TEST 4: test_lexical_error.c (invalid chars) =====
%TARGET% < test_lexical_error.c
echo.
echo ===== TEST 5: test_syntax_error.c (syntax errors) =====
%TARGET% < test_syntax_error.c
echo.
echo ===== All tests complete =====
goto :eof

REM ---- Clean -----------------------------------------------
:clean
echo Cleaning generated files...
del /f /q lex.yy.c parser.tab.c parser.tab.h 2>nul
del /f /q %TARGET% symbol_table.txt output.txt 2>nul
echo Done.
goto :eof
