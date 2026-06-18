/*
 * test_undeclared.c
 * -----------------
 * Tests the SEMANTIC ERROR for using an undeclared variable.
 * Expected output:
 *   [Semantic Error] Line N: Variable 'y' used but not declared.
 */

int a = 10;

/* 'b' and 'result' are never declared — should trigger errors */
a = b + 5;
result = a * 2;
