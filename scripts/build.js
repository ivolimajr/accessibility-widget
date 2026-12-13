import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = fileURLToPath(new URL('../', import.meta.url));
const { version } = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const license = (await readFile(new URL('../LICENSE', import.meta.url), 'utf8')).trim();

const result = await build({
  absWorkingDir: root,
  entryPoints: ['src/widget.js'],
  outfile: 'dist/accessibility.min.js',
  bundle: true,
  format: 'iife',
  target: 'es2020',
  loader: { '.css': 'text' },
  define: { __WIDGET_VERSION__: JSON.stringify(version) },
  banner: { js: `/*! AccessibilityWidget v${version}\nBase: Accessify (VladiKonovalov)\n\n${license}\n*/` },
  minify: true,
  legalComments: 'inline',
  metafile: true,
});

for (const [file, output] of Object.entries(result.metafile.outputs)) {
  console.log(`${file} — ${output.bytes} bytes`);
}
