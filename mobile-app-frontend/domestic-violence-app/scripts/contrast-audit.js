#!/usr/bin/env node
/**
 * Contrast audit of all Nura colour schemes.
 *
 *   npm run audit:contrast            prints a summary
 *   npm run audit:contrast -- --write also writes docs/contrast-audit.md
 *
 * It loads the real nura/theme/schemes.ts and contrast.ts (compiled on the fly with
 * TypeScript), so the report always matches the colours in the app.
 */
/* global __dirname */
const fs = require('fs');
const path = require('path');
const ts = require('typescript');

const root = path.join(__dirname, '..');

/** Load a .ts file from the project as a CommonJS module. */
function loadTs(file, cache = {}) {
  const abs = path.join(root, file);
  if (cache[abs]) return cache[abs].exports;
  const source = fs.readFileSync(abs, 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  const mod = { exports: {} };
  cache[abs] = mod;
  const localRequire = (spec) =>
    spec.startsWith('.') ? loadTs(path.join(path.dirname(file), spec) + '.ts', cache) : require(spec);
  new Function('require', 'module', 'exports', outputText)(localRequire, mod, mod.exports);
  return mod.exports;
}

const { SCHEMES, SCHEME_IDS } = loadTs('nura/theme/schemes.ts');
const { auditScheme, contrastRatio, formatRatio, CONTRAST_PAIRS, MIN_RATIO, AAA_TEXT_RATIO } = loadTs('nura/theme/contrast.ts');

const results = SCHEME_IDS.map((id) => auditScheme(SCHEMES[id]));
const total = CONTRAST_PAIRS.length;

// ---- console summary -------------------------------------------------------
console.log(`\nContrast audit: ${total} colour pairs per scheme (WCAG 2.2 AA)\n`);
for (const r of results) {
  const status = r.failed.length === 0 ? 'PASS' : `${r.failed.length} FAIL`;
  const warn = r.warnings.length ? `, ${r.warnings.length} warning` : '';
  console.log(`${r.scheme.label.padEnd(18)} ${String(r.passed).padStart(2)}/${total}  ${status}${warn}`);
  for (const f of [...r.failed, ...r.warnings]) {
    const mark = f.kind === 'advice' ? '!' : 'x';
    const fix = f.suggestion ? `  -> try ${f.suggestion}` : '';
    console.log(`    ${mark} ${f.label}: ${formatRatio(f.ratio)} (needs ${f.needed} : 1)  ${f.fgHex} on ${f.bgHex}${fix}`);
  }
}

if (!process.argv.includes('--write')) {
  console.log('\nAdd --write to save the full report to docs/contrast-audit.md\n');
  process.exit(0);
}

// ---- markdown report ---------------------------------------------------------
const date = new Date().toISOString().slice(0, 10);
const lines = [];
lines.push('# Contrast audit of the Nura colour schemes', '');
lines.push(`Generated on ${date} by \`npm run audit:contrast -- --write\` from \`nura/theme/schemes.ts\`.`, '');
lines.push('## How it is checked', '');
lines.push(`- **Text** needs at least **${MIN_RATIO.text} : 1** against its background (WCAG 1.4.3, level AA).`);
lines.push(`- **Controls and borders** need at least **${MIN_RATIO.ui} : 1** (WCAG 1.4.11, level AA).`);
lines.push(`- **Filled button shapes**: ${MIN_RATIO.advice} : 1 against the screen is advised. WCAG does not require it when the button's label already shows it is a button, so a miss is a warning (⚠), not a fail.`);
lines.push(`- **AAA** (marked with a star) means text also reaches ${AAA_TEXT_RATIO} : 1, the strict level.`);
lines.push(`- Each scheme is checked on the ${total} colour pairs the components actually use.`, '');
lines.push('## Summary', '');
lines.push('| Scheme | Passed | Fails | Warnings | Weakest pair |');
lines.push('|---|---|---|---|---|');
for (const r of results) {
  const w = r.weakest;
  lines.push(`| ${r.scheme.label} | ${r.passed}/${total} | ${r.failed.length} | ${r.warnings.length} | ${w.label} (${formatRatio(w.ratio)}) |`);
}
lines.push('');
lines.push('## All pairs', '');
lines.push(`| Pair | Needs | ${results.map((r) => r.scheme.label).join(' | ')} |`);
lines.push(`|---|---|${results.map(() => '---').join('|')}|`);
CONTRAST_PAIRS.forEach((p, i) => {
  const cells = results.map((r) => {
    const x = r.pairs[i];
    const mark = x.pass ? '' : x.kind === 'advice' ? '⚠ ' : '❌ ';
    return `${mark}${x.ratio.toFixed(2)}${x.aaa ? ' ★' : ''}`;
  });
  lines.push(`| ${p.label} | ${MIN_RATIO[p.kind]} | ${cells.join(' | ')} |`);
});
lines.push('');
lines.push('## Problems and suggested fixes', '');
lines.push('The suggested colour is the closest darker (or lighter) version of the same colour that passes.', '');
for (const r of results) {
  const problems = [...r.failed, ...r.warnings];
  if (problems.length === 0) continue;
  lines.push(`**${r.scheme.label}**`, '');
  for (const f of problems) {
    const mark = f.kind === 'advice' ? '⚠' : '❌';
    const fix = f.suggestion ? ` Suggested: \`${f.suggestion}\` (${formatRatio(contrastRatio(f.suggestion, f.bgHex))}).` : '';
    lines.push(`- ${mark} ${f.label} (\`${f.fg}\` on \`${f.bg}\`): \`${f.fgHex}\` on \`${f.bgHex}\` = ${formatRatio(f.ratio)}, needs ${f.needed} : 1.${fix}`);
  }
  lines.push('');
}

const out = path.join(root, 'docs', 'contrast-audit.md');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, lines.join('\n'));
console.log(`\nReport written to ${path.relative(root, out)}\n`);
