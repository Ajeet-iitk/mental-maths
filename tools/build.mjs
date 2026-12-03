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
