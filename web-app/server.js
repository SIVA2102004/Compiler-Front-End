/*
 * ============================================================
 *  FILE        : server.js
 *  PROJECT     : Simple Compiler Front-End — Web Interface
 *  DESCRIPTION : Express backend that receives source code from
 *                the browser, writes it to a temp file, runs the
 *                compiler.exe, parses the output into structured
 *                JSON, and sends it back to the client.
 * ============================================================
 */

const express  = require('express');
const cors     = require('cors');
const path     = require('path');
const fs       = require('fs');
const os       = require('os');
const { execSync } = require('child_process');

const app  = express();
const PORT = process.env.PORT || 3000;

/* ---- Absolute path to the compiler executable ---- */
const isWin = os.platform() === 'win32';
const COMPILER_DIR = path.join(__dirname, '..');
const COMPILER_EXE = path.join(COMPILER_DIR, isWin ? 'compiler.exe' : 'compiler');

/* ---- Middleware ---- */
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

/* ============================================================
   Helper: strip ANSI escape codes from compiler output
   ============================================================ */
function stripAnsi(str) {
    return str.replace(/\x1B\[[0-9;]*m/g, '');
}

/* ============================================================
   Helper: parse raw compiler output into structured sections
   ============================================================ */
function parseOutput(raw) {
    const clean = stripAnsi(raw);
    const lines  = clean.split('\n').map(l => l.trimEnd());

    const result = {
        tokens      : [],   // { index, type, value }
        reductions  : [],   // { index, rule }
        symbolTable : [],   // { name, type, line, initialized }
        errors      : [],   // { kind, line, message }
        parseStatus : 'UNKNOWN',
        summary     : { tokens: 0, symbols: 0, linesProcessed: 0, status: 'UNKNOWN' }
    };

    /* ---- Scan every line ---- */
    lines.forEach(line => {

        /* Tokens  →  [TOKEN #  1]  KEYWORD        : int */
        const tokMatch = line.match(/\[TOKEN\s*#\s*(\d+)\]\s+([\w_]+)\s*:\s*(.+)/);
        if (tokMatch) {
            result.tokens.push({
                index : parseInt(tokMatch[1]),
                type  : tokMatch[2].trim(),
                value : tokMatch[3].trim()
            });
            return;
        }

        /* Reductions  →  [Reduction #5] decl_stmt -> ... */
        const redMatch = line.match(/\[Reduction\s*#(\d+)\]\s+(.+)/);
        if (redMatch) {
            result.reductions.push({
                index : parseInt(redMatch[1]),
                rule  : redMatch[2].trim()
            });
            return;
        }

        /* Symbol table row  →  | a               | int       | 1      | Yes         | */
        const symMatch = line.match(/\|\s+([\w_]+)\s+\|\s+(\w+)\s+\|\s+(\d+)\s+\|\s+(\w+)\s+\|/);
        if (symMatch) {
            result.symbolTable.push({
                name        : symMatch[1].trim(),
                type        : symMatch[2].trim(),
                line        : parseInt(symMatch[3]),
                initialized : symMatch[4].trim() === 'Yes'
            });
            return;
        }

        /* Errors */
        const lexErr = line.match(/\[Lexical Error\]\s+Line\s+(\d+):\s*(.+)/i);
        if (lexErr) {
            result.errors.push({ kind: 'Lexical', line: parseInt(lexErr[1]), message: lexErr[2].trim() });
            return;
        }
        const synErr = line.match(/\[Syntax Error\]\s+Line\s+(\d+):\s*(.+)/i);
        if (synErr) {
            result.errors.push({ kind: 'Syntax', line: parseInt(synErr[1]), message: synErr[2].trim() });
            return;
        }
        const semErr = line.match(/\[Semantic Error\]\s+Line\s+(\d+):\s*(.+)/i);
        if (semErr) {
            result.errors.push({ kind: 'Semantic', line: parseInt(semErr[1]), message: semErr[2].trim() });
            return;
        }

        /* Parse status */
        if (line.includes('Parsing Successful')) result.parseStatus = 'SUCCESS';
        if (line.includes('Parsing FAILED'))    result.parseStatus = 'FAILED';

        /* Summary */
        const tokCount = line.match(/Total tokens scanned\s*:\s*(\d+)/);
        if (tokCount) result.summary.tokens = parseInt(tokCount[1]);

        const symCount = line.match(/Total symbols stored\s*:\s*(\d+)/);
        if (symCount) result.summary.symbols = parseInt(symCount[1]);

        const lineCount = line.match(/Lines processed\s*:\s*(\d+)/);
        if (lineCount) result.summary.linesProcessed = parseInt(lineCount[1]);

        const statusLine = line.match(/Compilation status\s*:\s*(SUCCESS|FAILED)/);
        if (statusLine) result.summary.status = statusLine[1];
    });

    return result;
}

/* ============================================================
   POST /compile  — main compile endpoint
   ============================================================ */
app.post('/compile', (req, res) => {
    const { code } = req.body;

    if (!code || code.trim() === '') {
        return res.status(400).json({ error: 'No source code provided.' });
    }

    /* Write code to a temp file */
    const tmpFile = path.join(os.tmpdir(), `compiler_input_${Date.now()}.c`);
    fs.writeFileSync(tmpFile, code, 'utf8');

    let rawOutput = '';
    let exitCode  = 0;

    try {
        /* Run: Windows: type tmpFile | compiler.exe  --- Linux: cat tmpFile | ./compiler */
        const execCmd = isWin 
            ? `type "${tmpFile}" | "${COMPILER_EXE}"`
            : `cat "${tmpFile}" | "${COMPILER_EXE}"`;
            
        rawOutput = execSync(execCmd, { 
            cwd: COMPILER_DIR, 
            shell: isWin ? 'cmd.exe' : '/bin/bash', 
            timeout: 10000 
        }).toString();
    } catch (err) {
        /* Non-zero exit is normal for parse failures — still capture output */
        rawOutput = (err.stdout || '').toString() + (err.stderr || '').toString();
        exitCode  = err.status || 1;
    } finally {
        /* Remove temp file */
        try { fs.unlinkSync(tmpFile); } catch (_) {}
    }

    /* Try to read symbol_table.txt (written by compiler) */
    let symbolFileContent = '';
    try {
        symbolFileContent = fs.readFileSync(
            path.join(COMPILER_DIR, 'symbol_table.txt'), 'utf8'
        );
    } catch (_) {}

    const parsed = parseOutput(rawOutput);

    return res.json({
        success    : exitCode === 0,
        rawOutput  : stripAnsi(rawOutput),
        parsed,
        symbolFile : symbolFileContent
    });
});

/* ============================================================
   GET /  — serve frontend
   ============================================================ */
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

/* ============================================================
   Start server
   ============================================================ */
app.listen(PORT, () => {
    console.log(`\n╔══════════════════════════════════════════╗`);
    console.log(`║  Simple Compiler — Web Server Running    ║`);
    console.log(`║  Open:  http://localhost:${PORT}            ║`);
    console.log(`╚══════════════════════════════════════════╝\n`);
});
