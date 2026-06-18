/* ============================================================
   app.js  —  Simple Compiler Front-End Web UI
   Handles: sample loading, editor UX, API calls, result rendering
   ============================================================ */

'use strict';

/* ====================================================== */
/*  Sample Programs                                        */
/* ====================================================== */
const SAMPLES = {
  basic: `/* Basic variable declarations */
int a = 10;
float b = 5.5;
char c;`,

  arithmetic: `/* Arithmetic expressions */
int a = 10;
float b = 5.5;
char c;

a = a + 20;
b = b * 2;

// Parenthesised expressions
a = (a + 5) * 2;
b = (b - 1.5) / 2;

int total = 100;
float average = 87.5;

total = a + 50;
average = (b + 10) * 3;`,

  dup_error: `/* Duplicate declaration error test */
int x = 5;
int y = 10;
int x = 20;

float z = 3.14;
float z = 2.71;`,

  undecl_error: `/* Undeclared variable error test */
int a = 10;

a = b + 5;
result = a * 2;`,

  lex_error: `/* Lexical error test - invalid characters */
int $amount = 100;
float @rate = 5.5;
char #grade;`,

  syntax_error: `/* Syntax error test - malformed statements */
int a = ;
float b 3.14;
char c`
};

/* ====================================================== */
/*  DOM References                                         */
/* ====================================================== */
const codeInput         = document.getElementById('codeInput');
const lineNumbers       = document.getElementById('lineNumbers');
const editorInfo        = document.getElementById('editorInfo');
const btnCompile        = document.getElementById('btnCompile');
const btnClear          = document.getElementById('btnClear');
const btnSample         = document.getElementById('btnSample');
const dropdownMenu      = document.getElementById('dropdownMenu');

const statusIdle        = document.getElementById('statusIdle');
const statusLoading     = document.getElementById('statusLoading');
const statusSuccess     = document.getElementById('statusSuccess');
const statusError       = document.getElementById('statusError');
const statChips         = document.getElementById('statChips');
const statChipsErr      = document.getElementById('statChipsErr');

const tabs              = document.querySelectorAll('.tab');

/* Placeholders */
const tokensPlaceholder     = document.getElementById('tokensPlaceholder');
const reductionsPlaceholder = document.getElementById('reductionsPlaceholder');
const symPlaceholder        = document.getElementById('symPlaceholder');
const errorsPlaceholder     = document.getElementById('errorsPlaceholder');
const rawPlaceholder        = document.getElementById('rawPlaceholder');

/* Content containers */
const tokenGrid         = document.getElementById('tokenGrid');
const reductionList     = document.getElementById('reductionList');
const symTableWrapper   = document.getElementById('symTableWrapper');
const symTableBody      = document.getElementById('symTableBody');
const errorList         = document.getElementById('errorList');
const rawOutput         = document.getElementById('rawOutput');
const rawActions        = document.getElementById('rawActions');

/* Action buttons */
const btnDownloadSym    = document.getElementById('btnDownloadSym');
const btnCopyRaw        = document.getElementById('btnCopyRaw');

/* ====================================================== */
/*  Editor: line numbers & info bar                        */
/* ====================================================== */
function updateEditor() {
  const lines = codeInput.value.split('\n');
  const count = lines.length;

  /* Sync line numbers */
  lineNumbers.textContent = Array.from({ length: count }, (_, i) => i + 1).join('\n');

  /* Info bar */
  const chars = codeInput.value.length;
  editorInfo.textContent = `${count} line${count !== 1 ? 's' : ''} · ${chars} char${chars !== 1 ? 's' : ''}`;

  /* Sync scroll */
  lineNumbers.scrollTop = codeInput.scrollTop;
}

codeInput.addEventListener('input',  updateEditor);
codeInput.addEventListener('scroll', () => {
  lineNumbers.scrollTop = codeInput.scrollTop;
});

/* Tab key → insert spaces */
codeInput.addEventListener('keydown', e => {
  if (e.key === 'Tab') {
    e.preventDefault();
    const s = codeInput.selectionStart;
    const v = codeInput.value;
    codeInput.value = v.substring(0, s) + '    ' + v.substring(codeInput.selectionEnd);
    codeInput.selectionStart = codeInput.selectionEnd = s + 4;
    updateEditor();
  }
  if (e.key === 'Enter' && e.ctrlKey) {
    e.preventDefault();
    compile();
  }
});

/* Init */
updateEditor();

/* ====================================================== */
/*  Clear button                                           */
/* ====================================================== */
btnClear.addEventListener('click', () => {
  codeInput.value = '';
  updateEditor();
  resetResults();
});

/* ====================================================== */
/*  Sample dropdown                                        */
/* ====================================================== */
btnSample.addEventListener('click', e => {
  e.stopPropagation();
  dropdownMenu.classList.toggle('open');
});

document.addEventListener('click', () => dropdownMenu.classList.remove('open'));

document.querySelectorAll('.dropdown-item').forEach(item => {
  item.addEventListener('click', () => {
    const key = item.dataset.sample;
    if (SAMPLES[key]) {
      codeInput.value = SAMPLES[key];
      updateEditor();
      resetResults();
    }
    dropdownMenu.classList.remove('open');
  });
});

/* ====================================================== */
/*  Tabs                                                   */
/* ====================================================== */
tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    tabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');

    const target = tab.dataset.tab;
    document.querySelectorAll('.tab-pane').forEach(pane => {
      pane.classList.toggle('hidden', pane.id !== `pane-${target}`);
    });
  });
});

/* ====================================================== */
/*  Status helpers                                         */
/* ====================================================== */
function setStatus(which) {
  [statusIdle, statusLoading, statusSuccess, statusError].forEach(el => el.classList.add('hidden'));
  which.classList.remove('hidden');
}

function makeChip(label) {
  const s = document.createElement('span');
  s.className = 'stat-chip';
  s.textContent = label;
  return s;
}

function resetResults() {
  setStatus(statusIdle);
  tokenGrid.classList.add('hidden');
  tokensPlaceholder.classList.remove('hidden');
  reductionList.classList.add('hidden');
  reductionsPlaceholder.classList.remove('hidden');
  symTableWrapper.classList.add('hidden');
  symPlaceholder.classList.remove('hidden');
  errorList.classList.add('hidden');
  errorsPlaceholder.classList.remove('hidden');
  rawOutput.classList.add('hidden');
  rawPlaceholder.classList.remove('hidden');

  /* Remove error badges from tabs */
  tabs.forEach(t => { const b = t.querySelector('.tab-badge'); if (b) b.remove(); });
}

/* ====================================================== */
/*  Render: Tokens                                         */
/* ====================================================== */
function renderTokens(tokens) {
  if (!tokens || tokens.length === 0) return;

  tokenGrid.innerHTML = '';

  /* Header row */
  const hdr = document.createElement('div');
  hdr.className = 'token-row';
  hdr.innerHTML = `
    <div class="token-idx" style="color:var(--accent-1);font-weight:700;font-size:0.68rem;letter-spacing:.06em;text-transform:uppercase;">#</div>
    <div class="token-type" style="color:var(--accent-1);font-weight:700;font-size:0.68rem;letter-spacing:.06em;text-transform:uppercase;">Type</div>
    <div class="token-val"  style="color:var(--accent-1);font-weight:700;font-size:0.68rem;letter-spacing:.06em;text-transform:uppercase;">Value</div>
  `;
  tokenGrid.appendChild(hdr);

  tokens.forEach((tok, i) => {
    const row = document.createElement('div');
    row.className = 'token-row';
    row.style.animationDelay = `${i * 12}ms`;
    row.innerHTML = `
      <div class="token-idx">${tok.index}</div>
      <div class="token-type tt-${tok.type}">${tok.type}</div>
      <div class="token-val">${escHtml(tok.value)}</div>
    `;
    tokenGrid.appendChild(row);
  });

  tokensPlaceholder.classList.add('hidden');
  tokenGrid.classList.remove('hidden');
}

/* ====================================================== */
/*  Render: Reductions                                     */
/* ====================================================== */
function renderReductions(reductions) {
  if (!reductions || reductions.length === 0) return;

  reductionList.innerHTML = '';

  reductions.forEach((red, i) => {
    const parts = red.rule.split('->');
    const lhs   = parts[0] ? parts[0].trim() : '';
    const rhs   = parts[1] ? parts[1].trim() : '';

    const item = document.createElement('div');
    item.className = 'red-item';
    item.style.animationDelay = `${i * 8}ms`;
    item.innerHTML = `
      <span class="red-idx">${red.index}</span>
      <span class="red-rule">
        <span class="red-lhs">${escHtml(lhs)}</span>
        <span class="red-arrow">→</span>
        <span class="red-rhs">${escHtml(rhs)}</span>
      </span>
    `;
    reductionList.appendChild(item);
  });

  reductionsPlaceholder.classList.add('hidden');
  reductionList.classList.remove('hidden');
}

/* ====================================================== */
/*  Render: Symbol Table                                   */
/* ====================================================== */
function renderSymbolTable(symbols) {
  symTableBody.innerHTML = '';

  if (!symbols || symbols.length === 0) {
    symPlaceholder.innerHTML = `<div class="placeholder-icon">📋</div><div>Symbol table is empty.</div>`;
    symPlaceholder.classList.remove('hidden');
    symTableWrapper.classList.add('hidden');
    return;
  }

  symbols.forEach((sym, i) => {
    const typeClass = `sym-type-${sym.type}`;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${i + 1}</td>
      <td class="sym-name">${escHtml(sym.name)}</td>
      <td class="${typeClass}">${escHtml(sym.type)}</td>
      <td>${sym.line}</td>
      <td class="${sym.initialized ? 'sym-yes' : 'sym-no'}">${sym.initialized ? '✔ Yes' : '✗ No'}</td>
    `;
    symTableBody.appendChild(tr);
  });

  symPlaceholder.classList.add('hidden');
  symTableWrapper.classList.remove('hidden');
}

/* ====================================================== */
/*  Render: Errors                                         */
/* ====================================================== */
const ERR_ICON = { Lexical: '⚠', Syntax: '✘', Semantic: 'ℹ' };

function renderErrors(errors) {
  errorList.innerHTML = '';

  if (!errors || errors.length === 0) {
    const noErr = document.createElement('div');
    noErr.className = 'no-errors';
    noErr.innerHTML = `<div class="no-errors-icon">✅</div><div>No errors detected!</div>`;
    errorList.appendChild(noErr);
    errorsPlaceholder.classList.add('hidden');
    errorList.classList.remove('hidden');

    /* Remove badge */
    const errTab = document.querySelector('[data-tab="errors"]');
    const badge  = errTab.querySelector('.tab-badge');
    if (badge) badge.remove();
    return;
  }

  errors.forEach((err, i) => {
    const card = document.createElement('div');
    card.className = `error-card err-${err.kind.toLowerCase()}`;
    card.style.animationDelay = `${i * 60}ms`;
    card.innerHTML = `
      <span class="err-icon">${ERR_ICON[err.kind] || '⚠'}</span>
      <div class="err-body">
        <div class="err-kind">${escHtml(err.kind)} Error</div>
        <div class="err-line">Line ${err.line}</div>
        <div class="err-msg">${escHtml(err.message)}</div>
      </div>
    `;
    errorList.appendChild(card);
  });

  errorsPlaceholder.classList.add('hidden');
  errorList.classList.remove('hidden');

  /* Add badge count to Errors tab */
  const errTab = document.querySelector('[data-tab="errors"]');
  let badge = errTab.querySelector('.tab-badge');
  if (!badge) { badge = document.createElement('span'); badge.className = 'tab-badge'; errTab.appendChild(badge); }
  badge.textContent = errors.length;
}

/* ====================================================== */
/*  Render: Raw Output                                     */
/* ====================================================== */
function renderRaw(text) {
  rawOutput.textContent = text || '(no output)';
  rawPlaceholder.classList.add('hidden');
  rawOutput.classList.remove('hidden');
}

/* ====================================================== */
/*  Compile                                                */
/* ====================================================== */
async function compile() {
  const code = codeInput.value.trim();
  if (!code) {
    codeInput.focus();
    return;
  }

  /* Loading state */
  resetResults();
  setStatus(statusLoading);
  btnCompile.classList.add('loading');

  try {
    const res  = await fetch('http://localhost:3000/compile', {
      method  : 'POST',
      headers : { 'Content-Type': 'application/json' },
      body    : JSON.stringify({ code })
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Server error' }));
      throw new Error(err.error || `HTTP ${res.status}`);
    }

    const data = await res.json();
    const p    = data.parsed;

    /* Render all sections */
    renderTokens(p.tokens);
    renderReductions(p.reductions);
    renderSymbolTable(p.symbolTable);
    renderErrors(p.errors);
    renderRaw(data.rawOutput);

    /* Status bar */
    const success = p.parseStatus === 'SUCCESS';
    const chips   = success ? statChips : statChipsErr;
    chips.innerHTML = '';
    chips.appendChild(makeChip(`${p.summary.tokens} tokens`));
    chips.appendChild(makeChip(`${p.summary.symbols} symbols`));
    chips.appendChild(makeChip(`${p.summary.linesProcessed} lines`));
    if (p.errors.length > 0) {
      chips.appendChild(makeChip(`${p.errors.length} error${p.errors.length !== 1 ? 's' : ''}`));
    }

    setStatus(success && p.errors.length === 0 ? statusSuccess : statusError);

  } catch (err) {
    console.error(err);
    setStatus(statusError);

    errorList.innerHTML = `
      <div class="error-card err-syntax">
        <span class="err-icon">🔌</span>
        <div class="err-body">
          <div class="err-kind">Connection Error</div>
          <div class="err-msg">${escHtml(err.message)}</div>
          <div class="err-line" style="margin-top:4px">Make sure the server is running: <code>npm start</code> inside the web-app folder.</div>
        </div>
      </div>
    `;
    errorsPlaceholder.classList.add('hidden');
    errorList.classList.remove('hidden');
  } finally {
    btnCompile.classList.remove('loading');
  }
}

/* ====================================================== */
/*  Compile button + Ctrl+Enter                            */
/* ====================================================== */
btnCompile.addEventListener('click', compile);

/* ====================================================== */
/*  Download Symbol Table as CSV                           */
/* ====================================================== */
let _lastSymbols = [];

btnDownloadSym.addEventListener('click', () => {
  if (!_lastSymbols.length) return;
  const header = 'Identifier,Type,Line,Initialized\n';
  const rows   = _lastSymbols.map(s =>
    `${s.name},${s.type},${s.line},${s.initialized ? 'Yes' : 'No'}`
  ).join('\n');
  const blob = new Blob([header + rows], { type: 'text/csv' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = 'symbol_table.csv';
  a.click();
  URL.revokeObjectURL(url);
  showToast('Symbol table downloaded as CSV ✔');
});

/* ====================================================== */
/*  Copy Raw Output                                        */
/* ====================================================== */
btnCopyRaw.addEventListener('click', () => {
  const text = rawOutput.textContent;
  navigator.clipboard.writeText(text).then(() => {
    btnCopyRaw.textContent = '✔ Copied!';
    setTimeout(() => { btnCopyRaw.textContent = '📋 Copy Output'; }, 2000);
  }).catch(() => showToast('Copy failed — try selecting manually.'));
});

/* ====================================================== */
/*  Toast notification                                     */
/* ====================================================== */
function showToast(msg, duration = 2500) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.style.cssText = `
      position:fixed; bottom:2rem; left:50%; transform:translateX(-50%) translateY(20px);
      background:rgba(18,25,48,0.95); color:#e2e8f0;
      padding:.55rem 1.2rem; border-radius:99px; font-size:.78rem; font-weight:600;
      border:1px solid rgba(99,120,220,0.35); box-shadow:0 8px 30px rgba(0,0,0,0.5);
      z-index:9999; opacity:0; transition:opacity .25s, transform .25s;
      pointer-events:none; white-space:nowrap;
    `;
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  requestAnimationFrame(() => {
    toast.style.opacity = '1';
    toast.style.transform = 'translateX(-50%) translateY(0)';
    clearTimeout(toast._t);
    toast._t = setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(-50%) translateY(10px)';
    }, duration);
  });
}

/* ====================================================== */
/*  Patch renderSymbolTable to cache symbols               */
/* ====================================================== */
const _origRenderSym = renderSymbolTable;
// Override after definition — store symbols for CSV export
function renderSymbolTable(symbols) {
  _lastSymbols = symbols || [];
  _origRenderSym(symbols);
}

/* ====================================================== */
/*  Patch renderRaw to show actions bar                    */
/* ====================================================== */
function renderRaw(text) {
  rawOutput.textContent = text || '(no output)';
  rawPlaceholder.classList.add('hidden');
  rawOutput.classList.remove('hidden');
  rawActions.classList.remove('hidden');
}

/* ====================================================== */
/*  Utility: HTML escape                                   */
/* ====================================================== */
function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* ====================================================== */
/*  Load default sample on first open                      */
/* ====================================================== */
codeInput.value = SAMPLES.arithmetic;
updateEditor();
