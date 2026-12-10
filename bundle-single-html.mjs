import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(root, 'frontend', 'dist');
const distHtmlPath = path.join(distDir, 'index.html');
const outputHtmlPath = path.join(root, 'index.html');

if (!fs.existsSync(distHtmlPath)) {
  console.error('Missing frontend/dist/index.html. Run `npm --prefix frontend run build` first.');
  process.exit(1);
}

let html = fs.readFileSync(distHtmlPath, 'utf8');

// Inline CSS <link rel="stylesheet" ... href="./assets/...">
html = html.replace(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"[^>]*>/g, (match, href) => {
  const cleanHref = href.replace(/^\.\//, '').replace(/^\//, '');
  const cssPath = path.join(distDir, cleanHref);
  if (!fs.existsSync(cssPath)) return match;
  const css = fs.readFileSync(cssPath, 'utf8');
  return `<style>\n${css}\n</style>`;
});

// Inline JS <script type="module" ... src="./assets/..."></script>
html = html.replace(/<script[^>]+src="([^"]+)"[^>]*><\/script>/g, (match, src) => {
  const cleanSrc = src.replace(/^\.\//, '').replace(/^\//, '');
  const jsPath = path.join(distDir, cleanSrc);
  if (!fs.existsSync(jsPath)) return match;
  const js = fs.readFileSync(jsPath, 'utf8');
  // Escape </script> inside inline JS safely
  const safeJs = js.replace(/<\/script>/gi, '<\\/script>');
  return `<script type="module">\n${safeJs}\n</script>`;
});

fs.writeFileSync(outputHtmlPath, html, 'utf8');
const stats = fs.statSync(outputHtmlPath);
console.log(`Generated self-contained single-file ${outputHtmlPath} (${(stats.size / 1024).toFixed(1)} KB)`);
