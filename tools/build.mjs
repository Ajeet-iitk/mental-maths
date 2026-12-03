/* Builds the minified production files into dist/. Run: npm install && npm run build
   core.min.js   : question engine, audio, app, pages (needed for first use)
   extras.min.js : sakura scenery, pencil, decorations (loaded after first paint)
   style.min.css : all styles */
import { transform } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const read = f => readFileSync(f, 'utf8');
const CORE = ['gen.js', 'audio.js', 'bg.js', 'arts.js', 'app.js', 'dojo.js', 'fx.js'];
const EXTRAS = ['scenery.js', 'ink.js', 'deco.js'];
mkdirSync('dist', { recursive: true });
async function pack(files, out) {
  const parts = [];
  for (const f of files) parts.push((await transform(read(f), { minify: true, target: 'es2020', legalComments: 'none' })).code.trim());
  writeFileSync(out, parts.join(';\n') + '\n'); return parts.join(';\n').length;
}
const a = await pack(CORE, 'dist/core.min.js'), b = await pack(EXTRAS, 'dist/extras.min.js');
const css = (await transform(read('style.css'), { loader: 'css', minify: true })).code; writeFileSync('dist/style.min.css', css);
console.log(`core ${a} B, extras ${b} B, css ${css.length} B`);

/* stamp content hashes into index.html and sw.js so a new build is never mixed with old cached files */
import { createHash } from 'node:crypto';
const h = f => createHash('md5').update(readFileSync(f)).digest('hex').slice(0, 8);
const hs = { 'dist/core.min.js': h('dist/core.min.js'), 'dist/extras.min.js': h('dist/extras.min.js'), 'dist/style.min.css': h('dist/style.min.css') };
let html = read('index.html'), sw = read('sw.js');
for (const [f, v] of Object.entries(hs)) {
  const re = new RegExp(f.replace(/[.]/g, '\\.') + '(\\?v=[0-9a-f]+)?', 'g');
  html = html.replace(re, f + '?v=' + v); sw = sw.replace(re, f + '?v=' + v);
}
sw = sw.replace(/const V = '[^']*';/, `const V = 'mm-${Object.values(hs).join('').slice(0, 10)}';`);
writeFileSync('index.html', html); writeFileSync('sw.js', sw);
console.log('stamped', JSON.stringify(hs));
