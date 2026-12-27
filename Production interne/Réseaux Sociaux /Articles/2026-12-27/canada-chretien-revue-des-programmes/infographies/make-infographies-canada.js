#!/usr/bin/env node
/**
 * Infographies fixes 1080×1920 de la vidéo « Comment le Canada s'en est sorti en trois ans ».
 * Charte « atlas » : papier crème, encre, ocre, vert forêt, vermillon ; Lora + Inter Display.
 *
 *   node make-infographies-canada.js <dossier-de-sortie>
 *   (depuis un dossier où world-atlas, topojson-client, d3-geo et playwright sont installés)
 *
 * Chaque scène donne un PNG et un clip fixe de 12 s (un clip n'est pas zoomé au montage).
 * Zone utile : y 200 à 1120, le dessous est réservé aux sous-titres.
 *
 * Sources : J. Bourgon, « Program Review » (CIGI, 2009) ; discours du budget du Canada,
 * 27 février 1995 ; Tableaux de référence financiers du Canada (2001 et 2025) ; INSEE,
 * comptes des administrations publiques 2025 et dette trimestrielle (T3 2026) ; FMI.
 * Calcul : 4 points de PIB × 2 991 Md€ ≈ 120 Md€.
 */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const topojson = require('topojson-client');
const d3 = require('d3-geo');
const { chromium } = require('playwright');

const OUT = process.argv[2];
if (!OUT) { console.error('usage: make-infographies-canada.js <dossier>'); process.exit(1); }
fs.mkdirSync(OUT, { recursive: true });

const W = 1080, H = 1920;
const OCRE = '#b67a12', VERT = '#1f5c44', ROUGE = '#d8452a', INK = '#1b1b18', PAPER = '#f1eadb', GRIS = '#7a7262', TERRE = '#e3d9c4', LISERE = '#b3a488';

const CSS = `
*{margin:0;padding:0;box-sizing:border-box}
body{width:${W}px;height:${H}px;overflow:hidden;position:relative;color:${INK};font-family:'Lora',serif;
  background:repeating-linear-gradient(0deg,rgba(27,27,24,.055) 0 2px,transparent 2px 120px),
    repeating-linear-gradient(90deg,rgba(27,27,24,.055) 0 2px,transparent 2px 120px),${PAPER}}
svg{position:absolute;left:0;top:0}
.a{position:absolute}.c{left:0;width:${W}px;text-align:center;padding:0 70px}
.n{font-family:'Inter Display','Inter',sans-serif;font-weight:900;letter-spacing:-5px;line-height:1}
.t{font-weight:700;line-height:1.15}.d{color:${GRIS};font-style:italic;font-weight:500}
.o{color:${OCRE}}.v{color:${VERT}}.r{color:${ROUGE}}
`;
const page = (body) => `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>${body}</body></html>`;
const svg = (inner) => `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>
<pattern id="hv" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="18" height="18" fill="${VERT}" opacity=".35"/><rect width="7" height="18" fill="${VERT}"/></pattern>
</defs>${inner}</svg>`;

// ── Briques ──
const kicker = (s, y = 250) => `<div class="a c d" style="top:${y}px;font-size:44px">${s}</div>`;
const big = (num, cls, label, sub = '', k = '') => page(`${k ? kicker(k) : ''}
  <div class="a c n ${cls}" style="top:${k ? 380 : 330}px;white-space:nowrap;font-size:${num.length > 6 ? 200 : 240}px">${num}</div>
  <div class="a c t" style="top:${k ? 700 : 660}px;font-size:66px">${label}</div>
  ${sub ? `<div class="a c d" style="top:${k ? 900 : 860}px;font-size:44px">${sub}</div>` : ''}`);
// Deux barres verticales comparées, base à y = 1010
const bars = (k, a, b, note = '') => {
  const max = Math.max(Math.abs(a.v), Math.abs(b.v)), hh = (v) => Math.round((note ? 440 : 520) * Math.abs(v) / max);
  const bar = (o, x) => `<rect x="${x}" y="${1010 - hh(o.v)}" width="260" height="${hh(o.v)}" fill="${o.fill}" ${o.stroke ? `stroke="${o.stroke}" stroke-width="3"` : ''}/>`;
  const lab = (o, x) => `<div class="a n" style="left:${x - 90}px;width:440px;text-align:center;top:${1010 - hh(o.v) - 120}px;font-size:92px;color:${o.col}">${o.txt}</div>
    <div class="a t" style="left:${x - 90}px;width:440px;text-align:center;top:1030px;font-size:42px">${o.lab}</div>`;
  return page(`${kicker(k)}${svg(`<line x1="110" y1="1010" x2="970" y2="1010" stroke="${LISERE}" stroke-width="3"/>${bar(a, 190)}${bar(b, 630)}`)}${lab(a, 190)}${lab(b, 630)}
    ${note ? `<div class="a n r" style="left:390px;width:300px;text-align:center;top:300px;font-size:76px;white-space:nowrap;color:${note.col || ROUGE}">${note.txt}</div>` : ''}`);
};
const card = (k, l1, l2, sub = '') => page(`${k ? kicker(k, 330) : ''}
  <div class="a c t" style="top:470px;font-size:104px">${l1}</div>
  <div class="a c t o" style="top:610px;font-size:104px;font-style:italic">${l2}</div>
  ${sub ? `<div class="a c d" style="top:800px;font-size:46px">${sub}</div>` : ''}
  <div class="a" style="left:390px;top:960px;width:300px;height:6px;background:${OCRE}"></div>`);
const person = (list) => page(list.map((p, i) => `
  <div class="a" style="left:90px;top:${(list.length === 1 ? 420 : 290) + i * 410}px;width:900px;border-left:14px solid ${p.col};padding:10px 0 14px 44px">
    <div class="t" style="font-size:${list.length === 1 ? 118 : 92}px;line-height:1.02">${p.name}</div>
    <div class="t" style="font-size:50px;color:${p.col};margin-top:20px;font-style:italic">${p.role}</div>
    <div class="d" style="font-size:40px;margin-top:12px">${p.sub}</div></div>`).join(''));

// ── Cartes ──
const topo = JSON.parse(fs.readFileSync(require.resolve('world-atlas/countries-50m.json'), 'utf8'));
const all = topojson.feature(topo, topo.objects.countries).features.filter((c) => !['010', '462'].includes(String(c.id)));
const country = (id) => all.find((c) => String(c.id) === id);
const mainland = (f) => ({ type: 'Feature', properties: {}, geometry: { type: 'Polygon',
  coordinates: (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).sort((a, b) => d3.geoArea({ type: 'Polygon', coordinates: b }) - d3.geoArea({ type: 'Polygon', coordinates: a }))[0] } });
function map(proj, hiId, col, title, sub) {
  const gp = d3.geoPath(proj);
  const land = all.filter((c) => String(c.id) !== hiId).map((c) => gp(c)).filter(Boolean).map((d) => `<path d="${d}" fill="${TERRE}" stroke="${LISERE}" stroke-width="1.5"/>`).join('');
  return page(`${svg(`<clipPath id="z"><rect x="0" y="180" width="${W}" height="740"/></clipPath><g clip-path="url(#z)">${land}<path d="${gp(country(hiId))}" fill="${col}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></g>`)}
    <div class="a c t" style="top:950px;font-size:96px">${title}</div>${sub ? `<div class="a c d" style="top:1075px;font-size:46px">${sub}</div>` : ''}`);
}
const projCA = d3.geoConicConformal().rotate([96, 0]).parallels([49, 77]).fitExtent([[40, 230], [W - 40, 880]], country('124')).clipExtent([[-200, -200], [W + 200, H + 200]]);
const projFR = d3.geoConicConformal().rotate([-3, 0]).parallels([44, 49]).fitExtent([[150, 230], [W - 150, 880]], mainland(country('250'))).clipExtent([[-200, -200], [W + 200, H + 200]]);

// ── Les six questions ──
const QUESTIONS = ["Est-ce que ça sert encore l'intérêt public ?", "Est-ce le rôle de l'État ?", 'Au fédéral, ou aux provinces ?', "Le privé peut-il s'en charger ?", 'Peut-on le faire pour moins cher ?', 'A-t-on les moyens de le payer ?'];
const questions = (cur) => page(`${kicker('La revue des programmes · six questions', 215)}` + QUESTIONS.map((q, i) => {
  const on = cur === 'all' || i === cur, seen = cur === 'all' || i <= cur;
  return `<div class="a" style="left:70px;top:${320 + i * 136}px;width:940px;height:116px;display:flex;align-items:center;gap:30px;padding:0 30px;border-radius:14px;
    background:${on && cur !== 'all' ? VERT : 'transparent'};border:3px solid ${seen ? VERT : LISERE};opacity:${seen ? 1 : 0.35}">
    <div class="n" style="font-size:76px;letter-spacing:0;width:60px;color:${on && cur !== 'all' ? PAPER : VERT}">${i + 1}</div>
    <div class="t" style="font-size:42px;color:${on && cur !== 'all' ? PAPER : INK}">${q}</div></div>`;
}).join(''));

const squares = (n, lit, cols, x0, y0, s, g, col, labels) => Array.from({ length: n }, (_, i) =>
  `<rect x="${x0 + (i % cols) * (s + g)}" y="${y0 + Math.floor(i / cols) * (s + g)}" width="${s}" height="${s}" rx="10" fill="${i < lit ? col : TERRE}" stroke="${i < lit ? INK : LISERE}" stroke-width="2"/>` +
  (labels ? `<text x="${x0 + (i % cols) * (s + g) + s / 2}" y="${y0 + Math.floor(i / cols) * (s + g) + s / 2 + 11}" text-anchor="middle" style="font:800 30px 'Inter Display';fill:${PAPER}">${labels[i]}</text>` : '')).join('');
const figure = (x, y, col, op = 1) => `<g transform="translate(${x},${y})" opacity="${op}"><circle cx="0" cy="-150" r="42" fill="${col}"/><path d="M-62 -92 h124 a22 22 0 0 1 22 22 v150 h-38 v150 h-92 v-150 h-38 v-150 a22 22 0 0 1 22 -22z" fill="${col}"/></g>`;

const S = {
  'g01-canada': map(projCA, '124', ROUGE, 'Canada', 'années 1990'),
  'g02-wsj': page(`${kicker('The Wall Street Journal · janvier 1995', 330)}
    <div class="a c t" style="top:470px;font-size:150px;line-height:1.02">«&nbsp;Bankrupt<br>Canada&nbsp;?&nbsp;»</div>
    <div class="a c d" style="top:860px;font-size:50px">«&nbsp;Le Canada en faillite&nbsp;?&nbsp;»</div>`),
  'g03-deficit-ca': big('42 Md$', 'r', 'de déficit fédéral par an', 'exercice 1993-1994', 'Canada'),
  'g04-dette-ca': page(`${kicker('Canada · dette fédérale')}
    <div class="a c n r" style="top:380px;font-size:260px">70 %</div><div class="a c t" style="top:700px;font-size:66px">du PIB</div>
    <div class="a" style="left:90px;top:880px;width:900px;height:90px;border-radius:45px;background:${TERRE};border:3px solid ${LISERE};overflow:hidden"><div style="width:70%;height:100%;background:${ROUGE}"></div></div>`),
  'g05-interets-ca': page(`${kicker('Canada · sur 3 dollars d\'impôt')}${svg(
    [0, 1, 2].map((i) => `<circle cx="${250 + i * 290}" cy="620" r="120" fill="${i === 0 ? ROUGE : TERRE}" stroke="${i === 0 ? INK : LISERE}" stroke-width="4"/><text x="${250 + i * 290}" y="660" text-anchor="middle" style="font:900 120px 'Inter Display';fill:${i === 0 ? PAPER : LISERE}">$</text>`).join(''))}
    <div class="a c t" style="top:820px;font-size:72px"><span class="r">1 dollar</span> part en intérêts</div>`),
  'g06-chretien': person([{ name: 'Jean Chrétien', role: 'Premier ministre du Canada', sub: 'de 1993 à 2003', col: ROUGE }]),
  'g07-equipe': person([{ name: 'Paul Martin', role: 'Ministre des Finances', sub: 'il tient les comptes', col: VERT }, { name: 'Marcel Massé', role: 'Chargé de la revue des programmes', sub: "il repense les missions de l'État", col: OCRE }]),
  'g08-revue': card('Lancée en mai 1994', 'La revue', 'des programmes', 'Program Review'),
  'g09-pas-de-rabot': page(`${kicker('Ce que le Canada refuse')}${svg(
    [0, 1, 2, 3, 4].map((i) => `<rect x="${130 + i * 172}" y="${520 + [0, 90, 40, 130, 60][i]}" width="130" height="${440 - [0, 90, 40, 130, 60][i]}" fill="${TERRE}" stroke="${LISERE}" stroke-width="3"/><rect x="${130 + i * 172}" y="${520 + [0, 90, 40, 130, 60][i]}" width="130" height="34" fill="${GRIS}"/>`).join('')
    + `<line x1="90" y1="1000" x2="990" y2="470" stroke="${ROUGE}" stroke-width="18" stroke-linecap="round"/>`)}
    <div class="a c t" style="top:350px;font-size:68px;white-space:nowrap">− 5 % pour tout le monde</div>`),
  'g10-q0': questions(-1), 'g10-q1': questions(0), 'g10-q2': questions(1), 'g10-q3': questions(2), 'g10-q4': questions(3), 'g10-q5': questions(4), 'g10-q6': questions(5), 'g10-qall': questions('all'),
  'g11-tous': page(`${kicker('Ministères passés en revue')}${svg(squares(24, 24, 6, 150, 380, 112, 22, VERT, Array(24).fill('✓')))}
    <div class="a c t" style="top:960px;font-size:80px">Aucun n'y échappe</div>`),
  'g12-budget': card('Ottawa', '27 février', '1995', 'le budget fédéral'),
  'g13-sept-pour-un': page(`${kicker('Budget 1995 · sur trois ans')}${svg(squares(7, 7, 7, 96, 400, 112, 18, VERT) + squares(1, 1, 1, 96, 720, 112, 18, ROUGE))}
    <div class="a t v" style="left:96px;top:540px;font-size:64px">7 $ d'économies</div>
    <div class="a t r" style="left:240px;top:738px;font-size:64px">1 $ d'impôt nouveau</div>`),
  'g14-subventions': bars('Subventions aux entreprises', { v: 3.8, txt: '3,8 Md$', lab: '1994-1995', fill: GRIS, col: INK }, { v: 1.5, txt: '1,5 Md$', lab: '1997-1998', fill: VERT, col: VERT }, { txt: '− 60 %' }),
  'g15-cn': page(`${kicker('Chemins de fer nationaux')}${svg(`
    <rect x="150" y="560" width="330" height="190" rx="16" fill="${ROUGE}" stroke="${INK}" stroke-width="5"/><rect x="190" y="600" width="110" height="70" fill="${PAPER}" stroke="${INK}" stroke-width="4"/>
    <rect x="480" y="640" width="150" height="110" fill="${INK}"/><rect x="560" y="570" width="44" height="80" fill="${INK}"/>
    <rect x="680" y="590" width="260" height="160" rx="8" fill="${OCRE}" stroke="${INK}" stroke-width="5"/>
    ${[210, 400, 560, 730, 890].map((x) => `<circle cx="${x}" cy="770" r="38" fill="${INK}"/><circle cx="${x}" cy="770" r="12" fill="${PAPER}"/>`).join('')}
    <line x1="80" y1="812" x2="1000" y2="812" stroke="${INK}" stroke-width="8"/>${Array.from({ length: 16 }, (_, i) => `<rect x="${90 + i * 58}" y="816" width="16" height="26" fill="${LISERE}"/>`).join('')}`)}
    <div class="a c t" style="top:350px;font-size:84px">Canadien National</div>
    <div class="a c t r" style="top:900px;font-size:76px;font-style:italic">privatisé en 1995</div>`),
  'g16-emplois': page(`${kicker('Fonction publique fédérale · en cinq ans')}
    <div class="a c n r" style="top:345px;font-size:200px">− 45 000</div><div class="a c t" style="top:570px;font-size:60px">emplois, près d'un sur cinq</div>
    ${svg([0, 1, 2, 3, 4].map((i) => figure(190 + i * 175, 920, i === 4 ? ROUGE : INK, i === 4 ? 0.35 : 1)).join(''))}`),
  'g17-depenses': bars("Dépenses de l'État, hors intérêts", { v: 123, txt: '123 Md$', lab: '1994-1995', fill: GRIS, col: INK }, { v: 111, txt: '111 Md$', lab: '1996-1997', fill: VERT, col: VERT }, { txt: '− 10 %' }),
  'g18-excedent': page(`${kicker('Solde du budget fédéral')}${svg(`<line x1="110" y1="560" x2="970" y2="560" stroke="${INK}" stroke-width="4"/>
    <rect x="190" y="560" width="260" height="420" fill="${ROUGE}"/><rect x="630" y="525" width="260" height="35" fill="${VERT}"/>`)}
    <div class="a n r" style="left:100px;width:440px;text-align:center;top:1000px;font-size:92px">− 42 Md$</div>
    <div class="a t" style="left:100px;width:440px;text-align:center;top:470px;font-size:42px">1993-1994</div>
    <div class="a n v" style="left:540px;width:440px;text-align:center;top:400px;font-size:92px">+ 3,5 Md$</div>
    <div class="a t" style="left:540px;width:440px;text-align:center;top:585px;font-size:42px">1997-1998</div>
    <div class="a t v" style="left:520px;width:480px;text-align:center;top:700px;font-size:50px;font-style:italic">premier excédent<br>depuis 28 ans</div>`),
  'g19-onze': page(`${kicker('Budgets fédéraux en excédent')}
    <div class="a c n v" style="top:350px;font-size:230px">11</div><div class="a c t" style="top:610px;font-size:66px">années d'affilée</div>
    ${svg(squares(11, 11, 6, 105, 740, 130, 18, VERT, ['97', '98', '99', '00', '01', '02', '03', '04', '05', '06', '07']))}`),
  'g20-dette-baisse': bars('Canada · dette fédérale, en % du PIB', { v: 70, txt: '70 %', lab: '1995-1996', fill: ROUGE, col: ROUGE }, { v: 30, txt: '30 %', lab: '2007-2008', fill: VERT, col: VERT }),
  'g21-reelu': card('Jean Chrétien', 'Réélu', 'deux fois', 'en 1997 et en 2000'),
  'g22-france': map(projFR, '250', '#2a4d8f', 'Et la France ?', ''),
  'g23-deficit-fr': big('152 Md€', 'r', 'de déficit public', '5,1 % du PIB', 'France · 2025'),
  'g24-dette-fr': page(`${kicker('France · dette publique, fin 2026')}
    <div class="a c n r" style="top:380px;font-size:260px">120 %</div><div class="a c t" style="top:700px;font-size:66px">du PIB</div>
    ${svg(`<rect x="90" y="880" width="750" height="90" fill="${TERRE}" stroke="${LISERE}" stroke-width="3"/><rect x="90" y="880" width="900" height="90" fill="${ROUGE}" opacity=".9"/>
      <line x1="840" y1="850" x2="840" y2="1000" stroke="${INK}" stroke-width="5" stroke-dasharray="10 8"/>`)}
    <div class="a d" style="left:690px;top:1010px;width:300px;text-align:center;font-size:36px">100 % du PIB</div>`),
  'g25-interets-fr': big('65 Md€', 'r', "d'intérêts par an", 'toutes administrations', 'France · 2025'),
  'g26-depense-fr': page(`${kicker('France · dépense publique, 2025')}
    <div class="a c n o" style="top:380px;font-size:260px">57 %</div><div class="a c t" style="top:700px;font-size:66px">du PIB</div>
    ${svg(squares(100, 57, 20, 96, 850, 36, 9, OCRE))}`),
  'g27-1974': page(`${kicker('France', 300)}<div class="a c t" style="top:400px;font-size:76px">Dernier budget à l'équilibre</div>
    <div class="a c n o" style="top:600px;font-size:300px">1974</div>`),
  'g28-rien': page(`${kicker('Ce qu\'on entend souvent', 380)}
    <div class="a c t" style="top:520px;font-size:104px;line-height:1.08">«&nbsp;On ne peut<br>rien y faire&nbsp;»</div>
    ${svg(`<line x1="150" y1="655" x2="930" y2="655" stroke="${ROUGE}" stroke-width="16" stroke-linecap="round"/>`)}`),
  'g29-canada-ok': map(projCA, '124', VERT, 'Le Canada l\'a fait', 'en trois ans'),
  'g30-57-53': bars('Dépense publique, en % du PIB', { v: 57, txt: '57 %', lab: 'France, 2025', fill: OCRE, col: OCRE }, { v: 53, txt: '53 %', lab: 'Canada, 1992', fill: GRIS, col: INK }),
  'g31-120': big('120 Md€', 'v', "d'économies par an", 'si la France revenait à 53 % du PIB'),
  'g32-120-152': bars('France · en milliards d\'euros', { v: 120, txt: '120', lab: 'Économies possibles', fill: VERT, col: VERT }, { v: 152, txt: '152', lab: 'Déficit 2025', fill: ROUGE, col: ROUGE }),
};

(async () => {
  const browser = await chromium.launch();
  for (const [name, html] of Object.entries(S)) {
    if (process.env.ONLY && !process.env.ONLY.split(',').some((k) => name.startsWith(k))) continue;
    const pg = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
    await pg.setContent(html);
    await pg.evaluate(() => document.fonts.ready);
    const png = path.join(OUT, `${name}.png`);
    await pg.screenshot({ path: png });
    await pg.close();
    spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-loop', '1', '-framerate', '30', '-i', png, '-t', '12', '-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p', path.join(OUT, `${name}.mp4`)], { stdio: 'inherit' });
  }
  await browser.close();
  console.log(Object.keys(S).length, 'infographies');
})().catch((e) => { console.error(e); process.exit(1); });
