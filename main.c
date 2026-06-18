/*
 * ============================================================
 *  FILE        : main.c
 *  PROJECT     : Simple Compiler Front-End
 *  DESCRIPTION : Entry point.
 *
 *  Flow:
 *    1. Print a welcome banner.
 *    2. Initialize the symbol table.
 *    3. Print the token stream header.
 *    4. Invoke yyparse() which drives the lexer.
 *    5. Print the symbol table and a compilation summary.
 *    6. Write summary to output.txt.
 *
 *  Usage:
 *    ./compiler < sample_input.c
 *    ./compiler < sample_input.c > output.txt 2>&1
 * ============================================================
 */

#include <stdio.h>
#include <stdlib.h>
#include "symboltable.h"

/* ---- ANSI colours ---- */
#define RED    "\033[1;31m"
#define GREEN  "\033[1;32m"
#define YELLOW "\033[1;33m"
#define CYAN   "\033[1;36m"
#define BOLD   "\033[1m"
#define RESET  "\033[0m"

/* ---- Declarations from parser / lexer ---- */
extern int  yyparse(void);
extern int  getTokenCount(void);
extern int  yylineno;

/* ---- global error flag set by yyerror ---- */
int parseErrorOccurred = 0;

/* ---------------------------------------------------------- */
/*  printBanner                                               */
/* ---------------------------------------------------------- */
/**
 * Prints a decorative startup banner to the console.
 */
static void printBanner(void)
{
    printf(CYAN);
    printf("╔══════════════════════════════════════════════════════╗\n");
    printf("║      SIMPLE COMPILER FRONT-END  (CD Mini Project)    ║\n");
    printf("║  Modules: Lexer | Parser | Symbol Table | Semantics  ║\n");
    printf("╚══════════════════════════════════════════════════════╝\n");
    printf(RESET "\n");
}

/* ---------------------------------------------------------- */
/*  printSection                                              */
/* ---------------------------------------------------------- */
/**
 * Prints a coloured section heading.
 *
 * @title : the section heading text
 * @color : ANSI colour code string
 */
static void printSection(const char *title, const char *color)
{
    printf("%s\n────────────────────────────────────────────────────────\n"
           "  %s\n"
           "────────────────────────────────────────────────────────\n" RESET,
           color, title);
}

/* ---------------------------------------------------------- */
/*  main                                                      */
/* ---------------------------------------------------------- */
int main(void)
{
    int rc;

    /* ---- Banner ---- */
    printBanner();

    /* ---- Initialize symbol table ---- */
    initSymbolTable();

    /* ---- Token stream header ---- */
    printSection("PHASE 1: LEXICAL ANALYSIS  (Token Stream)", CYAN);

    /* ---- Run parser (drives lexer internally) ---- */
    printSection("PHASE 2 & 3: SYNTAX & SEMANTIC ANALYSIS", CYAN);
    printf(YELLOW "  Parse-tree reductions (bottom-up):\n" RESET);

    rc = yyparse();           /* 0 = success, 1 = error */

    /* ---- Parsing result ---- */
    printf("\n");
    if (rc == 0 && !parseErrorOccurred) {
        printf(GREEN
               "╔══════════════════════════════════════╗\n"
               "║   ✔  Parsing Successful!             ║\n"
               "║   No syntax errors detected.         ║\n"
               "╚══════════════════════════════════════╝\n"
               RESET "\n");
    } else {
        printf(RED
               "╔══════════════════════════════════════╗\n"
               "║   ✘  Parsing FAILED.                 ║\n"
               "║   Please fix the errors above.       ║\n"
               "╚══════════════════════════════════════╝\n"
               RESET "\n");
    }

    /* ---- Symbol table display ---- */
    printSection("PHASE 4: SYMBOL TABLE", CYAN);
    displaySymbolTable();

    /* ---- Summary ---- */
    printSection("COMPILATION SUMMARY", CYAN);
    printf("  Total tokens scanned  : %d\n",  getTokenCount());
    printf("  Total symbols stored  : %d\n",  getSymbolCount());
    printf("  Lines processed       : %d\n",  yylineno);
    printf("  Compilation status    : %s\n",
           (rc == 0 && !parseErrorOccurred)
               ? GREEN "SUCCESS" RESET
               : RED   "FAILED " RESET);
    printf("\n");

    /* ---- Write a plain-text summary to output.txt ---- */
    {
        FILE *fp = fopen("output.txt", "w");
        if (fp) {
            fprintf(fp, "Simple Compiler Front-End — Output Summary\n");
            fprintf(fp, "==========================================\n\n");
            fprintf(fp, "Total tokens scanned  : %d\n", getTokenCount());
            fprintf(fp, "Total symbols stored  : %d\n", getSymbolCount());
            fprintf(fp, "Lines processed       : %d\n", yylineno);
            fprintf(fp, "Compilation status    : %s\n",
                    (rc == 0 && !parseErrorOccurred) ? "SUCCESS" : "FAILED");
            fclose(fp);
            printf(GREEN "  [Info] Summary written to 'output.txt'.\n" RESET);
        }
    }

    return (rc == 0 && !parseErrorOccurred) ? 0 : 1;
}
