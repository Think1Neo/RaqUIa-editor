#!/usr/bin/env node
/*
 * Builds js/app.js from the files in src/.
 *
 * The app's code lives in src/, one file per topic (fill, layers, export…). The files are
 * joined in name order (00-, 01-, …) inside one function, so they all share the same scope:
 * a function written in one file can be used from any other. Files that run code right away
 * (not just declare functions) must come before the files that use what they set up.
 *
 *   node tools/build.js           build once
 *   node tools/build.js --watch   rebuild every time a file in src/ changes
 *
 * Nothing else is needed: index.html loads the built js/app.js, so it still opens with a
 * double-click, without a server.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const srcDir = path.join(root, 'src');
const outFile = path.join(root, 'js', 'app.js');

function build() {
  const files = fs.readdirSync(srcDir).filter((f) => f.endsWith('.js')).sort();
  const parts = files.map((f) => {
    const code = fs.readFileSync(path.join(srcDir, f), 'utf8').replace(/\s+$/, '');
    return `// ===== src/${f} =====\n${code}\n`;
  });
  const out = [
    '/* RaqUIa – a small offline design editor built on Fabric.js (MIT).',
    ' * GENERATED FILE – do not edit. Edit the files in src/ and run "npm run build". */',
    '(() => {',
    "'use strict';",
    '',
    parts.join('\n'),
    '})();',
    '',
  ].join('\n');
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, out);
  console.log(`js/app.js built from ${files.length} files in src/`);
}

build();

if (process.argv.includes('--watch')) {
  let timer = null;
  console.log('Watching src/ for changes… (Ctrl+C to stop)');
  fs.watch(srcDir, () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      try { build(); } catch (e) { console.error(e.message); }
    }, 100);
  });
}
