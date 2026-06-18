/*
 * test_syntax_error.c
 * -------------------
 * Tests the SYNTAX ERROR for malformed statements.
 * Expected output:
 *   [Syntax Error] Line N: syntax error, ...
 *
 * The parser will attempt to recover at each semicolon.
 */

int a = ;        /* Missing expression after '=' */
float b 3.14;    /* Missing '=' operator         */
char c            /* Missing semicolon            */
