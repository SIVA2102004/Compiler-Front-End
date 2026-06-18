# Simple-Compiler-Front-End

> **Compiler Design Mini Project** — 7th / 8th Semester  
> Built with **Flex (Lex)**, **GNU Bison (YACC)**, **C**, and a **Node.js Web Interface**

---

## 🚀 Live Web Interface

A premium interactive web app is included — type C code in the browser and instantly see every phase of compilation.

**To start the web server:**
```bash
cd web-app
npm install
node server.js
# Open http://localhost:3000
```

Or just double-click **`start-web.bat`** (Windows).

---

## 📦 Modules Implemented

| Module | Description | File |
|--------|-------------|------|
| **Lexical Analysis** | Tokenises keywords, identifiers, numbers, operators, delimiters | `lexer.l` |
| **Syntax Analysis** | LALR(1) parser with operator precedence, parse-tree reductions | `parser.y` |
| **Symbol Table** | Insert / Search / Display with duplicate-declaration detection | `symboltable.h`, `symboltable.c` |
| **Error Reporting** | Lexical, Syntax, and Semantic errors with line numbers + ANSI colours | All modules |

---

## 🗂 Project Structure

```
Simple-Compiler-Front-End/
│
├── lexer.l               ← Flex lexical analyser
├── parser.y              ← Bison LALR(1) grammar
├── symboltable.h         ← Symbol table header
├── symboltable.c         ← Symbol table implementation
├── main.c                ← Compiler driver
│
├── sample_input.c        ← Valid input demo
├── test_duplicate.c      ← Semantic error: duplicate declaration
├── test_undeclared.c     ← Semantic error: undeclared variable
├── test_lexical_error.c  ← Lexical error: invalid characters
├── test_syntax_error.c   ← Syntax error: malformed statements
│
├── Makefile              ← GNU Make build
├── build.bat             ← Windows batch build script
├── run.ps1               ← PowerShell runner (all tests)
├── setup_bison.bat       ← One-click Bison installer
├── start-web.bat         ← One-click web server launcher
│
├── web-app/              ← 🌐 Web Interface
│   ├── server.js         ← Express backend (runs compiler.exe)
│   ├── package.json
│   └── public/
│       ├── index.html    ← UI structure
│       ├── styles.css    ← Premium dark-mode CSS
│       └── app.js        ← Frontend JavaScript
│
├── output.txt            ← Compilation summary (generated)
├── symbol_table.txt      ← Symbol table output (generated)
│
└── report/
    ├── Project_Report.md ← 14-section academic report
    └── screenshots/
```

---

## 🛠 Build & Run (CLI)

### Prerequisites
| Tool | Download |
|------|---------|
| Flex | [GnuWin32](https://gnuwin32.sourceforge.net/packages/flex.htm) |
| Bison | Run `setup_bison.bat` (auto-downloads WinFlexBison) |
| GCC | [MinGW-w64](https://www.mingw-w64.org/) |
| Node.js | [nodejs.org](https://nodejs.org/) — for web interface |

### Build
```powershell
# Step 1 — install Bison (first time only)
.\setup_bison.bat

# Step 2 — build the compiler
.\run.ps1 -Build

# Step 3 — run on sample input
.\run.ps1

# Step 4 — run all test scenarios
.\run.ps1 -Test
```

### Manual build steps
```bash
# Bison → parser
.\tools\bison\bin\bison.exe -d parser.y

# Flex → lexer
flex lexer.l

# GCC → executable
gcc -Wall -std=c99 -g lex.yy.c parser.tab.c symboltable.c main.c -o compiler.exe
```

---

## ✅ Sample Output

```
╔══════════════════════════════════════════════════════╗
║      SIMPLE COMPILER FRONT-END  (CD Mini Project)    ║
╚══════════════════════════════════════════════════════╝

  [TOKEN #  1]  KEYWORD        : int
  [TOKEN #  2]  IDENTIFIER     : a
  [TOKEN #  3]  OPERATOR       : =
  [TOKEN #  4]  INT_NUM        : 10
  ...
  [Reduction #5] decl_stmt -> type_spec IDENTIFIER = expr ;
  ...

╔══════════════════════════════════════╗
║   ✔  Parsing Successful!             ║
╚══════════════════════════════════════╝

+-----------------+-----------+--------+-------------+
| Identifier      | Type      | Line   | Initialized |
+-----------------+-----------+--------+-------------+
| a               | int       | 1      | Yes         |
| b               | float     | 2      | Yes         |
| c               | char      | 3      | No          |
+-----------------+-----------+--------+-------------+
```

---

## 🌐 Web Interface Features

- **Code editor** with live line numbers and syntax highlighting
- **6 sample programs** (basic, arithmetic, all error types) in a dropdown
- **5 result tabs** — Tokens 🔤, Parse Tree 🌿, Symbol Table 📋, Errors ⚠, Raw Output 📄
- **Color-coded tokens** — purple=keywords, blue=identifiers, orange=numbers
- **Download** symbol table as CSV
- **Copy** raw compiler output to clipboard
- `Ctrl+Enter` keyboard shortcut to compile

---

## 📖 References

1. Aho, Lam, Sethi, Ullman — *Compilers: Principles, Techniques, and Tools* (Dragon Book), Pearson, 2006.
2. John Levine — *Flex & Bison*, O'Reilly, 2009.
3. GNU Flex Manual — https://westes.github.io/flex/manual/
4. GNU Bison Manual — https://www.gnu.org/software/bison/manual/

---

*Compiler Design Mini Project · 7th/8th Semester*
