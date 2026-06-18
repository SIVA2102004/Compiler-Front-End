# Simple Compiler Front-End — Project Report

**Course:** Compiler Design (CD)  
**Semester:** 7th / 8th  
**Project Title:** Simple Compiler Front-End using Flex, Bison, and C  
**Tools Used:** Flex 2.6+, GNU Bison 3.x, GCC (C99), Windows Terminal  

---

## Table of Contents

1. [Abstract](#1-abstract)  
2. [Introduction](#2-introduction)  
3. [Problem Statement](#3-problem-statement)  
4. [Objectives](#4-objectives)  
5. [System Architecture](#5-system-architecture)  
6. [Flowchart](#6-flowchart)  
7. [Algorithm](#7-algorithm)  
8. [Modules Description](#8-modules-description)  
9. [Input and Output](#9-input-and-output)  
10. [Advantages](#10-advantages)  
11. [Limitations](#11-limitations)  
12. [Future Scope](#12-future-scope)  
13. [Conclusion](#13-conclusion)  
14. [References](#14-references)  

---

## 1. Abstract

A compiler is a software tool that translates a high-level programming language into a lower-level representation (object code or machine code) that can be executed by a computer. The front-end of a compiler is responsible for reading the source program, analysing its structure, and building an internal representation of it.

This project implements the **front-end phases** of a compiler for a **subset of the C programming language**. The implementation uses **Flex** for lexical analysis, **GNU Bison** for syntax and semantic analysis, and pure **C** for the symbol table and driver modules. The project is modular, well-commented, and produces coloured, human-readable diagnostic output including a full token stream, parse-tree reductions, a formatted symbol table, and detailed error messages.

---

## 2. Introduction

### 2.1 What Is a Compiler?

A compiler is a program that reads a program written in one language (the *source language*) and translates it into an equivalent program in another language (the *target language*). If the target is machine code or assembly, the compiler must also perform optimisation and resource allocation.

### 2.2 Phases of a Compiler

A typical compiler is divided into two major parts:

**Front-End (machine-independent)**

| Phase | Responsibility |
|-------|---------------|
| Lexical Analysis | Break source text into tokens |
| Syntax Analysis | Verify grammatical structure; build parse tree |
| Semantic Analysis | Enforce type rules; build annotated AST |
| Intermediate Code Generation | Produce Three-Address Code / AST |

**Back-End (machine-dependent)**

| Phase | Responsibility |
|-------|---------------|
| Code Optimisation | Improve efficiency of intermediate code |
| Code Generation | Produce target machine code |

This project focuses exclusively on the **front-end** phases.

### 2.3 Tools Used

| Tool | Role |
|------|------|
| **Flex** | Generates a C-based lexical analyser from regular expression rules |
| **GNU Bison** | Generates an LALR(1) parser from a BNF grammar |
| **GCC** | Compiles the generated C sources and hand-written modules |

---

## 3. Problem Statement

Designing and implementing a compiler from scratch is a complex engineering task. However, understanding the front-end phases is essential for any computer science student specialising in systems programming.

The problem addressed by this project is:

> *Design and implement the front-end of a compiler for a subset of C that includes: a lexical analyser capable of tokenising keywords, identifiers, numbers, operators, and delimiters; a syntax analyser capable of parsing variable declarations and arithmetic assignment statements; a symbol table for storing and retrieving variable information; and a semantic analyser for detecting duplicate declarations and undeclared variable usage.*

---

## 4. Objectives

1. Implement a **lexical analyser** using Flex that recognises all tokens of the supported language subset.
2. Implement a **syntax analyser** using Bison that validates the grammatical structure of the input program.
3. Build a **symbol table** module in C that stores, retrieves, and displays variable metadata.
4. Implement **semantic checks** for duplicate variable declarations and undeclared variable usage.
5. Implement an **error reporting** mechanism with line numbers and ANSI colour codes.
6. Produce a complete, runnable tool that can be compiled and executed on Windows.
7. Generate output files: `symbol_table.txt` and `output.txt`.

---

## 5. System Architecture

```
 ┌─────────────────────────────────────────────────────────────────┐
 │                      COMPILER FRONT-END                         │
 │                                                                 │
 │  ┌──────────────┐     ┌──────────────┐     ┌────────────────┐  │
 │  │  Source File │────▶│   LEXICAL    │────▶│    SYNTAX      │  │
 │  │ (sample_     │     │  ANALYSER    │     │   ANALYSER     │  │
 │  │  input.c)    │     │  (lexer.l)   │     │  (parser.y)    │  │
 │  └──────────────┘     │              │     │                │  │
 │                       │ • Tokenises  │     │ • LALR(1)      │  │
 │                       │ • Classifies │     │ • Grammar      │  │
 │                       │ • yylineno   │     │ • Reductions   │  │
 │                       └──────┬───────┘     └───────┬────────┘  │
 │                              │ Token stream         │           │
 │                              │                      ▼           │
 │                              │           ┌─────────────────┐   │
 │                              │           │    SEMANTIC     │   │
 │                              │           │    ANALYSER     │   │
 │                              │           │ (parser.y acts) │   │
 │                              │           │                 │   │
 │                              │           │ • Dup. decl.    │   │
 │                              │           │ • Undecl. var.  │   │
 │                              │           └────────┬────────┘   │
 │                              │                    │            │
 │                              ▼                    ▼            │
 │                    ┌──────────────────────────────────────┐    │
 │                    │           SYMBOL TABLE               │    │
 │                    │         (symboltable.c)              │    │
 │                    │                                      │    │
 │                    │  insertSymbol()  searchSymbol()      │    │
 │                    │  displaySymbolTable()                │    │
 │                    └──────────────┬───────────────────────┘    │
 │                                   │                            │
 │                    ┌──────────────▼───────────────────────┐    │
 │                    │              OUTPUT                   │    │
 │                    │  stdout  |  symbol_table.txt          │    │
 │                    │          |  output.txt                │    │
 │                    └──────────────────────────────────────┘    │
 └─────────────────────────────────────────────────────────────────┘
```

---

## 6. Flowchart

### 6.1 Overall Compilation Flow

```
       START
         │
         ▼
   Read source file
   (via stdin redirect)
         │
         ▼
   ┌─────────────────────┐
   │  LEXICAL ANALYSIS   │
   │  - Scan character   │
   │    by character     │
   │  - Match patterns   │
   │  - Return token     │
   └──────────┬──────────┘
              │
       Valid token? ──No──▶ Print Lexical Error ──▶ Skip character
              │ Yes
              ▼
   ┌─────────────────────┐
   │  SYNTAX ANALYSIS    │
   │  - Feed token to    │
   │    LALR(1) parser   │
   │  - Match grammar    │
   │    rule             │
   └──────────┬──────────┘
              │
       Valid syntax? ──No──▶ Print Syntax Error ──▶ Error Recovery
              │ Yes
              ▼
   ┌─────────────────────┐
   │  SEMANTIC ANALYSIS  │
   │  - On declaration:  │
   │    insertSymbol()   │
   │  - On usage:        │
   │    searchSymbol()   │
   └──────────┬──────────┘
              │
       Duplicate / Undeclared? ──Yes──▶ Print Semantic Error
              │ No
              ▼
   ┌─────────────────────┐
   │  Update SYMBOL      │
   │  TABLE entry        │
   └──────────┬──────────┘
              │
       More tokens? ──Yes──▶ (loop back to Lexical Analysis)
              │ No
              ▼
   Display Symbol Table
         │
         ▼
   Write output.txt
   Write symbol_table.txt
         │
         ▼
        END
```

### 6.2 Symbol Table Operation

```
   insertSymbol(name, type, line, isInit)
          │
          ▼
   Search for 'name' in table
          │
     Found? ──Yes──▶ Semantic Error: Duplicate declaration
          │ No
          ▼
   Table full? ──Yes──▶ Internal Error
          │ No
          ▼
   Add entry → table[count++]
          │
          ▼
       return 0 (success)
```

---

## 7. Algorithm

### 7.1 Lexical Analysis Algorithm

```
Algorithm LEXICAL_ANALYSE(input_stream):
  WHILE not end-of-file DO
    c ← next character from input_stream
    
    IF c is letter or underscore THEN
      Read remaining letters/digits → lexeme
      IF lexeme ∈ {int, float, char, if, else, while, return} THEN
        Return KEYWORD token
      ELSE
        Return IDENTIFIER token
      END IF
      
    ELSE IF c is digit THEN
      Read remaining digits → integer_part
      IF next char is '.' THEN
        Read more digits → fractional_part
        Return FLOAT_NUM token
      ELSE
        Return INT_NUM token
      END IF
      
    ELSE IF c is an operator character THEN
      Peek at next character for two-char operators (==, !=, <=, >=)
      Return appropriate OPERATOR token
      
    ELSE IF c is a delimiter THEN
      Return appropriate DELIMITER token
      
    ELSE IF c is '/' THEN
      IF next char is '/' THEN skip to end of line
      ELSE IF next char is '*' THEN skip until '*/'
      ELSE return SLASH token
      
    ELSE IF c is whitespace THEN
      Ignore
      
    ELSE
      Print LEXICAL ERROR for invalid character
    END IF
  END WHILE
```

### 7.2 Syntax Analysis Algorithm (LALR(1))

```
Algorithm LALR_PARSE(token_stream):
  stack ← [initial_state]
  token ← NEXT_TOKEN()
  
  LOOP:
    s ← top of stack
    action ← ACTION_TABLE[s][token]
    
    IF action = SHIFT(s') THEN
      Push token and state s' onto stack
      token ← NEXT_TOKEN()
      
    ELSE IF action = REDUCE(A → β) THEN
      Pop |β| states from stack
      s' ← top of stack
      Push A and GOTO_TABLE[s'][A] onto stack
      PrintReduction("A → β")
      Execute semantic action for A → β
      
    ELSE IF action = ACCEPT THEN
      Print "Parsing Successful"
      BREAK
      
    ELSE  (action = ERROR)
      Call yyerror()
      Perform error recovery
    END IF
  END LOOP
```

### 7.3 Symbol Table Insert Algorithm

```
Algorithm INSERT_SYMBOL(name, type, lineno, isInit):
  // Step 1: Check for duplicate
  FOR i ← 0 TO symbolCount - 1 DO
    IF table[i].name == name THEN
      PRINT "Semantic Error: Variable 'name' already declared at line table[i].lineno"
      RETURN -1
    END IF
  END FOR
  
  // Step 2: Check capacity
  IF symbolCount >= MAX_SYMBOLS THEN
    PRINT "Internal Error: Symbol table full"
    RETURN -2
  END IF
  
  // Step 3: Insert
  table[symbolCount] ← {name, type, lineno, isInit}
  symbolCount ← symbolCount + 1
  RETURN 0
```

---

## 8. Modules Description

### 8.1 Module 1 — Lexical Analyser (`lexer.l`)

**Purpose:** Convert the raw character stream into a sequence of tokens.

**Key components:**
- `%option yylineno` — automatic line-number tracking
- Named patterns: `IDENTIFIER`, `INTEGER`, `FLOAT`, `WHITESPACE`
- Rules section: 9 categories of patterns (keywords, identifiers, floats, ints, operators, delimiters, comments, whitespace, errors)
- `printToken()` helper prints each token with a sequential index
- `yyerror()` defined here to have access to `yylineno`

**Token categories:**

| Category | Examples | Token Name |
|----------|---------|------------|
| Keywords | `int`, `float`, `char` | `INT`, `FLOAT`, `CHAR`, … |
| Identifiers | `a`, `total_marks` | `IDENTIFIER` |
| Integer literals | `10`, `255` | `INT_NUM` |
| Float literals | `3.14`, `5.5` | `FLOAT_NUM` |
| Operators | `+`, `==`, `<=` | `PLUS`, `EQ`, `LEQ`, … |
| Delimiters | `;`, `(`, `}` | `SEMICOLON`, `LPAREN`, … |
| Comments | `// …`, `/* … */` | *(skipped)* |

### 8.2 Module 2 — Syntax Analyser (`parser.y`)

**Purpose:** Validate the grammatical structure of the token stream and drive semantic actions.

**Grammar in BNF:**

```
program     → stmt_list

stmt_list   → stmt_list stmt
            | stmt

stmt        → decl_stmt
            | assign_stmt

decl_stmt   → type_spec IDENTIFIER ;
            | type_spec IDENTIFIER = expr ;

assign_stmt → IDENTIFIER = expr ;

expr        → expr + term
            | expr - term
            | term

term        → term * factor
            | term / factor
            | factor

factor      → ( expr )
            | - factor
            | INT_NUM
            | FLOAT_NUM
            | IDENTIFIER

type_spec   → int | float | char
```

**Operator precedence (Bison directives):**

| Precedence | Operators | Associativity |
|-----------|-----------|---------------|
| Lowest | `+`, `-` | Left |
| Higher | `*`, `/` | Left |
| Highest | unary `-` | Right |

### 8.3 Module 3 — Symbol Table (`symboltable.h`, `symboltable.c`)

**Purpose:** Store metadata about every declared variable and support lookup.

**Data structure:**
```c
typedef struct {
    char name[64];   // Identifier name
    char type[16];   // "int" / "float" / "char"
    int  lineno;     // Declaration line number
    int  isInit;     // 1 = has initialiser, 0 = no initialiser
} SymbolEntry;
```

**Functions:**

| Function | Description |
|----------|-------------|
| `initSymbolTable()` | Clear all entries, reset counter |
| `insertSymbol(name, type, lineno, isInit)` | Add new entry; error on duplicate |
| `searchSymbol(name)` | Linear search; returns pointer or NULL |
| `displaySymbolTable()` | Print table + write to `symbol_table.txt` |
| `getSymbolCount()` | Return number of stored entries |

**Time complexity:** O(n) for both insert and search (linear array).  
**Space complexity:** O(1) fixed — `MAX_SYMBOLS` = 200 entries.

### 8.4 Module 4 — Semantic Analysis (embedded in `parser.y`)

**Duplicate declaration detection:**
```
When a decl_stmt is reduced:
  call insertSymbol(name, type, line, isInit)
  insertSymbol internally checks for duplicates → prints error
```

**Undeclared variable detection:**
```
When factor → IDENTIFIER is reduced:
  call searchSymbol(name)
  if NULL → print "Variable 'name' used but not declared"

When assign_stmt → IDENTIFIER = expr ; is reduced:
  call searchSymbol(name) for the LHS
  if NULL → print "Variable 'name' used but not declared"
```

### 8.5 Module 5 — Error Reporting

| Error Type | Trigger | Handler |
|-----------|---------|---------|
| **Lexical** | Unrecognised character | Default rule in `lexer.l` |
| **Syntax** | Grammar mismatch | `yyerror()` in `lexer.l` |
| **Semantic** | Duplicate declaration | `insertSymbol()` in `symboltable.c` |
| **Semantic** | Undeclared variable | `searchSymbol()` checks in `parser.y` |

All error messages use **ANSI red** (`\033[1;31m`) for visibility.  
All success messages use **ANSI green** (`\033[1;32m`).

### 8.6 Module 6 — Driver (`main.c`)

**Responsibilities:**
1. Print the startup banner
2. Call `initSymbolTable()`
3. Call `yyparse()` (which pulls tokens from `yylex()`)
4. Print the parse result (success / failure)
5. Call `displaySymbolTable()`
6. Print and write the compilation summary

---

## 9. Input and Output

### 9.1 Sample Input (`sample_input.c`)

```c
/* Multi-line comment:
   This program demonstrates the subset of C
   that our compiler front-end can analyse. */

int a = 10;
float b = 5.5;
char c;

// Arithmetic assignments
a = a + 20;
b = b * 2;

// Parenthesised expressions
a = (a + 5) * 2;
b = (b - 1.5) / 2;

// More variables
int total = 100;
float average = 87.5;

// Complex arithmetic
total = a + 50;
average = (b + 10) * 3;
```

### 9.2 Expected Token Output (excerpt)

```
────────────────────────────────────────────────────
  PHASE 1: LEXICAL ANALYSIS  (Token Stream)
────────────────────────────────────────────────────
  [TOKEN #  1]  KEYWORD        : int
  [TOKEN #  2]  IDENTIFIER     : a
  [TOKEN #  3]  OPERATOR       : =
  [TOKEN #  4]  INT_NUM        : 10
  [TOKEN #  5]  DELIMITER      : ;
  [TOKEN #  6]  KEYWORD        : float
  [TOKEN #  7]  IDENTIFIER     : b
  [TOKEN #  8]  OPERATOR       : =
  [TOKEN #  9]  FLOAT_NUM      : 5.5
  [TOKEN # 10]  DELIMITER      : ;
  [TOKEN # 11]  KEYWORD        : char
  [TOKEN # 12]  IDENTIFIER     : c
  [TOKEN # 13]  DELIMITER      : ;
  ...
```

### 9.3 Expected Reduction Output (excerpt)

```
  Parse-tree reductions (bottom-up):
  [Reduction  #1] type_spec -> int
  [Reduction  #2] factor -> INT_NUM
  [Reduction  #3] term -> factor
  [Reduction  #4] expr -> term
  [Reduction  #5] decl_stmt -> type_spec IDENTIFIER = expr ;
  [Reduction  #6] stmt_list -> stmt
  [Reduction  #7] type_spec -> float
  [Reduction  #8] factor -> FLOAT_NUM
  ...
```

### 9.4 Expected Parsing Result

```
╔══════════════════════════════════════╗
║   ✔  Parsing Successful!            ║
║   No syntax errors detected.        ║
╚══════════════════════════════════════╝
```

### 9.5 Expected Symbol Table Output

```
+-----------------+-----------+--------+-------------+
| Identifier      | Type      | Line   | Initialized |
+-----------------+-----------+--------+-------------+
| a               | int       | 5      | Yes         |
| b               | float     | 6      | Yes         |
| c               | char      | 7      | No          |
| total           | int       | 17     | Yes         |
| average         | float     | 18     | Yes         |
+-----------------+-----------+--------+-------------+
  Total symbols: 5
```

### 9.6 Error Test — Duplicate Declaration

Input:
```c
int x = 5;
int x = 10;
```
Output:
```
[Semantic Error] Line 2: Variable 'x' is already declared (first declared at line 1).
```

### 9.7 Error Test — Undeclared Variable

Input:
```c
y = 100;
```
Output:
```
[Semantic Error] Line 1: Variable 'y' used but not declared.
```

### 9.8 Error Test — Invalid Character

Input:
```c
int $amount = 50;
```
Output:
```
[Lexical Error] Line 1: Invalid character '$'
```

### 9.9 Error Test — Syntax Error

Input:
```c
int a = ;
```
Output:
```
[Syntax Error] Line 1: syntax error, unexpected ';', expecting INT_NUM or FLOAT_NUM or IDENTIFIER or '(' or '-'
```

---

## 10. Advantages

1. **Modular design** — Each phase is implemented in a separate file, making the code easy to maintain and extend.
2. **Coloured output** — ANSI escape codes make errors (red) and success (green) immediately visible.
3. **Automatic line tracking** — `yylineno` provides precise error locations without manual counter management.
4. **Parse-tree visibility** — Every grammar reduction is printed, giving a clear view of the bottom-up parse.
5. **Persistent output** — Symbol table and compilation summary are written to files for offline review.
6. **Error recovery** — The parser uses `error SEMICOLON` to recover and continue parsing after a syntax error.
7. **Educational clarity** — The code is heavily commented and follows the Dragon Book structure exactly.
8. **Standard tools** — Uses industry-standard Flex and Bison, which are available on all major platforms.

---

## 11. Limitations

1. Does not support **function definitions** or **function calls**.
2. Does not support **arrays**, **pointers**, or **structs**.
3. Does not perform **type compatibility checking** (e.g., assigning float to int).
4. Does not produce **intermediate code**, **assembly**, or **machine code**.
5. The symbol table uses a **fixed-size linear array** — no hash table for O(1) lookup.
6. **Scope management** (nested blocks, local vs. global) is not implemented.
7. Control-flow constructs (`if`, `while`) are recognised as tokens but not parsed.
8. Error recovery is limited to **semicolon synchronisation**.

---

## 12. Future Scope

1. **Intermediate Code Generation**  
   Extend the parser to emit Three-Address Code (TAC) or quadruples.

2. **Type System**  
   Add a type annotation to each expression node and check assignments for compatibility.

3. **Control Flow**  
   Add grammar rules for `if-else` and `while` statements with full semantic support.

4. **Function Support**  
   Add rules for function definitions, parameter lists, and return statements; maintain a call graph.

5. **Scoped Symbol Table**  
   Replace the flat array with a stack of hash-table scopes to handle block scoping.

6. **AST Construction**  
   Build an explicit Abstract Syntax Tree during parsing and pretty-print it.

7. **Code Optimisation**  
   Implement constant folding and dead-code elimination on the AST.

8. **Target Code Generation**  
   Generate x86-64 or RISC-V assembly from the optimised AST.

9. **GUI Interface**  
   Build a web or desktop interface where students can type source code and see every phase output side-by-side.

---

## 13. Conclusion

This project successfully implements the **front-end of a compiler** for a subset of the C programming language. All four front-end phases — lexical analysis, syntax analysis, semantic analysis, and symbol table management — are implemented in a modular, well-documented, and runnable form.

The tool correctly:
- Tokenises source programs and prints a labelled token stream
- Validates program syntax using an LALR(1) grammar with proper operator precedence
- Detects and reports duplicate variable declarations and undeclared variable usage
- Maintains a persistent symbol table and saves it to a file
- Reports all errors with line numbers and colour coding

This project demonstrates a thorough understanding of the theoretical and practical aspects of compiler front-end design as taught in the Compiler Design course.

---

## 14. References

1. Alfred V. Aho, Monica S. Lam, Ravi Sethi, Jeffrey D. Ullman — *Compilers: Principles, Techniques, and Tools*, 2nd Edition, Pearson Education, 2006. (The "Dragon Book")

2. John Levine — *Flex & Bison: Text Processing Tools*, O'Reilly Media, 2009.

3. Kenneth C. Louden — *Compiler Construction: Principles and Practice*, PWS Publishing, 1997.

4. GNU Flex Manual (2.6.4) — https://westes.github.io/flex/manual/

5. GNU Bison Manual (3.8) — https://www.gnu.org/software/bison/manual/bison.html

6. WinFlexBison (Windows port) — https://github.com/lexxmark/winflexbison

7. MSYS2 MinGW-w64 (GCC for Windows) — https://www.msys2.org/

---

*End of Project Report*
