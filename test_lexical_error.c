/*
 * test_lexical_error.c
 * --------------------
 * Tests the LEXICAL ERROR for invalid characters.
 * Expected output:
 *   [Lexical Error] Line 1: Invalid character '$'
 *   [Lexical Error] Line 2: Invalid character '@'
 *   [Lexical Error] Line 3: Invalid character '#'
 */

int $amount = 100;
float @rate = 5.5;
char #grade;
