#!/usr/bin/env node
/**
 * Cartes 1080×1920 pour la vidéo « La Guyane, Dubaï de demain ? ».
 * Fonds : Natural Earth (world-atlas, 10 m). Projection : d3-geo.
 * Dépendances (hors dépôt) : world-atlas, topojson-client, d3-geo, playwright.
 *
 *   node make-maps.js <dossier-de-sortie>
 *
 * La zone utile est le haut de l'image : les sous-titres occupent y ≈ 1150-1500.
 */
const fs = require('fs');
const path = require('path');
const topojson = require('topojson-client');
const d3 = require('d3-geo');
const { chromium } = require('playwright');

const OUT = process.argv[2];
if (!OUT) { console.error('usage: make-maps.js <dossier>'); process.exit(1); }
fs.mkdirSync(OUT, { recursive: true });

const topo = JSON.parse(fs.readFileSync(require.resolve('world-atlas/countries-10m.json'), 'utf8'));
const countries = topojson.feature(topo, topo.objects.countries).features;
const byId = (id) => countries.find((c) => String(c.id) === String(id));

// La Guyane est un polygone de la France (250) dans Natural Earth : on l'isole.
function polygonsOf(f) {
  return f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
}
function asFeature(coords) {
  return { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: coords } };
}
const guyane = asFeature(polygonsOf(byId(250)).find((p) => {
  const [lon, lat] = d3.geoCentroid(asFeature(p));
  return lon < -50 && lon > -56 && lat > 1 && lat < 7;
}));
const portugal = asFeature(polygonsOf(byId(620)).sort((a, b) => d3.geoArea(asFeature(b)) - d3.geoArea(asFeature(a)))[0]);
// Les Maldives (462) ont un anneau mal orienté dans ce jeu de données (aire > sphère).
// L'Antarctique (010) part à l'infini en Mercator et recouvre tout : on l'écarte.
const others = countries.filter((c) => !['250', '010', '462'].includes(String(c.id)));
const franceSansGuyane = {
  type: 'Feature', properties: {},
  geometry: { type: 'MultiPolygon', coordinates: polygonsOf(byId(250)).filter((p) => p !== guyane.geometry.coordinates) },
};
const GUYANA = byId(328), SURINAME = byId(740), BRESIL = byId(76);

const W = 1080, H = 1920;
const GOLD = '#ffd700', CYAN = '#00d4ff', RED = '#ff4757';

function projFor(box, frame) {
  // box : [[lonMin, latMin], [lonMax, latMax]] ; frame : [[x0,y0],[x1,y1]]
  const outline = { type: 'Feature', geometry: { type: 'MultiPoint', coordinates: [box[0], box[1], [box[0][0], box[1][1]], [box[1][0], box[0][1]]] } };
  return d3.geoMercator().fitExtent(frame, outline).clipExtent([[-50, -50], [W + 50, H + 50]]);
}

const css = `
  *{margin:0;padding:0;box-sizing:border-box}
  body{width:${W}px;height:${H}px;overflow:hidden;background:#0a1220}
  svg{display:block}
  .land{fill:#1b3152;stroke:#35557f;stroke-width:1.5}
  .lab{font-family:'Syne',sans-serif;font-weight:800;fill:#fff;text-anchor:middle;letter-spacing:2px;paint-order:stroke;stroke:#0a1220;stroke-width:10px;stroke-linejoin:round}
  .lab.dim{fill:#8fa8c8;font-weight:700}
  .lab.gold{fill:${GOLD}}
  .city{font-family:'Syne',sans-serif;font-weight:700;fill:#fff;paint-order:stroke;stroke:#0a1220;stroke-width:8px;stroke-linejoin:round}
`;

function svgOpen() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1220"/><stop offset=".5" stop-color="#142b48"/><stop offset="1" stop-color="#0a1220"/></linearGradient>
    <radialGradient id="halo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${GOLD}" stop-opacity=".45"/><stop offset="1" stop-color="${GOLD}" stop-opacity="0"/></radialGradient>
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <pattern id="hatch" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="18" height="18" fill="${GOLD}" opacity=".55"/><rect width="7" height="18" fill="${GOLD}"/></pattern>
    <marker id="arr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${RED}"/></marker>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>`;
}

function base(path, { withFrance = true } = {}) {
  let s = '';
  for (const c of others) { const d = path(c); if (d) s += `<path class="land" d="${d}"/>`; }
  if (withFrance) { const d = path(franceSansGuyane); if (d) s += `<path class="land" d="${d}"/>`; }
  return s;
}
const label = (p, lonlat, txt, size, cls = '', dy = 0) => {
  const [x, y] = p(lonlat);
  return `<text class="lab ${cls}" x="${x.toFixed(1)}" y="${(y + dy).toFixed(1)}" style="font-size:${size}px">${txt}</text>`;
};
const halo = (p, r) => {
  const [x, y] = p(d3.geoCentroid(guyane));
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#halo)"/>`;
};

const maps = {};

// 1 — L'Amérique du Sud, la Guyane en or
maps['m1-amerique-du-sud'] = () => {
  const p = projFor([[-82, -24], [-34, 13]], [[40, 220], [W - 40, 1180]]);
  const path = d3.geoPath(p);
  const [gx, gy] = p(d3.geoCentroid(guyane));
  return svgOpen() + base(path) + halo(p, 230)
    + `<path d="${path(guyane)}" fill="${GOLD}" stroke="#fff" stroke-width="2.5" filter="url(#glow)"/>`
    + `<line x1="${gx}" y1="${gy - 26}" x2="${gx}" y2="${gy - 120}" stroke="${GOLD}" stroke-width="4"/>`
    + `<text class="lab gold" x="${gx}" y="${gy - 140}" style="font-size:76px">GUYANE</text>`
    + label(p, [-52, -11], 'BRÉSIL', 46, 'dim')
    + `</svg>`;
};

// Cadre commun : la Guyane en gros plan
const closeBox = [[-55.9, 1.8], [-50.3, 6.3]];
const closeFrame = [[60, 240], [W - 60, 1130]];
const cities = [['Cayenne', -52.33, 4.93, 22, 12], ['Kourou', -52.65, 5.16, 18, -22], ['Saint-Laurent', -54.03, 5.50, -22, -30]];
function close(inner, { neighbours = true, citiesOn = false, fill = '#243f66', stroke = GOLD } = {}) {
  const p = projFor(closeBox, closeFrame);
  const path = d3.geoPath(p);
  let s = svgOpen() + base(path) + halo(p, 520)
    + `<clipPath id="cg"><path d="${path(guyane)}"/></clipPath>`
    + `<path d="${path(guyane)}" fill="${fill}" stroke="${stroke}" stroke-width="6" stroke-linejoin="round"/>`;
  s += inner(p, path);
  if (neighbours) {
    s += label(p, [-55.25, 4.3], 'SURINAME', 30, 'dim') + label(p, [-51.45, 2.6], 'BRÉSIL', 38, 'dim')
      + label(p, [-51.6, 5.9], 'Océan Atlantique', 30, 'dim');
  }
  if (citiesOn) {
    for (const [n, lon, lat, dx, dy] of cities) {
      const [x, y] = p([lon, lat]);
      s += `<circle cx="${x}" cy="${y}" r="11" fill="#fff" stroke="#0a1220" stroke-width="4"/>`
        + `<text class="city" x="${x + dx}" y="${y + dy}" text-anchor="${dx < 0 ? 'end' : 'start'}" style="font-size:36px">${n}</text>`;
    }
  }
  return s + `</svg>`;
}

// 2 — La Guyane et ses villes
maps['m2-guyane-villes'] = () => close((p) => label(p, [-53.1, 3.6], 'GUYANE', 62, 'gold'), { citiesOn: true });

// 3 — Le plateau des Guyanes (bande schématique)
maps['m3-croissant-aurifere'] = () => {
  const p = projFor([[-68, -2], [-47, 11]], [[40, 260], [W - 40, 1120]]);
  const path = d3.geoPath(p);
  const arc = [[-64.5, 6.6], [-61.5, 6.2], [-59, 5.4], [-56.2, 4.5], [-53.4, 3.9], [-51.6, 2.4], [-51.2, 0.8]].map((c) => p(c));
  let d = `M${arc[0][0]} ${arc[0][1]}`;
  for (let i = 1; i < arc.length - 1; i++) {
    const mx = (arc[i][0] + arc[i + 1][0]) / 2, my = (arc[i][1] + arc[i + 1][1]) / 2;
    d += ` Q${arc[i][0]} ${arc[i][1]} ${mx} ${my}`;
  }
  d += ` L${arc[arc.length - 1][0]} ${arc[arc.length - 1][1]}`;
  return svgOpen() + base(path)
    + `<path d="${d}" fill="none" stroke="${GOLD}" stroke-opacity=".28" stroke-width="150" stroke-linecap="round" filter="url(#glow)"/>`
    + `<path d="${d}" fill="none" stroke="${GOLD}" stroke-opacity=".9" stroke-width="5" stroke-dasharray="4 16" stroke-linecap="round"/>`
    + `<path d="${path(guyane)}" fill="${GOLD}" stroke="#fff" stroke-width="3"/>`
    + label(p, [-65.5, 8.9], 'VENEZUELA', 32, 'dim') + label(p, [-52.0, 6.9], 'GUYANE', 52, 'gold')
    + label(p, [-55, -0.4], 'BRÉSIL', 46, 'dim')
    + `</svg>`;
};

// 4 — La Guyane, sol de l'Union européenne
maps['m4-sol-europeen'] = () => close((p) => {
  const [cx, cy] = p([-53.15, 3.85]);
  let s = '';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 2 * Math.PI - Math.PI / 2, x = cx + 150 * Math.cos(a), y = cy + 150 * Math.sin(a);
    let pts = '';
    for (let k = 0; k < 10; k++) {
      const r = k % 2 ? 11 : 28, b = (k / 10) * 2 * Math.PI - Math.PI / 2;
      pts += `${(x + r * Math.cos(b)).toFixed(1)},${(y + r * Math.sin(b)).toFixed(1)} `;
    }
    s += `<polygon points="${pts}" fill="#ffcc00"/>`;
  }
  return s;
}, { fill: '#003399', stroke: '#ffcc00' });

// 5 — Le nouvel inventaire : une bande au nord (tracé schématique)
maps['m5-sillon-nord'] = () => close((p) => {
  const pts = [[-54.6, 5.05], [-51.9, 4.05], [-51.9, 4.75], [-54.6, 5.75]].map((c) => p(c).map((v) => v.toFixed(1)).join(',')).join(' ');
  const [lx, ly] = p([-53.25, 4.9]);
  return `<polygon points="${pts}" fill="url(#hatch)" clip-path="url(#cg)"/>`
    + `<text class="lab gold" x="${lx}" y="${ly + 250}" style="font-size:50px">SILLON NORD</text>`
    + `<line x1="${lx}" y1="${ly + 190}" x2="${lx}" y2="${ly + 40}" stroke="${GOLD}" stroke-width="4"/>`;
});

// 6 — Les orpailleurs clandestins viennent du Brésil
maps['m6-orpailleurs'] = () => close((p) => {
  const arrow = (a, b, c) => {
    const [x0, y0] = p(a), [x1, y1] = p(b), [xc, yc] = p(c);
    return `<path d="M${x0} ${y0} Q${xc} ${yc} ${x1} ${y1}" fill="none" stroke="${RED}" stroke-width="13" stroke-linecap="round" marker-end="url(#arr)" filter="url(#glow)"/>`;
  };
  return arrow([-50.6, 3.2], [-52.5, 3.9], [-51.4, 4.2]) + arrow([-51.3, 1.75], [-53.0, 3.0], [-52.0, 2.9])
    + arrow([-52.6, 1.3], [-53.7, 2.9], [-53.6, 1.9]) + label(p, [-53.3, 4.6], 'GUYANE', 56, 'gold');
});

// 7 — Le Guyana
maps['m7-guyana'] = () => {
  const p = projFor([[-63, 0.5], [-50, 9.5]], [[40, 260], [W - 40, 1120]]);
  const path = d3.geoPath(p);
  return svgOpen() + base(path)
    + `<path d="${path(GUYANA)}" fill="${CYAN}" fill-opacity=".85" stroke="#fff" stroke-width="3" filter="url(#glow)"/>`
    + `<path d="${path(guyane)}" fill="${GOLD}" stroke="#fff" stroke-width="3"/>`
    + label(p, [-59, 5.2], 'GUYANA', 64) + label(p, [-55.9, 4.2], 'SURINAME', 26, 'dim')
    + label(p, [-52.2, 6.3], 'GUYANE', 40, 'gold') + label(p, [-55, 1.2], 'BRÉSIL', 42, 'dim')
    + `</svg>`;
};

// 8 — La Guyane, contour or (la « recette »)
maps['m8-guyane-contour'] = () => close((p) => label(p, [-53.1, 3.9], 'GUYANE', 66, 'gold'), { neighbours: false });

// 9 — La Guyane et le Portugal à la même échelle
maps['m9-portugal'] = () => {
  const scale = 7400;
  const mk = (f, tx) => d3.geoPath(d3.geoAzimuthalEqualArea().rotate(d3.geoCentroid(f).map((v) => -v)).scale(scale).translate([tx, 690]));
  return svgOpen()
    + `<path d="${mk(guyane, 300)(guyane)}" fill="${GOLD}" stroke="#fff" stroke-width="3" filter="url(#glow)"/>`
    + `<path d="${mk(portugal, 790)(portugal)}" fill="#35557f" stroke="#fff" stroke-width="3"/>`
    + `<text class="lab gold" x="290" y="1090" style="font-size:46px">GUYANE</text>`
    + `<text class="lab" x="800" y="1090" style="font-size:46px">PORTUGAL</text>`
    + `<text class="lab dim" x="540" y="250" style="font-size:38px">À LA MÊME ÉCHELLE</text>`
    + `</svg>`;
};

// 10 — La Guyane pleine d'or (chute)
maps['m10-guyane-or'] = () => close(() => '', { neighbours: false, fill: GOLD, stroke: '#fff' });

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  for (const [name, fn] of Object.entries(maps)) {
    await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${fn()}</body></html>`);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(OUT, `${name}.png`) });
    console.log('✓', name);
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
