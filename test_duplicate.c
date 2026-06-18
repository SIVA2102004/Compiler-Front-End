/*
 * test_duplicate.c
 * ----------------
 * Tests the SEMANTIC ERROR for duplicate variable declaration.
 * Expected output:
 *   [Semantic Error] Line N: Variable 'x' is already declared ...
 */

int x = 5;
int y = 10;
int x = 20;      /* <-- Duplicate: 'x' already declared on line above */

float z = 3.14;
float z = 2.71;  /* <-- Duplicate: 'z' already declared */
