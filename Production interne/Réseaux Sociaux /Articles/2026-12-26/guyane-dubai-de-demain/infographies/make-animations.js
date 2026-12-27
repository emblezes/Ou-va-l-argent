#!/usr/bin/env node
/**
 * Animations 1080×1920 (30 fps) pour la vidéo « La Guyane, Dubaï de demain ? ».
 * Chaque scène est une page HTML autonome pilotée par window.setReelTime(ms)
 * (même convention que Site/scripts/reel-poc), capturée image par image puis
 * assemblée par ffmpeg. Aucun son : la voix off est posée au montage.
 *
 *   node make-animations.js <dossier-de-sortie> [nom-de-scène…]
 *
 * Dépendances (hors dépôt) : world-atlas, topojson-client, d3-geo, playwright.
 * Zone utile : y 200-1120 (les sous-titres occupent le dessous).
 *
 * Sources des chiffres : rapport du Sénat n° 135 (2025-2026) pour l'or, la
 * production légale et clandestine et la perte ; IEDOM pour les salariés ;
 * règlement européen sur les matières premières critiques (34 matières,
 * 10 % d'extraction en 2030) ; BRGM pour les inventaires (22 substances,
 * 300 m) ; FMI pour le PIB par habitant du Guyana (25 797 $ en 2024,
 * 50 789 $ prévus en 2030).
 */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const topojson = require('topojson-client');
const d3 = require('d3-geo');
const { chromium } = require('playwright');

const OUT = process.argv[2];
const ONLY = process.argv.slice(3);
if (!OUT) { console.error('usage: make-animations.js <dossier> [scènes]'); process.exit(1); }
fs.mkdirSync(OUT, { recursive: true });

const W = 1080, H = 1920, FPS = 30;
// Charte « atlas » propre à cette vidéo : papier crème, encre, ocre, vert forêt, vermillon
const GOLD = '#b67a12', CYAN = '#1f5c44', RED = '#d8452a', INK = '#1b1b18', PAPER = '#f1eadb';

// ───────── Géographie ─────────
const topo = JSON.parse(fs.readFileSync(require.resolve('world-atlas/countries-50m.json'), 'utf8'));
const topoHi = JSON.parse(fs.readFileSync(require.resolve('world-atlas/countries-10m.json'), 'utf8'));
const feats = (t) => topojson.feature(t, t.objects.countries).features;
const polys = (f) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates);
const feat = (c) => ({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: c } });
const isGuyane = (p) => { const [lon, lat] = d3.geoCentroid(feat(p)); return lon < -50 && lon > -56 && lat > 1 && lat < 7; };
function world(t) {
  const all = feats(t);
  const fr = all.find((c) => String(c.id) === '250');
  const guyane = feat(polys(fr).find(isGuyane));
  const rest = { type: 'Feature', properties: {}, geometry: { type: 'MultiPolygon', coordinates: polys(fr).filter((p) => !isGuyane(p)) } };
  // 010 Antarctique (infini en Mercator), 462 Maldives (anneau mal orienté)
  const others = all.filter((c) => !['250', '010', '462'].includes(String(c.id))).concat([rest]);
  return { all, guyane, others };
}
const lo = world(topo), hi = world(topoHi);
const portugal = feat(polys(hi.all.find((c) => String(c.id) === '620')).sort((a, b) => d3.geoArea(feat(b)) - d3.geoArea(feat(a)))[0]);

function proj(box, frame) {
  const o = { type: 'Feature', geometry: { type: 'MultiPoint', coordinates: [box[0], box[1], [box[0][0], box[1][1]], [box[1][0], box[0][1]]] } };
  return d3.geoMercator().fitExtent(frame, o).clipExtent([[-400, -400], [W + 400, H + 400]]);
}
const land = (gp, w) => w.others.map((c) => gp(c)).filter(Boolean).map((d) => `<path class="land" d="${d}"/>`).join('');
const closeP = proj([[-55.9, 1.8], [-50.3, 6.3]], [[60, 240], [W - 60, 1130]]);
const closePath = d3.geoPath(closeP);

// ───────── Gabarit de page ─────────
const CSS = `
*{margin:0;padding:0;box-sizing:border-box}
body{width:${W}px;height:${H}px;overflow:hidden;position:relative;color:${INK};
  background:repeating-linear-gradient(0deg,rgba(27,27,24,.055) 0 2px,transparent 2px 120px),
    repeating-linear-gradient(90deg,rgba(27,27,24,.055) 0 2px,transparent 2px 120px),${PAPER};font-family:'Lora',serif}
svg{position:absolute;left:0;top:0}
.land{fill:#e3d9c4;stroke:#b3a488;stroke-width:1.5;vector-effect:non-scaling-stroke}
.abs{position:absolute}
.c{left:0;width:${W}px;text-align:center}
.num{font-family:'Inter Display','Inter',sans-serif;font-weight:900;letter-spacing:-4px;line-height:1}
.lab{font-weight:700;line-height:1.15}
.dim{color:#7a7262;font-style:italic}.gold{color:${GOLD}}.cyan{color:${CYAN}}.red{color:${RED}}
.sh{}
`;
const LIB = `
const cl=x=>Math.max(0,Math.min(1,x));
const ease=x=>1-Math.pow(1-cl(x),3);
const pr=(t,a,d)=>ease((t-a)/d);
const lerp=(a,b,e)=>a+(b-a)*e;
const fr=n=>Math.round(n).toString().replace(/\\B(?=(\\d{3})+(?!\\d))/g,' ');
const $=id=>document.getElementById(id);
const pop=(el,e)=>{el.style.opacity=cl(e*2);el.style.transform='scale('+(0.6+0.4*e)+')';};
const rise=(el,e,d=40)=>{el.style.opacity=e;el.style.transform='translateY('+((1-e)*d)+'px)';};
`;
const page = (body, script) => `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>${body}
<script>${LIB}${script}
window.setReelTime=ms=>draw(ms/1000);document.fonts.ready.then(()=>{draw(0);window.__reelReady=true;});</script></body></html>`;
const svg = (inner, extra = '') => `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" ${extra}>
<defs><radialGradient id="halo"><stop offset="0" stop-color="${GOLD}" stop-opacity=".45"/><stop offset="1" stop-color="${GOLD}" stop-opacity="0"/></radialGradient>
<filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="12" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<pattern id="hatch" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="18" height="18" fill="${GOLD}" opacity=".5"/><rect width="7" height="18" fill="${GOLD}"/></pattern>
<pattern id="hatchR" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="18" height="18" fill="${RED}" opacity=".35"/><rect width="7" height="18" fill="${RED}"/></pattern>
<marker id="arr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${RED}"/></marker>
</defs>${inner}</svg>`;

const S = {};

// 1 — Du continent à la Guyane (zoom)
S['s01-zoom-guyane'] = (() => {
  const p = proj([[-82, -24], [-34, 13]], [[40, 220], [W - 40, 1180]]);
  const gp = d3.geoPath(p);
  const [gx, gy] = p(d3.geoCentroid(lo.guyane));
  return { dur: 3.6, html: page(
    svg(`<g id="w">${land(gp, lo)}<path id="g" d="${d3.geoPath(p)(hi.guyane)}" fill="${GOLD}" stroke="${INK}" stroke-width="2" vector-effect="non-scaling-stroke"/></g>
      <circle id="h" cx="540" cy="650" r="10" fill="url(#halo)"/>`)
    + `<div id="t" class="abs c lab gold sh" style="top:250px;font-size:92px">Guyane</div>`,
    `const gx=${gx},gy=${gy};
    function draw(t){const e=pr(t,0.25,2.4),s=lerp(1,7.5,e*e*(3-2*e));
      const cx=lerp(gx,540,e),cy=lerp(gy,690,e);
      $('w').setAttribute('transform','translate('+(cx-s*gx)+','+(cy-s*gy)+') scale('+s+')');
      $('h').setAttribute('cx',cx);$('h').setAttribute('cy',cy);$('h').setAttribute('r',lerp(120,520,e));
      rise($('t'),pr(t,1.7,0.7));}`) };
})();

// 2 — La Guyane et ses villes
S['s02-guyane-villes'] = (() => {
  const cities = [['Cayenne', -52.33, 4.93, 22, 12], ['Kourou', -52.65, 5.16, 18, -22], ['Saint-Laurent', -54.03, 5.50, -22, -30]];
  const dots = cities.map(([n, lon, lat, dx, dy], i) => {
    const [x, y] = closeP([lon, lat]);
    return `<g id="c${i}" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="12" fill="${INK}" stroke="${PAPER}" stroke-width="4"/>
      <text x="${x + dx}" y="${y + dy}" text-anchor="${dx < 0 ? 'end' : 'start'}" style="font:700 38px Lora;fill:${INK};paint-order:stroke;stroke:${PAPER};stroke-width:8px">${n}</text></g>`;
  }).join('');
  const [cx, cy] = closeP(d3.geoCentroid(hi.guyane));
  return { dur: 2.2, html: page(
    svg(`${land(closePath, hi)}<circle cx="${cx}" cy="${cy}" r="520" fill="url(#halo)"/>
      <path d="${closePath(hi.guyane)}" fill="#d3dfc9" stroke="${GOLD}" stroke-width="6" stroke-linejoin="round"/>${dots}`),
    `function draw(t){for(let i=0;i<3;i++)pop($('c'+i),pr(t,0.15+i*0.3,0.45));}`) };
})();

// 3 — Le croissant aurifère (tracé schématique)
S['s03-croissant'] = (() => {
  const p = proj([[-68, -2], [-47, 11]], [[40, 260], [W - 40, 1120]]);
  const gp = d3.geoPath(p);
  const a = [[-64.5, 6.6], [-61.5, 6.2], [-59, 5.4], [-56.2, 4.5], [-53.4, 3.9], [-51.6, 2.4], [-51.2, 0.8]].map((c) => p(c));
  let d = `M${a[0][0]} ${a[0][1]}`;
  for (let i = 1; i < a.length - 1; i++) d += ` Q${a[i][0]} ${a[i][1]} ${(a[i][0] + a[i + 1][0]) / 2} ${(a[i][1] + a[i + 1][1]) / 2}`;
  d += ` L${a[a.length - 1][0]} ${a[a.length - 1][1]}`;
  const [lx, ly] = p([-52.0, 6.9]);
  return { dur: 4.2, html: page(
    svg(`${land(gp, lo)}
      <path id="b" d="${d}" pathLength="1" fill="none" stroke="${GOLD}" stroke-opacity=".3" stroke-width="150" stroke-linecap="round" stroke-dasharray="1 1" filter="url(#glow)"/>
      <path id="l" d="${d}" pathLength="1" fill="none" stroke="${GOLD}" stroke-width="6" stroke-linecap="round" stroke-dasharray="1 1"/>
      <path id="g" d="${gp(hi.guyane)}" fill="${GOLD}" stroke="${INK}" stroke-width="3"/>
      <text id="t" x="${lx}" y="${ly}" text-anchor="middle" style="font:700 54px Lora;fill:${GOLD};paint-order:stroke;stroke:${PAPER};stroke-width:10px">GUYANE</text>`),
    `function draw(t){const e=pr(t,0.2,2.6);$('b').style.strokeDashoffset=1-e;$('l').style.strokeDashoffset=1-e;
      $('g').style.opacity=0.35+0.65*pr(t,1.6,0.6);$('t').style.opacity=pr(t,1.9,0.6);}`) };
})();

// 4 — 525 tonnes d'or déjà explorées : une case = une tonne
const grid525 = (id, x0, y0, cell, gap) => {
  let s = '';
  for (let i = 0; i < 525; i++) s += `<rect class="${id}" x="${x0 + (i % 25) * (cell + gap)}" y="${y0 + Math.floor(i / 25) * (cell + gap)}" width="${cell}" height="${cell}" rx="4" fill="${GOLD}"/>`;
  return s;
};
S['s04-525-tonnes'] = { dur: 4.8, html: page(
  `<div class="abs c num gold sh" style="top:215px;font-size:150px"><span id="n">0</span><span style="font-size:90px"> t</span></div>
   <div id="l" class="abs c lab" style="top:385px;font-size:40px">d'or dans les gisements explorés</div>`
  + svg(grid525('q', 120, 480, 28, 6)),
  `const q=[...document.querySelectorAll('.q')];
  function draw(t){const e=pr(t,0.2,3.0),k=Math.round(525*e);$('n').textContent=k;
    q.forEach((r,i)=>r.style.opacity=i<k?1:0.08);rise($('l'),pr(t,0.1,0.5));}`) };

// 5 — Ce que la France en extrait légalement
S['s05-une-tonne'] = { dur: 4.2, html: page(
  svg(grid525('q', 255, 240, 18, 5) + `<rect id="one" x="255" y="240" width="18" height="18" rx="4" fill="${CYAN}" filter="url(#glow)"/>`)
  + `<div id="a" class="abs c" style="top:760px"><span class="num cyan sh" style="font-size:120px">1 t</span><span class="lab" style="font-size:44px;margin-left:24px">par an</span></div>
     <div id="b" class="abs c" style="top:900px"><span class="num sh" style="font-size:92px">50 M€</span><span class="lab dim" style="font-size:34px;margin-left:22px">de chiffre d'affaires</span></div>
     <div id="c" class="abs c" style="top:1020px"><span class="num sh" style="font-size:92px">400</span><span class="lab dim" style="font-size:34px;margin-left:22px">salariés</span></div>`,
  `const q=[...document.querySelectorAll('.q')];
  function draw(t){const e=pr(t,0,0.6);q.forEach(r=>r.style.opacity=lerp(1,0.16,e));
    const o=$('one');o.style.transformOrigin='264px 249px';o.style.transform='scale('+(1+1.6*pr(t,0.2,0.5)+0.3*Math.sin(t*5))+')';
    rise($('a'),pr(t,0.1,0.5));rise($('b'),pr(t,T1,0.5));rise($('c'),pr(t,T2,0.5));}`) };

// 6 — Les métaux relevés par le service géologique
const METALS = [['Ta', 'Tantale'], ['Nb', 'Niobium'], ['Li', 'Lithium'], ['Cu', 'Cuivre'], ['Ni', 'Nickel'], ['Pt', 'Platine'], ['Al', 'Bauxite'], ['TR', 'Terres rares']];
S['s06-metaux'] = { dur: 7.0, html: page(
  METALS.map(([s, n], i) => `<div id="m${i}" class="abs" style="left:${70 + (i % 2) * 480}px;top:${250 + Math.floor(i / 2) * 218}px;width:460px;height:194px;
     border:3px solid ${GOLD};border-radius:18px;background:rgba(255,215,0,.08);display:flex;align-items:center;gap:26px;padding:0 30px">
     <div class="num gold" style="font-size:104px;width:150px;letter-spacing:-4px">${s}</div><div class="lab" style="font-size:34px">${n}</div></div>`).join(''),
  `function draw(t){for(let i=0;i<8;i++)pop($('m'+i),pr(t,TM[i],0.35));}`) };

// 7 — 34 matières premières critiques
S['s07-34-critiques'] = { dur: 3.4, html: page(
  `<div class="abs c num gold sh" style="top:230px;font-size:230px" id="n">0</div>
   <div class="abs c lab" style="top:480px;font-size:50px;white-space:nowrap">matières premières critiques</div>
   <div class="abs c lab dim" style="top:550px;font-size:38px">liste de l'Union européenne</div>`
  + svg(Array.from({ length: 34 }, (_, i) => `<rect id="k${i}" x="${165 + (i % 7) * 110}" y="${640 + Math.floor(i / 7) * 96}" width="90" height="76" rx="12" fill="#003399" stroke="#ffcc00" stroke-width="3" style="transform-origin:${210 + (i % 7) * 110}px ${678 + Math.floor(i / 7) * 96}px"/>`).join('')),
  `function draw(t){const e=pr(t,0.15,1.8),k=Math.round(34*e);$('n').textContent=k;for(let i=0;i<34;i++)pop($('k'+i),pr(t,0.15+i*0.05,0.3));}`) };

// 8 — Objectif : 10 % extraits sur le sol européen en 2030
S['s08-objectif-10'] = { dur: 4.8, html: page(
  `<div class="abs c lab dim" style="top:260px;font-size:38px">Objectif européen · 2030</div>
   <div class="abs c num gold sh" style="top:350px;font-size:250px"><span id="n">0</span><span style="font-size:150px"> %</span></div>
   <div class="abs c lab" style="top:660px;font-size:42px">extraits sur le sol européen</div>
   <div class="abs" style="left:90px;top:820px;width:900px;height:90px;border-radius:45px;background:#e3d9c4;border:3px solid #b3a488;overflow:hidden">
     <div id="f" style="height:100%;width:0;background:${GOLD}"></div></div>
   <div class="abs lab dim" style="left:90px;top:935px;font-size:30px">0</div><div class="abs lab dim" style="left:790px;top:935px;font-size:30px;width:200px;text-align:right;white-space:nowrap">100 %</div>`,
  `function draw(t){const e=pr(t,0.4,1.6);$('n').textContent=Math.round(10*e);$('f').style.width=(10*e)+'%';}`) };

// 9 — L'inventaire des années 1980 : 22 substances, 300 mètres
S['s09-inventaire-1980'] = { dur: 4.9, html: page(
  `<div class="abs c lab dim" style="top:235px;font-size:38px">Inventaire des années 1980</div>
   <div id="a" class="abs" style="left:70px;top:420px;width:440px;text-align:center"><div class="num gold sh" style="font-size:230px" id="n">0</div>
     <div class="lab" style="font-size:38px;margin-top:10px">substances<br>recherchées</div></div>`
  + svg(`<rect x="600" y="330" width="400" height="780" fill="#e9e1d0" stroke="#b3a488" stroke-width="2"/>
     <rect x="600" y="330" width="400" height="330" fill="#b9794f"/>
     <rect x="600" y="300" width="400" height="30" fill="#1f7a3a"/>
     <rect id="d" x="788" y="300" width="24" height="0" fill="${INK}"/>
     <line id="m" x1="560" y1="660" x2="1040" y2="660" stroke="${GOLD}" stroke-width="5" stroke-dasharray="14 10"/>
     <text id="q" x="800" y="930" text-anchor="middle" style="font:800 200px 'Inter Display';fill:#b3a488">?</text>`)
  + `<div id="b" class="abs num gold sh" style="left:600px;top:672px;width:400px;text-align:center;font-size:84px">300 m</div>`,
  `function draw(t){$('n').textContent=Math.round(22*pr(t,0.2,1.2));rise($('a'),pr(t,0.1,0.5));
    const e=pr(t,TD,1.3);$('d').setAttribute('height',360*e);$('m').style.opacity=pr(t,TD+1.0,0.4);
    $('b').style.opacity=pr(t,TD+1.0,0.4);$('q').style.opacity=pr(t,TD+1.3,0.5);}`) };

// 10 — Le nouvel inventaire : une seule bande, résultats en 2029
S['s10-sillon-nord'] = (() => {
  const pts = [[-54.6, 5.05], [-51.9, 4.05], [-51.9, 4.75], [-54.6, 5.75]].map((c) => closeP(c).map((v) => v.toFixed(1)).join(',')).join(' ');
  const [cx, cy] = closeP(d3.geoCentroid(hi.guyane));
  return { dur: 4.9, html: page(
    svg(`${land(closePath, hi)}<circle cx="${cx}" cy="${cy}" r="520" fill="url(#halo)"/>
      <clipPath id="cg"><path d="${closePath(hi.guyane)}"/></clipPath><clipPath id="wipe"><rect id="w" x="0" y="0" width="0" height="${H}"/></clipPath>
      <path d="${closePath(hi.guyane)}" fill="#d3dfc9" stroke="${GOLD}" stroke-width="6" stroke-linejoin="round"/>
      <g clip-path="url(#wipe)"><polygon points="${pts}" fill="url(#hatch)" clip-path="url(#cg)"/></g>
      <line x1="200" y1="1075" x2="200" y2="1075" id="tl" stroke="${GOLD}" stroke-width="8" stroke-linecap="round"/>
      <circle cx="200" cy="1075" r="16" fill="${GOLD}" id="p0"/><circle cx="880" cy="1075" r="16" fill="${INK}" id="p1"/>`)
    + `<div id="y0" class="abs num gold" style="left:100px;top:985px;width:200px;text-align:center;font-size:58px">2025</div>
       <div id="y1" class="abs num" style="left:780px;top:985px;width:200px;text-align:center;font-size:58px">2029</div>`,
    `function draw(t){$('w').setAttribute('width',1080*pr(t,0.2,1.4));
      const a=pr(t,0.1,0.4);$('p0').style.opacity=a;$('y0').style.opacity=a;
      const e=pr(t,TY,1.5);$('tl').setAttribute('x2',200+680*e);const b=pr(t,TY+1.2,0.4);$('p1').style.opacity=b;$('y1').style.opacity=b;}`) };
})();

// 11 — Les orpailleurs clandestins viennent du Brésil
S['s11-orpailleurs'] = (() => {
  const arrow = (i, a, b, c) => {
    const [x0, y0] = closeP(a), [x1, y1] = closeP(b), [xc, yc] = closeP(c);
    return `<path id="r${i}" pathLength="1" d="M${x0} ${y0} Q${xc} ${yc} ${x1} ${y1}" fill="none" stroke="${RED}" stroke-width="14" stroke-linecap="round" stroke-dasharray="1 1" marker-end="url(#arr)" filter="url(#glow)"/>`;
  };
  const [cx, cy] = closeP(d3.geoCentroid(hi.guyane));
  const [bx, by] = closeP([-51.45, 2.6]);
  return { dur: 3.2, html: page(
    svg(`${land(closePath, hi)}<circle cx="${cx}" cy="${cy}" r="520" fill="url(#halo)"/>
      <path d="${closePath(hi.guyane)}" fill="#d3dfc9" stroke="${GOLD}" stroke-width="6" stroke-linejoin="round"/>
      ${arrow(0, [-50.6, 3.2], [-52.5, 3.9], [-51.4, 4.2])}${arrow(1, [-51.3, 1.75], [-53.0, 3.0], [-52.0, 2.9])}${arrow(2, [-52.6, 1.3], [-53.7, 2.9], [-53.6, 1.9])}
      <text x="${bx}" y="${by}" text-anchor="middle" style="font:700 44px Lora;fill:#7a7262;paint-order:stroke;stroke:${PAPER};stroke-width:10px">BRÉSIL</text>`),
    `function draw(t){for(let i=0;i<3;i++){const e=pr(t,0.2+i*0.35,0.9),el=$('r'+i);el.style.strokeDashoffset=1-e;el.style.opacity=e>0.02?1:0;}}`) };
})();

// 12 — Or extrait chaque année : légal contre clandestin
S['s12-legal-clandestin'] = { dur: 5.2, html: page(
  `<div class="abs c lab dim" style="top:235px;font-size:38px">Or extrait chaque année</div>`
  + svg(`<line x1="120" y1="1000" x2="960" y2="1000" stroke="#b3a488" stroke-width="3"/>
     <rect id="a" x="230" y="1000" width="220" height="0" fill="${CYAN}"/>
     <rect id="b" x="630" y="1000" width="220" height="0" fill="${RED}"/>
     <rect id="c" x="630" y="1000" width="220" height="0" fill="url(#hatchR)" stroke="${RED}" stroke-width="3"/>`)
  + `<div id="va" class="abs num cyan sh" style="left:190px;width:300px;text-align:center;font-size:84px">1 t</div>
     <div id="vb" class="abs num red sh" style="left:540px;width:400px;text-align:center;font-size:84px">5 à 10 t</div>
     <div class="abs lab" style="left:190px;top:1025px;width:300px;text-align:center;font-size:36px">Légal</div>
     <div class="abs lab" style="left:540px;top:1025px;width:400px;text-align:center;font-size:36px">Clandestin</div>`,
  `const U=50;function draw(t){const ea=pr(t,0.2,0.8),eb=pr(t,0.7,1.0),ec=pr(t,1.5,1.0);
    const ha=U*ea,hb=5*U*eb,hc=5*U*ec;
    $('a').setAttribute('y',1000-ha);$('a').setAttribute('height',ha);
    $('b').setAttribute('y',1000-hb);$('b').setAttribute('height',hb);
    $('c').setAttribute('y',1000-hb-hc);$('c').setAttribute('height',hc);
    $('va').style.top=(1000-ha-110)+'px';$('va').style.opacity=ea;
    $('vb').style.top=(1000-hb-hc-110)+'px';$('vb').style.opacity=eb;}`) };

// 13 — La perte estimée par le Sénat
S['s13-perte'] = { dur: 6.9, html: page(
  `<div class="abs c lab dim" style="top:240px;font-size:38px">Perte annuelle · Sénat</div>
   <div id="a" class="abs c num red sh" style="top:350px;font-size:170px"><span id="n1">0</span> M€</div>
   <div id="m" class="abs c lab" style="top:548px;font-size:44px">à</div>
   <div id="b" class="abs c num red sh" style="top:620px;font-size:170px"><span id="n2">0</span> Md€</div>
   <div id="l" class="abs" style="left:240px;top:850px;width:600px;height:4px;background:#b3a488"></div>
   <div id="c" class="abs c" style="top:890px"><div class="num gold sh" style="font-size:92px">2 000 à 4 000 €</div>
     <div class="lab" style="font-size:38px;margin-top:14px">par habitant, chaque année</div></div>`,
  `function draw(t){$('n1').textContent=Math.round(600*pr(t,0.2,0.9));rise($('a'),pr(t,0.1,0.4));
    $('m').style.opacity=pr(t,T1-0.2,0.3);const e=pr(t,T1,0.9);$('n2').textContent=(1.2*e).toFixed(1).replace('.',',');rise($('b'),pr(t,T1,0.4));
    $('l').style.opacity=pr(t,T2,0.4);rise($('c'),pr(t,T2,0.5));}`) };

// 14 — Guyana : PIB par habitant (FMI)
S['s14-guyana-pib'] = { dur: 6.5, html: page(
  `<div class="abs c lab" style="top:235px;font-size:44px">Guyana</div>
   <div class="abs c lab dim" style="top:300px;font-size:34px">PIB par habitant · FMI</div>`
  + svg(`<line x1="120" y1="1000" x2="960" y2="1000" stroke="#b3a488" stroke-width="3"/>
     <rect id="a" x="220" y="1000" width="240" height="0" fill="${CYAN}"/>
     <rect id="b" x="620" y="1000" width="240" height="0" fill="url(#hatch)" stroke="${GOLD}" stroke-width="3"/>`)
  + `<div id="va" class="abs num cyan sh" style="left:140px;width:400px;text-align:center;font-size:70px"><span id="n1">0</span> $</div>
     <div id="vb" class="abs num gold sh" style="left:540px;width:400px;text-align:center;font-size:70px"><span id="n2">0</span> $</div>
     <div class="abs lab" style="left:140px;top:1025px;width:400px;text-align:center;font-size:40px">2024</div>
     <div class="abs lab" style="left:540px;top:1025px;width:400px;text-align:center;font-size:40px">2030 <span class="dim" style="font-size:28px">prévision</span></div>`,
  `const K=540/50789;function draw(t){const ea=pr(t,0.2,1.0),eb=pr(t,1.2,2.2);
    const ha=25797*K*ea,hb=50789*K*eb;
    $('a').setAttribute('y',1000-ha);$('a').setAttribute('height',ha);$('b').setAttribute('y',1000-hb);$('b').setAttribute('height',hb);
    $('n1').textContent=fr(25797*ea);$('n2').textContent=fr(50789*eb);
    $('va').style.top=(1000-ha-95)+'px';$('va').style.opacity=ea;$('vb').style.top=(1000-hb-95)+'px';$('vb').style.opacity=cl(eb*3);}`) };

// 15 — Les quatre lignes de la recette (un carton par ligne)
const card = (n, l1, l2) => ({ dur: 1.9, html: page(
  `<div id="c" class="abs" style="left:440px;top:300px;width:200px;height:200px;border-radius:50%;border:8px solid ${GOLD};display:flex;align-items:center;justify-content:center">
     <span class="num gold" style="font-size:130px;letter-spacing:0">${n}</span></div>
   <div class="abs c" style="top:590px">
     <div id="a" class="lab sh" style="font-size:92px;white-space:nowrap">${l1}</div>
     <div id="b" class="lab gold sh" style="font-size:92px;white-space:nowrap;font-style:italic;margin-top:10px">${l2}</div></div>
   <div class="abs" style="left:90px;top:1060px;width:900px;height:8px;border-radius:4px;background:#e3d9c4"><div style="width:${n * 25}%;height:100%;border-radius:4px;background:${GOLD}"></div></div>`,
  `function draw(t){pop($('c'),pr(t,0,0.35));rise($('a'),pr(t,0.12,0.4));rise($('b'),pr(t,0.28,0.4));}`) });
S['s15a-inventaire'] = card(1, 'Finir', "l'inventaire");
S['s15b-mine-legale'] = card(2, 'Mine légale', 'et contrôlée');
S['s15c-raffiner'] = card(3, 'Raffiner', 'sur place');
S['s15d-fonds'] = card(4, 'Un fonds', 'guyanais');

// 16 — La Guyane et le Portugal à la même échelle
S['s16-portugal'] = (() => {
  const mk = (f) => d3.geoPath(d3.geoAzimuthalEqualArea().rotate(d3.geoCentroid(f).map((v) => -v)).scale(7400).translate([0, 0]));
  return { dur: 2.7, html: page(
    `<div class="abs c lab dim" style="top:245px;font-size:38px">À la même échelle</div>`
    + svg(`<g id="g" transform="translate(300,690)"><path d="${mk(hi.guyane)(hi.guyane)}" fill="${GOLD}" stroke="${INK}" stroke-width="3" filter="url(#glow)"/></g>
       <g id="p"><path d="${mk(portugal)(portugal)}" fill="#8f8572" fill-opacity=".55" stroke="${INK}" stroke-width="4"/></g>`)
    + `<div id="lg" class="abs lab gold" style="left:90px;top:1060px;width:420px;text-align:center;font-size:46px">Guyane</div>
       <div id="lp" class="abs lab" style="left:570px;top:1060px;width:420px;text-align:center;font-size:46px">Portugal</div>`,
    `function draw(t){const e=pr(t,0.5,1.3);$('p').setAttribute('transform','translate('+lerp(1300,790,pr(t,0,0.6))+',690)');
      $('g').setAttribute('transform','translate('+lerp(300,470,e)+',690)');
      $('p').setAttribute('transform','translate('+lerp(lerp(1300,790,pr(t,0,0.6)),560,e)+',690)');
      $('lg').style.left=lerp(90,60,e)+'px';$('lp').style.left=lerp(570,600,e)+'px';}`) };
})();

// 17 — La Guyane se remplit d'or (chute)
S['s17-guyane-or'] = (() => {
  const [cx, cy] = closeP(d3.geoCentroid(hi.guyane));
  const b = closePath.bounds(hi.guyane);
  return { dur: 5.4, html: page(
    svg(`${land(closePath, hi)}<circle id="h" cx="${cx}" cy="${cy}" r="300" fill="url(#halo)"/>
      <clipPath id="cg"><path d="${closePath(hi.guyane)}"/></clipPath>
      <path d="${closePath(hi.guyane)}" fill="#d3dfc9" stroke="${GOLD}" stroke-width="6" stroke-linejoin="round"/>
      <rect id="f" x="${b[0][0] - 10}" width="${b[1][0] - b[0][0] + 20}" y="${b[1][1]}" height="0" fill="${GOLD}" clip-path="url(#cg)"/>
      <path d="${closePath(hi.guyane)}" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round" id="o"/>`),
    `const y1=${b[1][1]},hh=${b[1][1] - b[0][1]};
    function draw(t){const e=pr(t,0.3,2.2);$('f').setAttribute('y',y1-hh*e);$('f').setAttribute('height',hh*e);
      $('h').setAttribute('r',lerp(300,620,e));$('o').style.opacity=e;}`) };
})();


// 18 — La Guyane, c'est le sol européen
S['s18-sol-europeen'] = (() => {
  const [cx, cy] = closeP(d3.geoCentroid(hi.guyane));
  return { dur: 2.6, html: page(
    svg(`${land(closePath, hi)}<path id="g" d="${closePath(hi.guyane)}" fill="${CYAN}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <g id="st">${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<circle cx="${cx + 150 * Math.sin(a)}" cy="${cy - 150 * Math.cos(a)}" r="15" fill="#ffcc00" stroke="${INK}" stroke-width="2"/>`; }).join('')}</g>`)
    + `<div id="t" class="abs c lab" style="top:1010px;font-size:84px">Sol <i style="color:${CYAN}">européen</i></div>`,
    `function draw(t){$('g').style.fillOpacity=0.25+0.75*pr(t,0.1,0.8);$('st').style.opacity=pr(t,0.5,0.6);rise($('t'),pr(t,0.3,0.6));}`) };
})();

// 19 — Le voisin : le Guyana
S['s19-guyana'] = (() => {
  const p = proj([[-62.5, 0.5], [-50.5, 9.5]], [[40, 260], [W - 40, 1100]]);
  const gp = d3.geoPath(p);
  const guyana = hi.all.find((c) => String(c.id) === '328');
  const [ax, ay] = p(d3.geoCentroid(guyana)), [bx, by] = p(d3.geoCentroid(hi.guyane));
  const lbl = (x, y, t, col) => `<text x="${x}" y="${y}" text-anchor="middle" style="font:700 50px Lora;fill:${col};paint-order:stroke;stroke:${PAPER};stroke-width:10px">${t}</text>`;
  return { dur: 2.2, html: page(
    svg(`${land(gp, lo)}<path d="${gp(hi.guyane)}" fill="${CYAN}" stroke="${INK}" stroke-width="3"/>
      <path id="g" d="${gp(guyana)}" fill="${RED}" stroke="${INK}" stroke-width="3"/>
      <g id="l">${lbl(ax, ay + 20, 'GUYANA', INK)}</g>${lbl(bx, by + 190, 'GUYANE', CYAN)}`),
    `function draw(t){$('g').style.fillOpacity=pr(t,0.15,0.7);$('l').style.opacity=pr(t,0.4,0.5);}`) };
})();

// 20 — La recette : le contour de la Guyane se trace
S['s20-recette'] = { dur: 3.1, html: page(
  svg(`${land(closePath, hi)}<path id="g" pathLength="1" d="${closePath(hi.guyane)}" fill="${CYAN}" fill-opacity="0" stroke="${INK}" stroke-width="7" stroke-linejoin="round" stroke-dasharray="1 1"/>`)
  + `<div id="t" class="abs c lab" style="top:1000px;font-size:84px">La recette, en <i style="color:${RED}">quatre lignes</i></div>`,
  `function draw(t){$('g').style.strokeDashoffset=1-pr(t,0.1,1.6);$('g').style.fillOpacity=0.85*pr(t,1.2,0.8);rise($('t'),pr(t,0.8,0.6));}`) };

// ───────── Calage sur la voix off : repères en secondes dans chaque scène ─────────
const cues = JSON.parse(process.env.CUES || '{}');
const withCues = (name, html) => {
  const c = cues[name] || {};
  const defs = Object.entries(c).filter(([k]) => k !== 'dur').map(([k, v]) => `const ${k}=${JSON.stringify(v)};`).join('');
  return html.replace('<script>', `<script>${defs}`);
};

(async () => {
  const browser = await chromium.launch();
  for (const [name, sc] of Object.entries(S)) {
    if (ONLY.length && !ONLY.includes(name)) continue;
    const dur = (cues[name] && cues[name].dur) || sc.dur;
    const total = Math.round(dur * FPS);
    const frames = path.join(OUT, `.frames-${name}`);
    fs.rmSync(frames, { recursive: true, force: true });
    fs.mkdirSync(frames, { recursive: true });
    // une page neuve par scène : les const du script précédent ne doivent pas survivre
    const pg = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
    pg.on('pageerror', (e) => console.error('  ⚠ page :', e.message));
    await pg.setContent(withCues(name, sc.html));
    await pg.waitForFunction(() => window.__reelReady === true);
    for (let i = 0; i < total; i++) {
      await pg.evaluate((t) => window.setReelTime(t), (i / FPS) * 1000);
      await pg.screenshot({ path: path.join(frames, `f-${String(i).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 95 });
    }
    const ff = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(frames, 'f-%04d.jpg'),
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', path.join(OUT, `${name}.mp4`)], { stdio: 'inherit' });
    await pg.close();
    fs.rmSync(frames, { recursive: true, force: true });
    console.log(ff.status === 0 ? '✓' : '✗', name, `${dur.toFixed(1)} s`);
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
