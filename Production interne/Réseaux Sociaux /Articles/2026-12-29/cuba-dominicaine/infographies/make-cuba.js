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
// --- cartons de chiffres et cartes complémentaires (voir sources.md) ---
const N = (x, y, t, c, sz, a = 'middle') => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${c}" style="font-size:${sz}px;font-weight:900;letter-spacing:-${sz / 40}px">${t}</text>`;
const L = (x, y, t, c = INK, sz = 46, a = 'middle') => `<text class="s" x="${x}" y="${y}" text-anchor="${a}" fill="${c}" style="font-size:${sz}px">${t}</text>`;
const src = (t) => `<text class="ax" x="540" y="1110" text-anchor="middle" style="font-size:26px;font-style:italic">${t}</text>`;
const bars = (rows, max, f) => rows.map(([l, v, c], i) => { const h = 480 * v / max, x = i ? 600 : 220; return `<rect x="${x}" y="${1000 - h}" width="260" height="${h}" fill="${c}"/>` + N(x + 130, 1000 - h - 24, f(v), c, 76) + L(x + 130, 1056, l, INK, 40); }).join('');
const fr = (v) => String(v).replace(/(\d)(?=(\d{3})+$)/g, '$1 ');
S['s02-richesse-1958'] = page('PIB par habitant en 1958', 'Cuba : près de 40 % de plus', bars([['Cuba', 2922, ROUGE], ['Rép. dominicaine', 2104, VERT]], 2922, v => fr(v) + ' $') + src('Maddison Project 2023, dollars constants'));
{ let g = ''; for (let i = 0; i < 805; i++) g += `<circle cx="${140 + (i % 35) * 23.5}" cy="${640 + Math.floor(i / 35) * 18.5}" r="6.6" fill="${ROUGE}"/>`;
  S['s04-fusilles'] = page('Cuba, 1959', 'Un point, un fusillé', N(540, 560, '805', ROUGE, 190) + g + src('Archivo Cuba')); }
{ let g = ''; for (let i = 0; i < 382; i++) g += `<rect x="${133 + (i % 26) * 31.5}" y="${640 + Math.floor(i / 26) * 28}" width="25" height="21" fill="${INK}"/>`;
  S['s06-nationalisations'] = page('13 octobre 1960', 'Saisies en un seul jour', N(540, 560, '382', ROUGE, 190) + L(540, 615, 'entreprises', INK, 44) + g + src('Loi 890, 13 octobre 1960')); }
{ const x = (a) => 110 + 860 * (a - 1958) / 68; let g = `<line x1="110" y1="780" x2="970" y2="780" stroke="${LIS}" stroke-width="6"/><rect x="${x(1962)}" y="735" width="${x(2026) - x(1962)}" height="90" fill="${ROUGE}"/>`;
  g += L(x(1962), 880, '1962', INK, 48) + L(x(2026) - 20, 880, '2026', INK, 48) + N(540, 670, '64 ans', ROUGE, 170) + L(540, 980, 'restreint aux plus vulnérables en 2026', '#7a7262', 38);
  S['s07-carnet'] = page('Cuba, depuis mars 1962', 'Le carnet de rationnement', g + src('Loi 1015 du 12 mars 1962 ; AFP')); }
S['s09-sucre'] = page('Récolte de sucre, 1970', 'Promesse contre réalité', bars([['promis', 10, '#b3a488'], ['récolté', 8.5, ROUGE]], 10, v => String(v).replace('.', ',') + ' Mt') + src('Larousse ; UC3M. Mt : millions de tonnes'));
const flux = (ctr, scale, from, to, ids, lab, big, sm, k, t, sc, up) => { const topo = req('topojson-client'), geo = req('d3-geo'), w = req('world-atlas/countries-50m.json');
  const pr = geo.geoNaturalEarth1().rotate([-ctr[0], 0]).center([0, ctr[1]]).scale(scale).translate([540, 760]).clipExtent([[-20, -20], [W + 20, H + 20]]), p = geo.geoPath(pr);
  let g = topo.feature(w, w.objects.countries).features.filter(f => f.id !== '010' && f.id !== '462').map(f => { const d = p(f); return d ? `<path d="${d}" fill="${ids[f.id] || TERRE}" stroke="${LIS}" stroke-width="1.5"/>` : ''; }).join('');
  g += `<defs><linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset=".8" stop-color="${PAPER}"/><stop offset="1" stop-color="${PAPER}" stop-opacity="0"/></linearGradient><marker id="m" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10z" fill="${INK}"/></marker></defs><rect width="${W}" height="470" fill="url(#f)"/>`;
  const a = pr(from), b = pr(to), m = [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - up];
  g += `<path d="M${a}Q${m} ${b}" fill="none" stroke="${INK}" stroke-width="9" marker-end="url(#m)"/><circle cx="${a[0]}" cy="${a[1]}" r="13" fill="${INK}"/>`;
  g += lab(a, b) + `<rect x="0" y="930" width="${W}" height="${H - 930}" fill="${PAPER}"/>` + (big ? N(540, 1020, big, ROUGE, 96) + L(540, 1072, sm, INK, 38) : L(540, 1020, sm, INK, 50)) + src(sc);
  return page(k, t, g); };
S['m02-moscou'] = flux([-22, 38], 380, [37.6, 55.7], [-80.5, 23.4], { '192': ROUGE, '643': '#b67a12' }, (a, b) => L(a[0] - 10, a[1] + 60, 'Moscou') + L(b[0] - 10, b[1] + 70, 'Cuba', ROUGE), '65 milliards $', 'en trente ans', '1960-1990', 'Sous perfusion soviétique', 'Estimation de C. Mesa-Lago', 150);
S['m03-caracas'] = flux([-73, 16.5], 1500, [-66.9, 10.4], [-77.6, 20.9], { '192': ROUGE, '862': '#b67a12' }, (a, b) => L(a[0] - 10, a[1] + 72, 'Venezuela') + L(b[0] - 130, b[1] - 110, 'Cuba', ROUGE), '', 'Le pétrole de Caracas', 'À partir de 2000', 'Une nouvelle perfusion', 'Accord d’octobre 2000', 20);
S['s11-chute'] = page('Cuba, 1989-1993', 'Un tiers de la richesse perdu', `<rect x="250" y="520" width="580" height="500" fill="none" stroke="${LIS}" stroke-width="5" stroke-dasharray="14 12"/><rect x="250" y="695" width="580" height="325" fill="${INK}"/>` + N(540, 640, '−35 %', ROUGE, 130) + `<text x="540" y="880" text-anchor="middle" fill="${PAPER}" style="font-size:52px;font-family:Lora">ce qu’il reste</text>` + src('PIB, chiffre officiel ; CEPAL, Mesa-Lago'));
S['s12-1993'] = page('Cuba, PIB par habitant', 'Trente-cinq ans pour reculer', bars([['1958', 2922, INK], ['1993', 2657, ROUGE]], 2922, v => fr(v) + ' $') + src('Maddison Project 2023, dollars constants'));
{ const man = (x, y, s, c) => `<g transform="translate(${x},${y}) scale(${s})" fill="${c}"><circle cx="0" cy="-30" r="11"/><rect x="-13" y="-16" width="26" height="42" rx="9"/></g>`;
  let g = ''; for (let i = 0; i < 41; i++) { const r = Math.floor(i / 11), n = r === 3 ? 8 : 11; g += man(540 - (n - 1) * 38 + (i % 11) * 76, 720 + r * 95, 1.25, i < 31 ? INK : ROUGE); }
  S['s14-remorqueur'] = page('13 juillet 1994', 'Le remorqueur « 13 de Marzo »', N(540, 590, '41 morts', INK, 130) + L(540, 648, 'dont 10 enfants', ROUGE, 50) + g + src('CIDH, rapport 47/96'));
  let h = ''; for (let i = 0; i < 7; i++) h += i === 6 ? `<g opacity=".95">${man(165 + i * 125, 860, 4, 'none').replace('fill="none"', `fill="none" stroke="${ROUGE}" stroke-width="2" stroke-dasharray="5 4"`)}</g>` : man(165 + i * 125, 860, 4, INK);
  S['s18-exode'] = page('Cuba, en cinq ans', 'Le pays se vide', N(540, 610, '1 sur 7', ROUGE, 170) + h + src('ONEI, population à méthode constante')); }
S['s17-2022'] = page('PIB par habitant en 2022', 'Le voisin, deux fois plus riche', bars([['Cuba', 7649, ROUGE], ['Rép. dominicaine', 17714, VERT]], 17714, v => fr(v) + ' $') + src('Maddison Project 2023, dollars constants'));
(async () => { const b = await chromium.launch(); for (const [n, h] of Object.entries(S)) { const p = await b.newPage({ viewport: { width: W, height: H } }); await p.setContent(h); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: path.join(OUT, n + '.png') }); } await b.close(); })();
