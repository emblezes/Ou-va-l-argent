#!/usr/bin/env node
/**
 * Carte et courbes 1080×1920 (charte « atlas ») pour la vidéo Cuba.
 *   node make-cuba.js <dossier-de-sortie> <maddison.csv>
 * À lancer depuis un dossier où sont installés world-atlas, topojson-client, d3-geo.
 * Source des courbes : Maddison Project 2023 (Our World in Data), PIB par habitant, dollars constants.
 */
const fs = require('fs'), path = require('path'), { createRequire } = require('module');
const req = createRequire(process.cwd() + '/'); const { chromium } = require('playwright');
const [OUT, CSV] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
const W = 1080, H = 1920, VERT = '#1f5c44', ROUGE = '#d8452a', INK = '#1b1b18', PAPER = '#f1eadb', GRIS = '#7a7262', TERRE = '#e3d9c4', LIS = '#b3a488';
const CSS = `*{margin:0;padding:0;box-sizing:border-box}body{width:${W}px;height:${H}px;overflow:hidden;position:relative;color:${INK};font-family:'Lora',serif;
background:repeating-linear-gradient(0deg,rgba(27,27,24,.055) 0 2px,transparent 2px 120px),repeating-linear-gradient(90deg,rgba(27,27,24,.055) 0 2px,transparent 2px 120px),${PAPER}}
svg{position:absolute;left:0;top:0}.k{position:absolute;z-index:1;width:${W}px;text-align:center;top:215px;font-size:42px;color:${GRIS};font-style:italic}
.t{position:absolute;z-index:1;width:${W}px;text-align:center;top:285px;font-size:70px;font-weight:700}
text{font-family:'Inter Display','Inter',sans-serif;font-weight:800}.ax{font-size:32px;fill:${GRIS};font-weight:600}.v{font-size:60px}.s{font-family:'Lora',serif;font-size:46px;font-weight:700}`;
const page = (k, t, g) => `<!doctype html><meta charset="utf-8"><style>${CSS}</style><div class="k">${k}</div><div class="t">${t}</div><svg width="${W}" height="${H}">${g}</svg>`;
const S = {};
{ const topo = req('topojson-client'), geo = req('d3-geo'), w = req('world-atlas/countries-10m.json');
  const all = topo.feature(w, w.objects.countries).features.filter(f => f.id !== '010' && f.id !== '462');
  const box = { type: 'MultiPoint', coordinates: [[-85.6, 17.2], [-67.8, 24.6]] };
  const pr = geo.geoMercator().fitExtent([[40, 500], [1040, 1060]], box); pr.clipExtent([[-20, -20], [W + 20, H + 20]]);
  const p = geo.geoPath(pr); const col = { '192': ROUGE, '214': VERT };
  let g = all.map(f => { const d = p(f); return d ? `<path d="${d}" fill="${col[f.id] || TERRE}" stroke="${LIS}" stroke-width="2"/>` : ''; }).join('');
  g += `<defs><linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset=".8" stop-color="${PAPER}"/><stop offset="1" stop-color="${PAPER}" stop-opacity="0"/></linearGradient></defs><rect width="${W}" height="470" fill="url(#f)"/>`;
  const at = (lo, la) => pr([lo, la]); const [cx, cy] = at(-79.6, 23.9), [dx, dy] = at(-70.4, 20.6), [hx, hy] = at(-82.36, 23.13);
  g += `<text class="s" x="${cx}" y="${cy}" text-anchor="middle" fill="${ROUGE}">Cuba</text><text class="s" x="${dx}" y="${dy}" text-anchor="middle" fill="${VERT}"><tspan x="${dx}" dy="-50">République</tspan><tspan x="${dx}" dy="50">dominicaine</tspan></text>`;
  g += `<circle cx="${hx}" cy="${hy}" r="11" fill="${INK}"/><text class="ax" x="${hx}" y="${hy - 24}" text-anchor="middle" style="fill:${INK}">La Havane</text>`;
  S['m01-caraibes'] = page('Caraïbes, 1958', 'Deux voisins', g); }
{ const rows = fs.readFileSync(CSV, 'utf8').split('\n').map(l => l.split(',')), ser = (c) => rows.filter(r => r[0] === c && +r[2] >= 1950).map(r => [+r[2], +r[3]]);
  const C = ser('Cuba'), D = ser('Dominican Republic'), X0 = 110, X1 = 960, Y0 = 470, Y1 = 1060;
  const x = (a) => X0 + (X1 - X0) * (a - 1950) / 72, y = (v) => Y1 - (Y1 - Y0) * v / 19000, pl = (a) => a.map(([q, v]) => `${x(q)},${y(v)}`).join(' '), get = (a, q) => a.find(r => r[0] === q)[1];
  let g = `<line x1="${X0}" y1="${Y1}" x2="${X1}" y2="${Y1}" stroke="${LIS}" stroke-width="3"/>`;
  g += `<polyline points="${pl(D)}" fill="none" stroke="${VERT}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/><polyline points="${pl(C)}" fill="none" stroke="${ROUGE}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/>`;
  for (const q of [1958, 1992, 2022]) { g += `<line x1="${x(q)}" y1="${Y1}" x2="${x(q)}" y2="${y(Math.max(get(C, q), get(D, q)))}" stroke="${LIS}" stroke-width="3" stroke-dasharray="8 8"/><text class="ax" x="${x(q)}" y="${Y1 + 52}" text-anchor="middle">${q}</text>`; }
  g += `<text class="v" x="${X1}" y="${y(get(D, 2022)) - 28}" text-anchor="end" fill="${VERT}">17 700 $</text><text class="v" x="${X1}" y="${y(get(C, 2022)) + 150}" text-anchor="end" fill="${ROUGE}">7 600 $</text>`;
  g += `<text class="s" x="${x(1968)}" y="${y(5400)}" text-anchor="middle" fill="${ROUGE}">Cuba</text><text class="s" x="${x(1993)}" y="${y(11200)}" text-anchor="middle" fill="${VERT}">Rép. dominicaine</text>`;
  S['g01-croisement'] = page('PIB par habitant, dollars constants', 'Le voisin passe devant', g); }
(async () => { const b = await chromium.launch(); for (const [n, h] of Object.entries(S)) { const p = await b.newPage({ viewport: { width: W, height: H } }); await p.setContent(h); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: path.join(OUT, n + '.png') }); } await b.close(); })();
