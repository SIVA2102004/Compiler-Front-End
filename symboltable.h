/*
 * ============================================================
 *  FILE        : symboltable.h
 *  PROJECT     : Simple Compiler Front-End
 *  DESCRIPTION : Header file for Symbol Table module.
 *                Declares the SymbolEntry structure and all
 *                functions that manage the symbol table.
 *  AUTHOR      : CD Project Team
 * ============================================================
 */

#ifndef SYMBOLTABLE_H
#define SYMBOLTABLE_H

/* Maximum number of symbols that can be stored */
#define MAX_SYMBOLS 200

/* Maximum length for identifier names and type strings */
#define MAX_NAME_LEN  64
#define MAX_TYPE_LEN  16

/* ---------------------------------------------------------- */
/*  Data Structure                                            */
/* ---------------------------------------------------------- */

/**
 * SymbolEntry - one row in the symbol table.
 *
 * @name     : identifier name  (e.g. "total_marks")
 * @type     : data type string (e.g. "int", "float", "char")
 * @lineno   : source line where the identifier was declared
 * @isInit   : 1 if the variable was given an initializer, 0 otherwise
 */
typedef struct {
    char name[MAX_NAME_LEN];
    char type[MAX_TYPE_LEN];
    int  lineno;
    int  isInit;
} SymbolEntry;

/* ---------------------------------------------------------- */
/*  Function Prototypes                                       */
/* ---------------------------------------------------------- */

/**
 * initSymbolTable - Reset / initialize the symbol table.
 *                   Must be called once before any other
 *                   symbol-table function.
 */
void initSymbolTable(void);

/**
 * insertSymbol - Add a new identifier to the symbol table.
 *
 * @name   : identifier name
 * @type   : data type ("int" / "float" / "char")
 * @lineno : declaration line number
 * @isInit : 1 if an initializer is present, else 0
 *
 * Returns  0 on success.
 * Returns -1 if the symbol was already declared (semantic error).
 * Returns -2 if the table is full.
 */
int insertSymbol(const char *name, const char *type, int lineno, int isInit);

/**
 * searchSymbol - Look up an identifier in the symbol table.
 *
 * @name : identifier to search
 *
 * Returns a pointer to the SymbolEntry if found, NULL otherwise.
 */
SymbolEntry *searchSymbol(const char *name);

/**
 * displaySymbolTable - Pretty-print the entire symbol table
 *                      to stdout and also write it to
 *                      "symbol_table.txt".
 */
void displaySymbolTable(void);

/**
 * getSymbolCount - Returns the number of symbols currently stored.
 */
int getSymbolCount(void);

#endif /* SYMBOLTABLE_H */
