/*
 * ============================================================
 *  FILE        : sample_input.c
 *  PROJECT     : Simple Compiler Front-End
 *  DESCRIPTION : Sample source program in the supported
 *                subset of C.  Feed this to the compiler:
 *
 *                  ./compiler < sample_input.c
 *
 *  Covers:
 *    - int / float / char declarations (with & without init)
 *    - Assignment with arithmetic expressions
 *    - Parenthesized expressions
 *    - Multiple operations on same variable
 *    - Comments (single-line and multi-line)
 * ============================================================
 */

/* Multi-line comment:
   This program demonstrates the subset of C
   that our compiler front-end can analyse. */

int a = 10;
float b = 5.5;
char c;

// Arithmetic assignments
a = a + 20;
b = b * 2;

// Parenthesized expressions
a = (a + 5) * 2;
b = (b - 1.5) / 2;

// More variables
int total = 100;
float average = 87.5;

// Complex arithmetic
total = a + 50;
average = (b + 10) * 3;
