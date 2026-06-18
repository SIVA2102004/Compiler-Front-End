/*
 * ============================================================
 *  FILE        : parser.y
 *  PROJECT     : Simple Compiler Front-End
 *  DESCRIPTION : Bison grammar specification.
 *
 *  Grammar supports:
 *    - Variable declarations (int / float / char) with optional
 *      initializer  →  int a = 10;
 *    - Assignment statements  →  a = expr;
 *    - Arithmetic expressions (+, -, *, /) with proper
 *      operator precedence and parentheses
 *    - Multiple statements in a program
 *
 *  Semantic checks performed here:
 *    - Duplicate variable declarations  (via insertSymbol)
 *    - Use of undeclared variables      (via searchSymbol)
 *
 *  Parse-tree reductions are printed as they occur.
 * ============================================================
 */

%{
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "symboltable.h"

/* ---- forward declarations ---- */
int  yylex(void);
void yyerror(const char *msg);
extern int yylineno;
int  getTokenCount(void);

/* ---- ANSI colours ---- */
#define RED    "\033[1;31m"
#define GREEN  "\033[1;32m"
#define YELLOW "\033[1;33m"
#define CYAN   "\033[1;36m"
#define RESET  "\033[0m"

/* ---- parse-reduction counter ---- */
static int reductionCount = 0;

/* ---- helper: print a grammar reduction ---- */
static void printReduction(const char *rule)
{
    reductionCount++;
    printf(YELLOW "  [Reduction #%d] %s\n" RESET, reductionCount, rule);
}

%}

/* ====================================================== */
/*  Union for semantic values                             */
/* ====================================================== */
%union {
    int   ival;      /* integer literal value           */
    float fval;      /* float   literal value           */
    char *sval;      /* string  (identifier name)       */
}

/* ====================================================== */
/*  Token declarations (must match lexer.l returns)       */
/* ====================================================== */

/* Keywords */
%token INT FLOAT CHAR IF ELSE WHILE RETURN

/* Literals */
%token <ival> INT_NUM
%token <fval> FLOAT_NUM
%token <sval> IDENTIFIER

/* Operators */
%token ASSIGN
%token PLUS MINUS STAR SLASH
%token EQ NEQ LT GT LEQ GEQ

/* Delimiters */
%token SEMICOLON COMMA LPAREN RPAREN LBRACE RBRACE

/* ====================================================== */
/*  Operator precedence & associativity (low → high)      */
/* ====================================================== */
%left  PLUS MINUS
%left  STAR SLASH
%right UMINUS         /* unary minus – highest precedence */

/* ====================================================== */
/*  Non-terminal types                                    */
/* ====================================================== */
%type <sval> expr term factor type_spec

/* ====================================================== */
/*  Start symbol                                          */
/* ====================================================== */
%start program

%%

/* ====================================================== */
/*  Grammar Rules                                         */
/* ====================================================== */

/* ---------- Top-level program ---------- */
program
    : stmt_list
        {
            printReduction("program -> stmt_list");
        }
    ;

stmt_list
    : stmt_list stmt
        {
            printReduction("stmt_list -> stmt_list stmt");
        }
    | stmt
        {
            printReduction("stmt_list -> stmt");
        }
    ;

/* ---------- Statements ---------- */
stmt
    : decl_stmt
    | assign_stmt
    | error SEMICOLON
        {
            /* Attempt recovery at the next semicolon */
            yyerrok;
        }
    ;

/* ---------- Declaration statement ---------- */
/*
 *   int a;
 *   float b = 3.14;
 *   char c;
 */
decl_stmt
    : type_spec IDENTIFIER SEMICOLON
        {
            /* Declaration without initializer */
            printReduction("decl_stmt -> type_spec IDENTIFIER ;");
            insertSymbol($2, $1, yylineno, 0);
            free($2);
        }
    | type_spec IDENTIFIER ASSIGN expr SEMICOLON
        {
            /* Declaration with initializer */
            printReduction("decl_stmt -> type_spec IDENTIFIER = expr ;");
            insertSymbol($2, $1, yylineno, 1);
            free($2);
            if ($4) free($4);
        }
    ;

/* ---------- Assignment statement ---------- */
/*
 *   a = expr;
 */
assign_stmt
    : IDENTIFIER ASSIGN expr SEMICOLON
        {
            printReduction("assign_stmt -> IDENTIFIER = expr ;");
            /* Semantic check: variable must be declared before use */
            if (searchSymbol($1) == NULL) {
                printf(RED "\n[Semantic Error] Line %d: "
                       "Variable '%s' used but not declared.\n" RESET,
                       yylineno, $1);
            }
            free($1);
            if ($3) free($3);
        }
    ;

/* ---------- Arithmetic expressions ---------- */
/*
 *  expr  : expr + term
 *         | expr - term
 *         | term
 *
 *  term  : term * factor
 *         | term / factor
 *         | factor
 *
 *  factor: ( expr )
 *         | - factor   (unary minus)
 *         | NUMBER
 *         | IDENTIFIER
 */

expr
    : expr PLUS term
        {
            printReduction("expr -> expr + term");
            $$ = strdup("expr");
        }
    | expr MINUS term
        {
            printReduction("expr -> expr - term");
            $$ = strdup("expr");
        }
    | term
        {
            printReduction("expr -> term");
            $$ = $1;
        }
    ;

term
    : term STAR factor
        {
            printReduction("term -> term * factor");
            $$ = strdup("term");
        }
    | term SLASH factor
        {
            printReduction("term -> term / factor");
            $$ = strdup("term");
        }
    | factor
        {
            printReduction("term -> factor");
            $$ = $1;
        }
    ;

factor
    : LPAREN expr RPAREN
        {
            printReduction("factor -> ( expr )");
            $$ = $2;
        }
    | MINUS factor   %prec UMINUS
        {
            printReduction("factor -> - factor  [unary minus]");
            $$ = strdup("factor");
        }
    | INT_NUM
        {
            printReduction("factor -> INT_NUM");
            $$ = strdup("int_literal");
        }
    | FLOAT_NUM
        {
            printReduction("factor -> FLOAT_NUM");
            $$ = strdup("float_literal");
        }
    | IDENTIFIER
        {
            printReduction("factor -> IDENTIFIER");
            /* Semantic check: variable must be declared */
            if (searchSymbol($1) == NULL) {
                printf(RED "\n[Semantic Error] Line %d: "
                       "Variable '%s' used but not declared.\n" RESET,
                       yylineno, $1);
            }
            $$ = $1;
        }
    ;

/* ---------- Type specifier ---------- */
type_spec
    : INT   { $$ = strdup("int");   printReduction("type_spec -> int");   }
    | FLOAT { $$ = strdup("float"); printReduction("type_spec -> float"); }
    | CHAR  { $$ = strdup("char");  printReduction("type_spec -> char");  }
    ;

%%
