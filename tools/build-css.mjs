// Builds KindSkin's styles ahead of time, so Safari (and every other browser) gets one
// normal CSS file instead of building the styles while the page loads.
//
// Why? app.html and index.html use the Tailwind "Play CDN": a script from the internet
// that writes the CSS inside your browser. It's great for building, but on iPhones it can
// be slow or blocked (content blockers, Low Data Mode, older Safari). When that happens
// the page shows with no colours, fonts or animations. Tailwind says not to use it in production.
//
//   node tools/build-css.mjs        → writes css/app.css and css/index.css
//
// Google Cloud runs this while building the server (see Dockerfile). chatbot/server.js then
// swaps the CDN script for the finished file. Opening the HTML files straight from your
// computer still uses the CDN, so editing works exactly like before.

import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { execSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TMP = path.join(ROOT, '.css-build');
// Tailwind command: the npm package by default; set TAILWIND_CMD to use another copy (e.g. "tailwindcss").
const CLI = process.env.TAILWIND_CMD || 'npx --yes tailwindcss@3.4.16';

// Class names built from variables in the code, which Tailwind can't spot by reading the files.
const SAFELIST = ['bg-amber-50', 'text-amber-900', 'bg-rose-50', 'text-rose-900', 'bg-emerald-50', 'text-emerald-900',
  'sm:grid-cols-1', 'sm:grid-cols-2', 'sm:grid-cols-3'];

mkdirSync(TMP, { recursive: true });
mkdirSync(path.join(ROOT, 'css'), { recursive: true });

for (const page of ['app', 'index']) {
  const html = readFileSync(path.join(ROOT, page + '.html'), 'utf8');
  const cfgText = html.match(/tailwind\.config\s*=\s*(\{[\s\S]*?\});\s*<\/script>/);
  const block = html.match(/<style type="text\/tailwindcss">([\s\S]*?)<\/style>/);
  if (!cfgText || !block) throw new Error(`${page}.html: couldn't find tailwind.config or the tailwindcss style block`);
  const config = Function(`return (${cfgText[1]})`)();
  config.content = [path.join(ROOT, page + '.html'), path.join(ROOT, 'js/**/*.js')].map(p => p.replace(/\\/g, '/'));
  config.safelist = SAFELIST;
  const cfgFile = path.join(TMP, page + '.config.cjs');
  const inFile = path.join(TMP, page + '.in.css');
  writeFileSync(cfgFile, 'module.exports = ' + JSON.stringify(config, null, 2));
  writeFileSync(inFile, '@tailwind base;\n@tailwind components;\n@tailwind utilities;\n' + block[1]);
  const out = path.join(ROOT, 'css', page + '.css');
  execSync(`${CLI} -c "${cfgFile}" -i "${inFile}" -o "${out}" --minify`, { stdio: 'inherit', cwd: ROOT });
  console.log(`Built css/${page}.css`);
}
rmSync(TMP, { recursive: true, force: true });
