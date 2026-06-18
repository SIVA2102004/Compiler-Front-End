# ==========================================================
#  run.ps1 - PowerShell runner for Simple Compiler Front-End
#
#  Usage:
#    .\run.ps1                          # run on sample_input.c
#    .\run.ps1 -Input test_duplicate.c  # run on a specific file
#    .\run.ps1 -Test                    # run all test files
#    .\run.ps1 -Build                   # rebuild first, then run
# ==========================================================

param(
    [string]$Input   = "sample_input.c",
    [switch]$Test    = $false,
    [switch]$Build   = $false
)

$BISON_EXE    = ".\tools\bison\bin\bison.exe"
$BISON_DATA   = ".\tools\bison\share\bison"
$FLEX_EXE     = "C:\Program Files (x86)\GnuWin32\bin\flex.exe"
$COMPILER_EXE = ".\compiler.exe"

function Build-Compiler {
    Write-Host "`n[1/3] Generating parser (Bison)..." -ForegroundColor Cyan
    $env:BISON_PKGDATADIR = (Resolve-Path $BISON_DATA).Path
    & $BISON_EXE -d parser.y
    if ($LASTEXITCODE -ne 0) { Write-Host "Bison failed!" -ForegroundColor Red; exit 1 }

    Write-Host "[2/3] Generating lexer (Flex)..." -ForegroundColor Cyan
    & $FLEX_EXE lexer.l
    if ($LASTEXITCODE -ne 0) { Write-Host "Flex failed!" -ForegroundColor Red; exit 1 }

    Write-Host "[3/3] Compiling (GCC)..." -ForegroundColor Cyan
    gcc -Wall -std=c99 -g lex.yy.c parser.tab.c symboltable.c main.c -o compiler.exe
    if ($LASTEXITCODE -ne 0) { Write-Host "GCC failed!" -ForegroundColor Red; exit 1 }

    Write-Host "`nBuild SUCCESSFUL!" -ForegroundColor Green
}

function Run-Compiler($file) {
    Write-Host "`n===== Running compiler on: $file =====" -ForegroundColor Yellow
    Get-Content $file | & $COMPILER_EXE
}

# ---- Build if requested or compiler.exe missing ----
if ($Build -or -not (Test-Path $COMPILER_EXE)) {
    Build-Compiler
}

# ---- Run ----
if ($Test) {
    Run-Compiler "sample_input.c"
    Run-Compiler "test_duplicate.c"
    Run-Compiler "test_undeclared.c"
    Run-Compiler "test_lexical_error.c"
    Run-Compiler "test_syntax_error.c"
} else {
    Run-Compiler $Input
}
