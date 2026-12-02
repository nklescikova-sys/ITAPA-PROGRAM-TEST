/**
 * Pracovné listy na tlač (PDF, A4) – jeden na každé písmeno + list s tipmi na hru + súhrnné PDF.
 * Tvary písmen sa berú z rovnakých definícií ťahov ako v aplikácii (src/content/strokes.ts),
 * texty z letters.ts a tips.ts, QR kódy z VITE_BASE_URL.
 *
 * Spusti: npm run pdf      → vytvorí súbory v public/pdf/
 * Potrebuje Playwright s prehliadačom Chromium (ak chýba: npx playwright install chromium).
 */
import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import QRCode from 'qrcode';
import { loadEnv } from 'vite';
import { APP_NAME, LETTERS } from '../src/content/letters';
import { GEOMETRY, GLYPHS } from '../src/content/strokes';
import { GENERAL_TIPS } from '../src/content/tips';
import type { Glyph, LetterContent, Pt } from '../src/content/types';

const OUT = 'public/pdf';
const env = loadEnv('production', process.cwd(), '');
const base = (env.VITE_BASE_URL || 'https://example.com/').replace(/\/?$/, '/');
const appUrl = `${base}app/`;

// ---------- písmo (lokálne, s diakritikou) ----------
const font = (file: string) =>
  `data:font/woff2;base64,${readFileSync(`node_modules/@fontsource/${file}`).toString('base64')}`;
const FONTS = `
@font-face { font-family: 'Baloo 2'; font-weight: 800; src: url(${font('baloo-2/files/baloo-2-latin-800-normal.woff2')}) format('woff2'); unicode-range: U+0000-00FF; }
@font-face { font-family: 'Baloo 2'; font-weight: 800; src: url(${font('baloo-2/files/baloo-2-latin-ext-800-normal.woff2')}) format('woff2'); unicode-range: U+0100-024F; }
@font-face { font-family: 'Nunito'; font-weight: 400; src: url(${font('nunito/files/nunito-latin-400-normal.woff2')}) format('woff2'); unicode-range: U+0000-00FF; }
@font-face { font-family: 'Nunito'; font-weight: 400; src: url(${font('nunito/files/nunito-latin-ext-400-normal.woff2')}) format('woff2'); unicode-range: U+0100-024F; }
@font-face { font-family: 'Nunito'; font-weight: 700; src: url(${font('nunito/files/nunito-latin-700-normal.woff2')}) format('woff2'); unicode-range: U+0000-00FF; }
@font-face { font-family: 'Nunito'; font-weight: 700; src: url(${font('nunito/files/nunito-latin-ext-700-normal.woff2')}) format('woff2'); unicode-range: U+0100-024F; }`;

// ---------- kreslenie písmen ----------
const path = (pts: Pt[]) => 'M' + pts.map((p) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join('L');
const len = (pts: Pt[]) => pts.reduce((s, p, i) => (i ? s + Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y) : 0), 0);
function pointAt(pts: Pt[], d: number): Pt {
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const seg = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    if (acc + seg >= d) {
      const t = (d - acc) / seg;
      return { x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * t, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * t };
    }
    acc += seg;
  }
  return pts[pts.length - 1];
}

/** Písmeno ako SVG skupina posunutá o dx. mode: hints = čísla a šípky, dots = len začiatočné bodky. */
function glyphSvg(g: Glyph, dx: number, mode: 'hints' | 'dots' | 'none', color: string): string {
  let out = `<g transform="translate(${dx} 0)">`;
  for (const s of g.strokes) {
    out +=
      s.length === 1
        ? `<circle cx="${s[0].x}" cy="${s[0].y}" r="2" fill="none" stroke="#222" stroke-width="1.2" stroke-dasharray="1.6 1.4"/>`
        : `<path d="${path(s)}" fill="none" stroke="#222" stroke-width="1.5" stroke-dasharray="3.2 2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  if (mode !== 'none') {
    g.strokes.forEach((s, i) => {
      const st = s[0];
      out += `<circle cx="${st.x}" cy="${st.y}" r="${mode === 'hints' ? 2.6 : 1.9}" fill="${mode === 'hints' ? color : '#222'}"/>`;
      if (mode !== 'hints') return;
      if (s.length === 1) {
        out += `<text x="${st.x + 5}" y="${st.y - 2}" class="num" fill="${color}">${i + 1}</text>`;
        return;
      }
      const ahead = pointAt(s, 4);
      const l = Math.hypot(ahead.x - st.x, ahead.y - st.y) || 1;
      const ux = (ahead.x - st.x) / l;
      const uy = (ahead.y - st.y) / l;
      out += `<text x="${st.x - ux * 8}" y="${st.y - uy * 8}" class="num" fill="${color}" text-anchor="middle" dominant-baseline="central">${i + 1}</text>`;
      const L = len(s);
      const a0 = pointAt(s, Math.min(L * 0.35, 8));
      const a1 = pointAt(s, Math.min(L * 0.75, 17));
      const al = Math.hypot(a1.x - a0.x, a1.y - a0.y) || 1;
      const hx = (a1.x - a0.x) / al;
      const hy = (a1.y - a0.y) / al;
      const nx = -hy * 5.5;
      const ny = hx * 5.5;
      const p0 = { x: a0.x + nx, y: a0.y + ny };
      const p1 = { x: a1.x + nx, y: a1.y + ny };
      out += `<path d="M${p0.x} ${p0.y}L${p1.x} ${p1.y}M${p1.x - hx * 3 - hy * 2} ${p1.y - hy * 3 + hx * 2}L${p1.x} ${p1.y}L${p1.x - hx * 3 + hy * 2} ${p1.y - hy * 3 - hx * 2}" fill="none" stroke="${color}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>`;
    });
  }
  return out + '</g>';
}

/**
 * Riadok štvorlinajky. Šírka v jednotkách písmena sa odvodí z pomeru strán riadku na papieri,
 * aby linky vždy siahali cez celú šírku. Prvé písmeno môže mať pomôcky (čísla, šípky),
 * ďalšie sa opakujú, kým sa riadok nezaplní (fill), alebo zostane zvyšok riadku prázdny na samostatné písanie.
 */
function row(
  opts: { first?: { g: Glyph; mode: 'hints' | 'dots' | 'none' }; repeat?: Glyph[]; mmWidth: number; mmHeight: number },
  lineColor: string,
  color: string,
): string {
  const H = 108;
  const width = (H * opts.mmWidth) / opts.mmHeight;
  const gap = 24; // medzera medzi písmenami
  let x = 10;
  let glyphs = '';
  if (opts.first) {
    glyphs += glyphSvg(opts.first.g, x, opts.first.mode, color);
    x += opts.first.g.width + gap;
  }
  if (opts.repeat?.length) {
    let i = 0;
    while (x + opts.repeat[i % opts.repeat.length].width <= width - 4) {
      const g = opts.repeat[i % opts.repeat.length];
      glyphs += glyphSvg(g, x, 'dots', color);
      x += g.width + gap;
      i++;
    }
  }
  const lines = [GEOMETRY.top, GEOMETRY.middle, GEOMETRY.base, GEOMETRY.bottom]
    .map((y, i) => `<line x1="0" x2="${width}" y1="${y}" y2="${y}" stroke="${lineColor}" stroke-width="${i === 2 ? 1 : 0.6}" ${i === 1 ? 'stroke-dasharray="2 2"' : ''}/>`)
    .join('');
  return `<svg class="row" style="height:${opts.mmHeight}mm" viewBox="0 2 ${width.toFixed(1)} ${H}" preserveAspectRatio="xMinYMid meet">${lines}${glyphs}</svg>`;
}

/** Ukážka jedného písmena s pomôckami, linky o kúsok širšie ako písmeno. */
function demo(g: Glyph, lineColor: string, color: string): string {
  const width = g.width + 40;
  const lines = [GEOMETRY.top, GEOMETRY.middle, GEOMETRY.base, GEOMETRY.bottom]
    .map((y, i) => `<line x1="0" x2="${width}" y1="${y}" y2="${y}" stroke="${lineColor}" stroke-width="${i === 2 ? 1 : 0.6}" ${i === 1 ? 'stroke-dasharray="2 2"' : ''}/>`)
    .join('');
  return `<svg class="demo-svg" viewBox="0 2 ${width} 108">${lines}${glyphSvg(g, 20, 'hints', color)}</svg>`;
}

const animalImg = (image: string) => `data:image/svg+xml;base64,${readFileSync(`public/${image}`).toString('base64')}`;

// ---------- jedna strana (písmeno) ----------
async function letterPage(l: LetterContent): Promise<string> {
  const c = l.colors;
  const U = GLYPHS[l.upper];
  const u = GLYPHS[l.lower];
  const qr = await QRCode.toString(`${appUrl}#/pismeno/${l.id}`, { type: 'svg', margin: 0, color: { dark: '#222222', light: '#ffffff' } });
  const lineColor = c.main;
  const ROW_W = 186; // šírka riadku v mm (A4 bez okrajov)
  const R = 26; // výška riadku v mm (písmená dosť veľké pre malú ruku)
  const extra = l.extra
    ? `<section class="extra">
        <div class="extra-head"><img src="${animalImg(l.extra.animal.image)}" alt=""/><span><b>${l.extra.upper} ${l.extra.lower}</b> ako ${l.extra.animal.name}</span></div>
        <div class="extra-rows">
          ${row({ first: { g: GLYPHS[l.extra.upper], mode: 'hints' }, repeat: [GLYPHS[l.extra.upper]], mmWidth: 85, mmHeight: 19 }, lineColor, c.deep)}
          ${row({ first: { g: GLYPHS[l.extra.lower], mode: 'hints' }, repeat: [GLYPHS[l.extra.lower]], mmWidth: 85, mmHeight: 19 }, lineColor, c.deep)}
        </div>
      </section>`
    : `<section class="extra">
        <div class="extra-head"><span><b>${l.upper} ${l.lower}</b> veľké a malé spolu</span></div>
        ${row({ repeat: [U, u], mmWidth: 176, mmHeight: 19 }, lineColor, c.deep)}
      </section>`;
  return `<article class="page" style="--c:${c.main};--s:${c.soft};--d:${c.deep}">
    <header class="head">
      <div class="letters"><span class="big">${l.upper}</span><span class="small">${l.lower}</span></div>
      <div class="animal"><img src="${animalImg(l.animal.image)}" alt=""/><div><p class="ako">${l.upper} ako</p><p class="name">${l.animal.name}</p><p class="en">po anglicky: <i>${l.animal.nameEn}</i></p></div></div>
      <div class="qr">${qr}<p>Naskenuj a písmenko ožije</p></div>
    </header>
    <section class="demo">
      <div class="demo-cell">${demo(U, lineColor, c.deep)}</div>
      <div class="demo-cell">${demo(u, lineColor, c.deep)}</div>
      <p class="demo-note">Začni pri bodke a choď podľa šípky. Čísla ukazujú poradie ťahov.</p>
    </section>
    <section class="rows">
      ${row({ first: { g: U, mode: 'hints' }, repeat: [U], mmWidth: ROW_W, mmHeight: R }, lineColor, c.deep)}
      ${row({ repeat: [U], mmWidth: ROW_W, mmHeight: R }, lineColor, c.deep)}
      ${row({ first: { g: u, mode: 'hints' }, repeat: [u], mmWidth: ROW_W, mmHeight: R }, lineColor, c.deep)}
      ${row({ repeat: [u], mmWidth: ROW_W, mmHeight: R }, lineColor, c.deep)}
      <div class="free">${row({ first: { g: U, mode: 'dots' }, mmWidth: ROW_W, mmHeight: R }, lineColor, c.deep)}<span>Teraz napíš sám alebo sama</span></div>
    </section>
    ${extra}
    <footer class="tip"><b>Tip pre rodičov:</b> ${l.parentTips[0]} <span class="foot">${APP_NAME} · pracovný list ${l.upper}</span></footer>
  </article>`;
}

function tipsPage(): string {
  return `<article class="page tips-page">
    <header class="tips-head"><h1>Hrajte sa aj bez obrazovky</h1><p>Tipy na hru s písmenkami pre rodičov a deti od 4 do 6 rokov.</p></header>
    <ol class="tips">${GENERAL_TIPS.map((t) => `<li><h2>${t.title}</h2><p>${t.text}</p></li>`).join('')}</ol>
    <section class="letter-tips"><h2>Ku každému písmenku</h2>
      ${LETTERS.map((l) => `<div class="lt" style="--c:${l.colors.main};--d:${l.colors.deep}"><b>${l.upper}</b><p>${l.parentTips.slice(0, 2).join(' ')}</p></div>`).join('')}
    </section>
    <footer class="tip"><span class="foot">${APP_NAME} · aplikácia: ${appUrl}</span></footer>
  </article>`;
}

const CSS = `${FONTS}
@page { size: A4; margin: 0; }
* { box-sizing: border-box; }
html, body { margin: 0; }
body { font-family: 'Nunito', sans-serif; color: #2b2b3a; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.page { width: 210mm; height: 297mm; padding: 10mm 12mm 8mm; display: flex; flex-direction: column; gap: 4mm; page-break-after: always; overflow: hidden; }
.head { display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 6mm; background: var(--s); border-radius: 7mm; padding: 4mm 6mm; }
.letters { font-family: 'Baloo 2', sans-serif; font-weight: 800; color: var(--d); line-height: 0.9; }
.letters .big { font-size: 26mm; } .letters .small { font-size: 16mm; margin-left: 2mm; opacity: 0.75; }
.animal { display: flex; align-items: center; gap: 4mm; }
.animal img { width: 23mm; height: 23mm; border-radius: 50%; border: 1.2mm solid #fff; }
.animal p { margin: 0; }
.ako { font-size: 4mm; color: var(--d); font-weight: 700; }
.name { font-family: 'Baloo 2', sans-serif; font-weight: 800; font-size: 9mm; line-height: 1; color: var(--d); }
.en { font-size: 3.4mm; color: #555; margin-top: 1mm !important; }
.qr { width: 27mm; text-align: center; }
.qr svg { width: 22mm; height: 22mm; background: #fff; padding: 1.5mm; border-radius: 2mm; }
.qr p { margin: 1mm 0 0; font-size: 2.6mm; line-height: 1.2; color: #555; }
.demo { display: grid; grid-template-columns: 1fr 1fr; gap: 6mm; align-items: end; }
.demo-cell { height: 38mm; display: flex; justify-content: center; }
.demo-svg { height: 100%; width: auto; }
.demo-note { grid-column: 1 / -1; margin: 0; text-align: center; font-size: 3.2mm; color: #555; }
.rows { display: flex; flex-direction: column; gap: 2.5mm; }
.row { width: 100%; display: block; }
.free { position: relative; }
.free span { position: absolute; right: 2mm; top: 0; font-size: 2.8mm; color: #888; }
.num { font: 800 6px 'Baloo 2', sans-serif; }
.extra { border: 0.6mm dashed var(--c); border-radius: 5mm; padding: 2mm 4mm 1mm; }
.extra-head { display: flex; align-items: center; gap: 3mm; font-size: 3.8mm; color: var(--d); }
.extra-head img { width: 9mm; height: 9mm; border-radius: 50%; }
.extra-head b { font-family: 'Baloo 2', sans-serif; font-size: 5.2mm; }
.extra-rows { display: grid; grid-template-columns: 1fr 1fr; gap: 6mm; }
.tip { margin-top: auto; font-size: 3.4mm; line-height: 1.45; color: #444; border-top: 0.4mm solid #e6e6ee; padding-top: 2.5mm; }
.tip b { color: var(--d, #3e9a2a); }
.foot { display: block; margin-top: 1mm; font-size: 2.8mm; color: #888; }
.tips-page { gap: 6mm; }
.tips-head { background: #eaf7e1; border-radius: 7mm; padding: 7mm 8mm; }
.tips-head h1 { font-family: 'Baloo 2', sans-serif; font-weight: 800; font-size: 11mm; line-height: 1; margin: 0 0 2mm; color: #2f8a1e; }
.tips-head p { margin: 0; font-size: 4mm; }
.tips { list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; }
.tips li { background: #fff7e0; border-radius: 5mm; padding: 4mm 5mm; }
.tips h2 { font-family: 'Baloo 2', sans-serif; font-weight: 800; font-size: 5mm; margin: 0 0 1mm; color: #6b4300; }
.tips p { margin: 0; font-size: 3.6mm; line-height: 1.45; }
.letter-tips h2 { font-family: 'Baloo 2', sans-serif; font-weight: 800; font-size: 6mm; margin: 0 0 2mm; color: #2f8a1e; }
.lt { display: flex; gap: 4mm; align-items: flex-start; margin-bottom: 2.5mm; }
.lt b { font-family: 'Baloo 2', sans-serif; font-weight: 800; font-size: 8mm; line-height: 1; color: var(--d); min-width: 8mm; }
.lt p { margin: 0; font-size: 3.4mm; line-height: 1.45; }
`;

const html = (pages: string[]) => `<!doctype html><html lang="sk"><head><meta charset="utf-8"><style>${CSS}</style></head><body>${pages.join('')}</body></html>`;

// ---------- výroba PDF ----------
const require = createRequire(import.meta.url);
let chromium: { launch: () => Promise<any> };
try {
  ({ chromium } = require('playwright'));
} catch {
  console.error('Chýba Playwright. Nainštalujte: npm i -D playwright && npx playwright install chromium');
  process.exit(1);
}
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();
async function save(file: string, pages: string[]) {
  await page.setContent(html(pages), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: `${OUT}/${file}`, format: 'A4', printBackground: true, preferCSSPageSize: true });
  console.log('✔', `${OUT}/${file}`);
}
const letterPages: string[] = [];
for (const l of LETTERS) {
  const p = await letterPage(l);
  letterPages.push(p);
  await save(`abeceda-pismeno-${l.id}.pdf`, [p]);
}
await save('abeceda-tipy-pre-rodicov.pdf', [tipsPage()]);
const first = LETTERS[0].upper;
const last = LETTERS[LETTERS.length - 1].upper;
await save(`abeceda-pracovne-listy-${first}-${last}.pdf`, [...letterPages, tipsPage()]);
// náhľad prvej strany ako obrázok (na landing page a v časti pre rodičov)
await page.setViewportSize({ width: 794, height: 1123 });
await page.setContent(html([letterPages[0]]), { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: 'public/landing/pracovny-list-a.png' });
await browser.close();
