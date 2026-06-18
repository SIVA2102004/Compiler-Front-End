/*
 * ============================================================
 *  FILE        : symboltable.c
 *  PROJECT     : Simple Compiler Front-End
 *  DESCRIPTION : Implementation of the Symbol Table module.
 *                Provides insert, search, and display operations
 *                on a fixed-size array-based symbol table.
 *  AUTHOR      : CD Project Team
 * ============================================================
 */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "symboltable.h"

/* ---------------------------------------------------------- */
/*  Module-private globals                                    */
/* ---------------------------------------------------------- */

/* The symbol table itself – a simple linear array */
static SymbolEntry table[MAX_SYMBOLS];

/* Number of entries currently in the table */
static int symbolCount = 0;

/* ---------------------------------------------------------- */
/*  ANSI colour helpers (works on most Windows terminals too) */
/* ---------------------------------------------------------- */
#define RED     "\033[1;31m"
#define GREEN   "\033[1;32m"
#define YELLOW  "\033[1;33m"
#define CYAN    "\033[1;36m"
#define RESET   "\033[0m"

/* ---------------------------------------------------------- */
/*  initSymbolTable                                           */
/* ---------------------------------------------------------- */
/**
 * Resets the symbol table to an empty state.
 * Call this once at program start-up.
 */
void initSymbolTable(void)
{
    memset(table, 0, sizeof(table));
    symbolCount = 0;
}

/* ---------------------------------------------------------- */
/*  insertSymbol                                              */
/* ---------------------------------------------------------- */
/**
 * Inserts a new symbol into the table.
 *
 * Steps:
 *   1. Search for an existing entry with the same name.
 *   2. If found → emit a semantic (duplicate-declaration) error.
 *   3. If the table is full → emit an internal error.
 *   4. Otherwise → copy the fields and increment the count.
 *
 * Returns  0  on success.
 * Returns -1  on duplicate declaration.
 * Returns -2  if table is full.
 */
int insertSymbol(const char *name, const char *type, int lineno, int isInit)
{
    int i;

    /* --- Step 1 : duplicate check --- */
    for (i = 0; i < symbolCount; i++) {
        if (strcmp(table[i].name, name) == 0) {
            /* Semantic Error: duplicate variable declaration */
            printf(RED "\n[Semantic Error] Line %d: "
                   "Variable '%s' is already declared (first declared at line %d).\n"
                   RESET, lineno, name, table[i].lineno);
            return -1;
        }
    }

    /* --- Step 2 : capacity check --- */
    if (symbolCount >= MAX_SYMBOLS) {
        printf(RED "[Internal Error] Symbol table is full. "
               "Cannot insert '%s'.\n" RESET, name);
        return -2;
    }

    /* --- Step 3 : insert --- */
    strncpy(table[symbolCount].name, name,   MAX_NAME_LEN - 1);
    strncpy(table[symbolCount].type, type,   MAX_TYPE_LEN - 1);
    table[symbolCount].name[MAX_NAME_LEN - 1] = '\0';
    table[symbolCount].type[MAX_TYPE_LEN - 1] = '\0';
    table[symbolCount].lineno = lineno;
    table[symbolCount].isInit = isInit;
    symbolCount++;

    return 0;
}

/* ---------------------------------------------------------- */
/*  searchSymbol                                              */
/* ---------------------------------------------------------- */
/**
 * Linear search through the table for an entry matching @name.
 *
 * Returns a pointer to the matching SymbolEntry, or NULL if
 * the identifier has not been declared.
 */
SymbolEntry *searchSymbol(const char *name)
{
    int i;
    for (i = 0; i < symbolCount; i++) {
        if (strcmp(table[i].name, name) == 0) {
            return &table[i];
        }
    }
    return NULL;
}

/* ---------------------------------------------------------- */
/*  displaySymbolTable                                        */
/* ---------------------------------------------------------- */
/**
 * Prints the symbol table in a formatted table to stdout
 * and simultaneously writes it to "symbol_table.txt".
 *
 * Output format:
 *   ------------------------------------------------
 *   Identifier       Type       Line    Initialized
 *   ------------------------------------------------
 *   a                int        1       Yes
 *   b                float      2       Yes
 *   c                char       3       No
 *   ------------------------------------------------
 */
void displaySymbolTable(void)
{
    int i;
    FILE *fp;
    const char *border =
        "+-----------------+-----------+--------+-------------+\n";
    const char *header =
        "| %-15s | %-9s | %-6s | %-11s |\n";

    /* ---- Print to stdout ---- */
    printf(CYAN "\n========================================\n");
    printf("           SYMBOL TABLE\n");
    printf("========================================\n" RESET);

    if (symbolCount == 0) {
        printf(YELLOW "  (Symbol table is empty)\n" RESET);
    } else {
        printf("%s", border);
        printf(header, "Identifier", "Type", "Line", "Initialized");
        printf("%s", border);
        for (i = 0; i < symbolCount; i++) {
            printf("| %-15s | %-9s | %-6d | %-11s |\n",
                   table[i].name,
                   table[i].type,
                   table[i].lineno,
                   table[i].isInit ? "Yes" : "No");
        }
        printf("%s", border);
    }
    printf(CYAN "  Total symbols: %d\n" RESET, symbolCount);

    /* ---- Write to file ---- */
    fp = fopen("symbol_table.txt", "w");
    if (fp == NULL) {
        printf(RED "[Warning] Could not create 'symbol_table.txt'.\n" RESET);
        return;
    }

    fprintf(fp, "========================================\n");
    fprintf(fp, "           SYMBOL TABLE\n");
    fprintf(fp, "========================================\n");
    fprintf(fp, "%s", border);
    fprintf(fp, header, "Identifier", "Type", "Line", "Initialized");
    fprintf(fp, "%s", border);
    for (i = 0; i < symbolCount; i++) {
        fprintf(fp, "| %-15s | %-9s | %-6d | %-11s |\n",
                table[i].name,
                table[i].type,
                table[i].lineno,
                table[i].isInit ? "Yes" : "No");
    }
    fprintf(fp, "%s", border);
    fprintf(fp, "  Total symbols: %d\n", symbolCount);
    fclose(fp);

    printf(GREEN "  [Info] Symbol table also saved to 'symbol_table.txt'.\n" RESET);
}

/* ---------------------------------------------------------- */
/*  getSymbolCount                                            */
/* ---------------------------------------------------------- */
/**
 * Returns the number of entries currently in the symbol table.
 */
int getSymbolCount(void)
{
    return symbolCount;
}
