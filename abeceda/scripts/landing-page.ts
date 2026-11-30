/**
 * Zloží náhľad landing page pre claude.ai (Artifact): CSS vloží do stránky,
 * odkazy do aplikácie nahradí adresou náhľadu aplikácie (prvý argument).
 * Spusti: npx vite build --mode artifact-landing && npx tsx scripts/landing-page.ts <adresa-aplikacie>
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
const appUrl = process.argv[2] ?? 'app/';
const dir = 'dist-artifact-landing';
const html = readFileSync(`${dir}/index.html`, 'utf8');
const css = readdirSync(`${dir}/assets`)
  .filter((f) => f.endsWith('.css'))
  .map((f) => readFileSync(`${dir}/assets/${f}`, 'utf8'))
  .join('\n');
const body = html.slice(html.indexOf('<body>') + 6, html.lastIndexOf('</body>'));
const page = `<title>Abeceda landing page</title>
<meta name="claude:viewport-fit-sides" content="cover">
<style>${css}</style>
${body.replaceAll('href="app/"', `href="${appUrl}" target="_blank" rel="noopener"`)}
`;
writeFileSync(`${dir}/page.html`, page);
console.log('✔', `${dir}/page.html`, Math.round(page.length / 1024), 'kB');
