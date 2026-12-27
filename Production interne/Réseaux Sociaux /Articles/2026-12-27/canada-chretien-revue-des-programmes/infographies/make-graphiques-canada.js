#!/usr/bin/env node
/**
 * Trois graphiques 1080×1920 (charte « atlas ») pour la vidéo Canada.
 *   node make-graphiques-canada.js <dossier-de-sortie>
 * Sources : ministère des Finances du Canada, Tableaux de référence financiers, novembre 2026
 * (tableau 1 : solde budgétaire ; tableau 2 : déficit accumulé en % du PIB ; tableau 52 :
 * dépenses totales des administrations publiques, d'après le FMI, WEO octobre 2026).
 * Série actuelle : elle diffère des chiffres de l'époque cités par la voix (42 Md$, 70 %).
 */
const fs = require('fs'), path = require('path'); const { spawnSync } = require('child_process'); const { chromium } = require('playwright');
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const W = 1080, H = 1920, OCRE = '#b67a12', VERT = '#1f5c44', ROUGE = '#d8452a', INK = '#1b1b18', PAPER = '#f1eadb', GRIS = '#7a7262', LISERE = '#b3a488', BLEU = '#2a4d8f';
const SOLDE = [-27.9, -29.1, -33.9, -32.3, -39.0, -38.5, -36.6, -30.0, -8.7, 3.0, 5.8, 14.3, 19.9, 8.0, 6.6, 9.1, 1.5, 13.2, 13.8, 9.6]; // 1988-89 … 2007-08
const DETTE = [50.2, 51.2, 54.3, 58.4, 62.5, 65.3, 66.2, 66.6, 65.5, 61.7, 58.9, 53.6, 47.0, 44.7, 42.3, 39.5, 37.0, 33.9, 31.2, 29.0];
const CAN = [48.1, 51.4, 52.5, 51.5, 49.0, 47.7, 45.9, 43.5, 43.4, 41.8, 40.6, 41.1, 40.4, 40.3, 39.1, 38.5, 38.7, 38.5]; // 1990 … 2007
const FRA = [51.6, 52.7, 54.0, 56.5, 55.9, 56.0, 56.0, 55.6, 54.0, 53.7, 52.6, 52.8, 53.9, 54.4, 54.0, 54.3, 53.7, 53.6];
const CSS = `*{margin:0;padding:0;box-sizing:border-box}body{width:${W}px;height:${H}px;overflow:hidden;position:relative;color:${INK};font-family:'Lora',serif;
background:repeating-linear-gradient(0deg,rgba(27,27,24,.055) 0 2px,transparent 2px 120px),repeating-linear-gradient(90deg,rgba(27,27,24,.055) 0 2px,transparent 2px 120px),${PAPER}}
svg{position:absolute;left:0;top:0}.k{position:absolute;left:0;width:${W}px;text-align:center;top:215px;font-size:44px;color:${GRIS};font-style:italic;font-weight:500}
.t{position:absolute;left:0;width:${W}px;text-align:center;top:290px;font-size:70px;font-weight:700}
text{font-family:'Inter Display','Inter',sans-serif;font-weight:800}.ax{font-size:30px;fill:${GRIS};font-weight:600}.v{font-size:54px}.s{font-family:'Lora',serif;font-size:40px;font-weight:700}`;
const X0 = 120, X1 = 960, Y0 = 470, Y1 = 1060;
const page = (k, t, inner) => `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body><div class="k">${k}</div><div class="t">${t}</div><svg width="${W}" height="${H}">${inner}</svg></body></html>`;
const xs = (n) => (i) => X0 + (X1 - X0) * i / (n - 1);
const S = {};
{ // 1. Solde : barres par exercice
  const n = SOLDE.length, bw = (X1 - X0) / n, y = (v) => Y0 + (Y1 - Y0) * (22 - v) / 64, z = y(0);
  let g = SOLDE.map((v, i) => `<rect x="${X0 + i * bw + 4}" y="${Math.min(z, y(v))}" width="${bw - 8}" height="${Math.abs(y(v) - z)}" fill="${v < 0 ? ROUGE : VERT}"/>`).join('');
  g += `<line x1="${X0 - 20}" y1="${z}" x2="${X1 + 20}" y2="${z}" stroke="${INK}" stroke-width="4"/>`;
  [[0, '1988'], [5, '1993'], [9, '1997'], [19, '2007']].forEach(([i, l]) => g += `<text class="ax" x="${X0 + i * bw + bw / 2}" y="${Y1 + 50}" text-anchor="middle">${l}</text>`);
  g += `<text class="s" x="${X0 + 9 * bw + 10}" y="${y(22) - 6}" fill="${VERT}">11 excédents</text><text class="s" x="${X0 + 10}" y="${z - 26}" fill="${ROUGE}">déficits</text>`;
  S['c01-solde'] = page('Canada · solde du budget fédéral, par exercice', 'Du rouge au vert', g);
}
{ // 2. Dette fédérale
  const n = DETTE.length, x = xs(n), y = (v) => Y0 + (Y1 - Y0) * (72 - v) / 52;
  const pts = DETTE.map((v, i) => `${x(i)},${y(v)}`).join(' ');
  let g = `<polygon points="${X0},${Y1} ${pts} ${X1},${Y1}" fill="${ROUGE}" opacity=".14"/><polyline points="${pts}" fill="none" stroke="${ROUGE}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>`;
  g += `<line x1="${X0}" y1="${Y1}" x2="${X1}" y2="${Y1}" stroke="${LISERE}" stroke-width="3"/>`;
  [[0, '1988'], [7, '1995'], [19, '2007']].forEach(([i, l]) => g += `<text class="ax" x="${x(i)}" y="${Y1 + 50}" text-anchor="middle">${l}</text>`);
  g += `<circle cx="${x(7)}" cy="${y(DETTE[7])}" r="13" fill="${ROUGE}"/><circle cx="${x(19)}" cy="${y(DETTE[19])}" r="13" fill="${VERT}"/>`;
  g += `<text class="s" x="${x(7)}" y="${y(DETTE[7]) - 30}" text-anchor="middle" fill="${ROUGE}">le sommet</text><text class="v" x="${x(19) - 10}" y="${y(DETTE[19]) - 30}" text-anchor="end" fill="${VERT}">29 %</text>`;
  S['c02-dette'] = page('Canada · dette fédérale, en % du PIB', 'La dette fond', g);
}
{ // 3. Dépense publique Canada / France
  const n = CAN.length, x = xs(n), y = (v) => Y0 + (Y1 - Y0) * (60 - v) / 26, pl = (a) => a.map((v, i) => `${x(i)},${y(v)}`).join(' ');
  let g = `<polygon points="${pl(FRA)} ${[...CAN].map((v, i) => `${x(i)},${y(v)}`).reverse().join(' ')}" fill="${OCRE}" opacity=".13"/>`;
  g += `<polyline points="${pl(FRA)}" fill="none" stroke="${BLEU}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/><polyline points="${pl(CAN)}" fill="none" stroke="${ROUGE}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>`;
  g += `<line x1="${X0}" y1="${Y1}" x2="${X1}" y2="${Y1}" stroke="${LISERE}" stroke-width="3"/>`;
  [[0, '1990'], [5, '1995'], [10, '2000'], [17, '2007']].forEach(([i, l]) => g += `<text class="ax" x="${x(i)}" y="${Y1 + 50}" text-anchor="middle">${l}</text>`);
  g += `<text class="s" x="${x(9)}" y="${y(FRA[9]) - 34}" text-anchor="middle" fill="${BLEU}">France</text><text class="s" x="${x(9)}" y="${y(CAN[9]) + 66}" text-anchor="middle" fill="${ROUGE}">Canada</text>`;
  g += `<text class="v" x="${X1 + 10}" y="${y(FRA[17]) - 26}" text-anchor="end" fill="${BLEU}">54 %</text><text class="v" x="${X1 + 10}" y="${y(CAN[17]) + 70}" text-anchor="end" fill="${ROUGE}">39 %</text>`;
  S['c03-depense'] = page('Dépense publique, en % du PIB', 'Deux trajectoires', g);
}
(async () => { const b = await chromium.launch();
  for (const [name, html] of Object.entries(S)) { const p = await b.newPage({ viewport: { width: W, height: H } }); await p.setContent(html); await p.evaluate(() => document.fonts.ready);
    const png = path.join(OUT, name + '.png'); await p.screenshot({ path: png }); await p.close();
    spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-loop', '1', '-framerate', '30', '-i', png, '-t', '12', '-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p', path.join(OUT, name + '.mp4')]); }
  await b.close(); })();
