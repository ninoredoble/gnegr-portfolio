// Builds the land below the hero from the hero's own art (KIRIGAMI, MIT © 2026 Famanias): its
// river carries on down the page, past the same houses, pines, bamboo and terraces.
//   node scripts/build-paper-land.mjs
//
// Writes the drawings to public/img/paper/ (each is an <img>, so the browser paints it once),
// and src/data/river.json with the boat's route along each bend.
import { readFileSync, writeFileSync } from 'node:fs';

const scene = readFileSync('src/kirigami/scene.html', 'utf8');
const mindanao = readFileSync('public/kirigami/mindanao.js', 'utf8');

/* ---------- pieces cut from the hero ---------- */

const clean = (s) =>
  s
    .replace(/ role="button"| tabindex="-?\d+"| aria-[a-z]+="[^"]*"| class="[^"]*"| id="(?!clip|grad)[^"]*"/g, '')
    .replace(/<g style="transition:opacity[^"]*opacity:0">[\s\S]*?<\/g>/g, '')
    .replace(/ style="transition:[^"]*"/g, '');

/** The whole <g> that starts at `from`. */
function group(src, from) {
  const re = /<g[\s>]|<\/g>/g;
  re.lastIndex = from;
  let depth = 0;
  for (let m; (m = re.exec(src)); ) {
    depth += m[0] === '</g>' ? -1 : 1;
    if (!depth) return src.slice(from, re.lastIndex);
  }
  throw new Error('unclosed group');
}
const byId = (id) => {
  const at = scene.indexOf(`<g id="${id}"`);
  if (at < 0) throw new Error(`${id} not found`);
  return group(scene, at);
};
/** The direct <g> children of a group. */
function children(g) {
  const out = [];
  let i = g.indexOf('>') + 1;
  while (g.startsWith('<g', i)) {
    const c = group(g, i);
    out.push(c);
    i += c.length;
  }
  return out;
}
const pines = children(children(byId('kirigami-mid-trees'))[0]);
// [piece, its box in the hero: x, y, w, h]
const PINE = [
  [453, 251, 49, 126], [426, 291, 61, 162], [460, 331, 53, 142], [464, 364, 59, 156], [520, 403, 45, 116], [600, 543, 53, 128], [602, 583, 61, 150],
  [664, 620, 47, 112], [526, 1148, 51, 130], [506, 1184, 63, 166], [480, 1223, 69, 182], [482, 1273, 65, 168], [496, 1317, 57, 148],
].map(([y, x, w, h]) => ({ x, y, w, h: h - 4 }));
const HOUSE = {
  upper: { x: 1005, y: 429, w: 71, h: 58 },
  'mid-left': { x: 946, y: 488, w: 82, h: 67 },
  terraces: { x: 1086, y: 460, w: 90, h: 74 },
  'lower-right': { x: 1096, y: 548, w: 84, h: 69 },
  main: { x: 926, y: 569, w: 104, h: 85 },
};
const BAMBOO = { x: 895, y: 384, w: 130, h: 138 };
const TERRACES = { x: 1051, y: 321, w: 507, h: 272 };

const parts = {};
pines.forEach((p, i) => (parts[`pine${i}`] = { art: clean(p), ...PINE[i] }));
for (const [k, b] of Object.entries(HOUSE)) parts[`house-${k}`] = { art: clean(byId(`house-${k}`)), ...b };
{
  // The bamboo has no name in the scene: it's the first group drawn after the terraces.
  const from = scene.indexOf(byId('kirigami-terraces')) + byId('kirigami-terraces').length;
  parts.bamboo = { art: clean(group(scene, scene.indexOf('<g', from))), ...BAMBOO };
}
parts.terraces = { art: clean(byId('kirigami-terraces')), ...TERRACES };
{
  const strings = mindanao.slice(mindanao.indexOf('function palm'), mindanao.indexOf('var vinta'));
  const art = [...strings.matchAll(/'([^']*)'/g)].map((m) => m[1]).join('').replace(/^[\s\S]*?(?=<path fill)/, '');
  const SH = '#4D2926" opacity="0.28';
  const flat = art.replace(/<path fill="" transform/, `<path fill="${SH}" transform`).replace(/<\/g><\/g><\/g>$/, '</g>');
  parts.palm = { art: flat, x: -40, y: -170, w: 124, h: 170 };
}

/** Stands a piece on the ground at (x, y), with its height set in drawing units. */
const used = new Set();
const put = (name, x, y, h, flip = false) => {
  const p = parts[name];
  if (!p) throw new Error(`no piece ${name}`);
  used.add(name);
  const s = h / p.h;
  return `<use href="#${name}" transform="translate(${x} ${y}) scale(${(flip ? -s : s).toFixed(4)} ${s.toFixed(4)}) translate(${-(p.x + p.w / 2)} ${-(p.y + p.h)})"/>`;
};

/* ---------- paper ---------- */

let seed = 11;
const reseed = (n) => (seed = n);
const rand = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
const f = (n) => +n.toFixed(1);

const SHADOW = [[5.9, 9, 0.05], [3.2, 5.1, 0.1], [1.5, 2.4, 0.16]];
/** A sheet of paper with the hero's stacked shadow and a light cut edge. */
const sheet = (d, fill, { tint = '#4E5B3C', edge, up = false } = {}) =>
  SHADOW.map(([x, y, o]) => `<path d="${d}" fill="${tint}" opacity="${o}" transform="translate(${x} ${up ? -y : y})"/>`).join('') +
  `<path d="${d}" fill="${fill}"${edge ? ` stroke="${edge}" stroke-width="1.6"` : ''}/>`;

/** Smooth curve through points (Catmull-Rom). */
const curve = (pts, move = true) => {
  let d = move ? `M${f(pts[0][0])} ${f(pts[0][1])}` : `L${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d;
};
/** Even samples along the curve. */
function sample(pts, n) {
  const at = (t) => {
    const k = Math.min(pts.length - 2, Math.floor(t));
    const u = t - k;
    const [p0, p1, p2, p3] = [pts[k - 1] ?? pts[k], pts[k], pts[k + 1], pts[k + 2] ?? pts[k + 1]];
    const g = (i) => 0.5 * (2 * p1[i] + (p2[i] - p0[i]) * u + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * u * u + (3 * p1[i] - p0[i] - 3 * p2[i] + p3[i]) * u ** 3);
    return [g(0), g(1)];
  };
  const fine = Array.from({ length: 401 }, (_, i) => at((i / 400) * (pts.length - 1)));
  const len = [0];
  for (let i = 1; i < fine.length; i++) len.push(len[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]));
  return Array.from({ length: n + 1 }, (_, i) => {
    const want = (i / n) * len.at(-1);
    let k = len.findIndex((l) => l >= want);
    if (k < 1) k = 1;
    const u = (want - len[k - 1]) / (len[k] - len[k - 1] || 1);
    return [fine[k - 1][0] + (fine[k][0] - fine[k - 1][0]) * u, fine[k - 1][1] + (fine[k][1] - fine[k - 1][1]) * u];
  });
}
/** A river-shaped ribbon. The width breathes, and narrows where the river runs across the view. */
function ribbon(line, width, wobble, shift = 0) {
  const s = sample(line, 26);
  const [L, R] = [[], []];
  const ph = rand() * 6;
  s.forEach(([x, y], i) => {
    const a = s[Math.max(0, i - 1)];
    const b = s[Math.min(s.length - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / l;
    const ny = (b[0] - a[0]) / l;
    const w0 = typeof width === 'function' ? width(i / 26) : width;
    const w = (w0 * (0.62 + 0.38 * Math.abs(nx))) / 2;
    const j = (k) => 1 + wobble * Math.sin(i * 0.9 + ph + k) + wobble * 0.6 * Math.sin(i * 1.9 + ph * 2 + k);
    L.push([x + nx * w * j(0) + shift, y + ny * w * j(0)]);
    R.push([x - nx * w * j(2) + shift, y - ny * w * j(2)]);
  });
  return curve(L) + curve(R.reverse(), false) + 'Z';
}

let clipN = 0;
/** A hole cut in the sheet above: you see the layer below, with the upper sheet's shadow on it. */
const hole = (d, fill, { tint = '#263B34', edge } = {}) => {
  const id = `c${clipN++}`;
  return (
    `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><path d="${d}" fill="${fill}"/>` +
    [[10, 15, 0.09], [5.5, 8.6, 0.13], [2.5, 4, 0.2]].map(([x, y, o]) => `<path d="M-400-400H2200V1800H-400Z${d}" fill="${tint}" fill-rule="evenodd" opacity="${o}" transform="translate(${x} ${y})"/>`).join('') +
    `</g>` +
    (edge ? `<path d="${d}" fill="none" stroke="${edge}" stroke-width="2"/>` : '')
  );
};
/** The river: two steps of bank, then water that gets deeper toward the middle. */
function river(line, w, { banks = ['#C7CEA7', '#B4C7B9'], ground = '#DEDEB8' } = {}) {
  const k = (m) => (typeof w === 'function' ? (t) => w(t) * m : w * m);
  void ground;
  let s =
    hole(ribbon(line, k(1.62), 0.1), banks[0], { edge: '#F5F4DA' }) +
    hole(ribbon(line, k(1.26), 0.08), banks[1], { edge: '#E4E9CB' }) +
    hole(ribbon(line, k(1), 0.05), '#9FC1BE', { edge: '#DCE6DF', tint: '#1E4345' }) +
    hole(ribbon(line, k(0.76), 0.09), '#82B1AE', { tint: '#1A3B3D' }) +
    hole(ribbon(line, k(0.52), 0.12), '#689F9E', { tint: '#163537' }) +
    hole(ribbon(line, k(0.28), 0.18), '#528D8E', { tint: '#163537' });
  const pts = sample(line, 60);
  const wAt = (i) => (typeof w === 'function' ? w(i / 60) : w);
  for (let r = 0; r < 4; r++) {
    const off = (r - 1.5) * 0.17;
    const run = pts.map(([x, y], i) => {
      const a = pts[Math.max(0, i - 1)];
      const b = pts[Math.min(60, i + 1)];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [x - ((b[1] - a[1]) / l) * wAt(i) * off, y + ((b[0] - a[0]) / l) * wAt(i) * off * 0.66];
    });
    s += `<path d="${curve(run.filter((_, i) => i % 3 === 0))}" fill="none" stroke="${r % 2 ? '#D2E4E0' : '#BBE0DC'}" stroke-width="${r % 2 ? 2.4 : 1.8}" stroke-linecap="round" stroke-dasharray="${['34 150 14 210', '58 190 20 130', '26 120 40 260', '16 170 48 150'][r]}" opacity=".7"/>`;
  }
  return s;
}
const stone = (x, y, r, c = '#B8AD97') =>
  `<ellipse cx="${x + 3}" cy="${y + 4}" rx="${r}" ry="${r * 0.55}" fill="#3B3226" opacity=".2"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.55}" fill="${c}"/><ellipse cx="${x - r * 0.3}" cy="${y - r * 0.18}" rx="${r * 0.45}" ry="${r * 0.18}" fill="#D9D0BC" opacity=".85"/>`;
function reeds(x, y, n, h) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const bx = x + (i - n / 2) * 5 + rand() * 3;
    const hh = h * (0.6 + rand() * 0.5);
    const lean = (rand() - 0.5) * 18;
    s += `<path d="M${f(bx - 2)} ${y}Q${f(bx + lean * 0.4)} ${f(y - hh * 0.6)} ${f(bx + lean)} ${f(y - hh)}Q${f(bx + lean * 0.5)} ${f(y - hh * 0.55)} ${f(bx + 2)} ${y}Z" fill="${['#56684A', '#778764', '#3E4F37'][i % 3]}"/>`;
    if (i % 3 === 1) s += `<ellipse cx="${f(bx + lean)}" cy="${f(y - hh - 6)}" rx="3.2" ry="8.4" fill="#816247" transform="rotate(${f(lean)} ${f(bx + lean)} ${f(y - hh - 6)})"/>`;
  }
  return s;
}
/** Low rolling hills behind the valley. */
function hills(y0, amp, step, bottom, W, from = -60) {
  let d = `M${from} ${bottom}L${from} ${y0}`;
  let x = from;
  while (x < W + 60) {
    const w = step * (0.7 + rand() * 0.6);
    d += `Q${f(x + w / 2)} ${f(y0 - amp * (0.4 + rand()))} ${f(x + w)} ${f(y0 + (rand() - 0.5) * 8)}`;
    x += w;
  }
  return d + `L${W + 80} ${bottom}Z`;
}
/** A field's edge: a big soft sheet lying on the ground, for terraces and paddies. */
const field = (cx, cy, rx, ry, fill, edge) => {
  const n = 9;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const j = 0.86 + rand() * 0.28;
    return [cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j];
  });
  const loop = [...pts, pts[0], pts[1]];
  return sheet(curve(loop.slice(0, n + 1)) + 'Z', fill, { edge });
};
/** A rice paddy: a sheet on the ground with its rows of seedlings. */
const paddy = (cx, cy, rx, ry, fill = '#E4E9CB') => {
  const d = field(cx, cy, rx, ry, fill, '#F5F4DA');
  const shape = d.match(/<path d="([^"]+)" fill="[^"]+" stroke/)[1];
  const id = `p${clipN++}`;
  let rows = '';
  for (let y = cy - ry * 1.1; y < cy + ry * 1.1; y += 9) rows += `<path d="M${f(cx - rx * 1.2)} ${f(y)}Q${cx} ${f(y + 7)} ${f(cx + rx * 1.2)} ${f(y - 3)}" stroke="#9EB084" stroke-width="3" stroke-dasharray="2.4 8" stroke-linecap="round" fill="none"/>`;
  return `${d}<clipPath id="${id}"><path d="${shape}"/></clipPath><g clip-path="url(#${id})">${rows}</g>`;
};
/** A footpath, as in the hero's village. */
const path = (pts, w = 14) => `<path d="${curve(pts)}" fill="none" stroke="#C9B998" stroke-width="${w + 4}" stroke-linecap="round" opacity=".8"/><path d="${curve(pts)}" fill="none" stroke="#EFE4CE" stroke-width="${w}" stroke-linecap="round"/>`;
/** The torn end of a sheet. */
function tear(W, y, seedN) {
  reseed(seedN);
  let d = '';
  for (let x = W + 40; x > -40; x -= 12 + rand() * 24) d += `L${f(x)} ${f(y + (rand() - 0.5) * 13 + Math.sin(x / 190) * 7)}`;
  return d;
}

const write = (name, w, h, body) => {
  const defs = [...used].map((n) => `<g id="${n}">${parts[n].art}</g>`).join('');
  used.clear();
  clipN = 0;
  const out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"${name === 'hillside-s' ? ' preserveAspectRatio="none"' : ''}><!-- Pieces from KIRIGAMI by Famanias (openlanding.page), MIT License. --><defs>${defs}</defs>${body}</svg>\n`;
  writeFileSync(`public/img/paper/${name}.svg`, out.replace(/(\d+\.\d{2})\d+/g, '$1'));
  console.log(name, (out.length / 1024).toFixed(0) + ' KB');
};

/* ---------- the drawings ---------- */

const A = '#DEDEB8'; // the first field, Kivora's
const B = '#D3D9B2';
const C = '#C7CEA7';
const D = '#D5DAB4';
export const GROUNDS = { A, B, C, D };
const routes = {};
const route = (name, line, w, h, from = 0, to = 1) => {
  const p = sample(line, 200);
  const pick = Array.from({ length: 13 }, (_, i) => p[Math.round((from + ((to - from) * i) / 12) * 200)]);
  routes[name] = pick.map(([x, y]) => [+((x / w) * 100).toFixed(2), +((y / h) * 100).toFixed(2)]);
};

function valley(W, H, small) {
  reseed(23);
  const g = small ? 250 : 236; // where the ground starts
  let s = '';
  s += sheet(hills(g - 26, 104, small ? 330 : 430, H, W), '#C3CDB4', { up: true });
  s += sheet(hills(g + 4, 82, small ? 260 : 330, H, W), '#A4B48C', { up: true });
  if (!small) s += `<g transform="translate(1032 ${g - 168}) scale(1.16) translate(-1051 -321)">${parts.terraces.art}</g>`;
  else s += `<g transform="translate(432 ${g - 150}) scale(.98) translate(-1051 -321)">${parts.terraces.art}</g>`;
  // forest along the back
  const back = small ? [[24, 1.02], [70, 0.8], [112, 1.16], [156, 0.9], [204, 0.7], [350, 0.62], [388, 0.8]] : [[30, 1], [74, 0.78], [116, 1.18], [160, 0.94], [206, 1.1], [250, 0.74], [330, 0.62], [560, 0.6], [600, 0.82], [642, 0.66], [930, 0.72], [966, 0.92], [1004, 0.68]];
  back.forEach(([x, k], i) => (s += put(`pine${[1, 3, 10, 6, 11, 9, 2, 12][i % 8]}`, x, g + 26 + (i % 3) * 5, 118 * k, i % 2 === 1)));
  // the ground, with the river coming down through it
  const top = small ? [[-40, g + 14], [120, g + 2], [270, g + 20], [430, g + 6], [620, g + 26], [840, g + 40]] : [[-40, g + 16], [220, g], [520, g + 18], [800, g + 4], [1080, g + 24], [1340, g + 44], [1660, g + 60]];
  const ground = curve(top) + `L${W + 40} ${H + 20}L-40 ${H + 20}Z`;
  s += sheet(ground, A, { edge: '#F5F4DA', up: true });
  const line = small
    ? [[330, g - 30], [322, g + 24], [262, g + 74], [214, g + 134], [330, g + 204], [590, g + 262], [880, g + 330]]
    : [[850, g - 40], [836, g + 22], [728, g + 62], [604, g + 112], [680, g + 176], [980, g + 218], [1330, g + 250], [1700, g + 306]];
  if (small) s += paddy(120, g + 96, 96, 34) + path([[566, g + 74], [600, g + 110], [610, g + 178], [500, g + 206]]);
  else s += paddy(330, g + 74, 150, 32) + path([[1118, g + 66], [1080, g + 102], [1140, g + 158], [1010, g + 184]]) + path([[1232, g + 92], [1190, g + 128], [1140, g + 158]]) + path([[1370, g + 128], [1270, g + 150], [1140, g + 158]]);
  s += `<clipPath id="land"><path d="${ground}"/></clipPath><g clip-path="url(#land)">${river(line, (t) => (small ? 20 + 114 * t : 20 + 124 * t))}</g>`;
  route(small ? 'valley-s' : 'valley', line, W, H, 0.42, 1);
  if (small) {
    s += put('house-upper', 566, g + 74, 62) + put('house-terraces', 668, g + 96, 78) + put('house-mid-left', 470, g + 112, 74) + put('house-main', 610, g + 176, 92);
    s += put('palm', 470, g + 160, 150) + put('palm', 748, g + 170, 176, true);
    s += put('pine2', 60, g + 170, 150) + put('pine9', 108, g + 196, 172) + put('pine4', 26, g + 210, 118) + reeds(150, g + 262, 10, 52);
  } else {
    s += put('house-upper', 1118, g + 66, 58) + put('house-terraces', 1232, g + 92, 78) + put('house-mid-left', 1030, g + 104, 72) + put('house-lower-right', 1370, g + 128, 80) + put('house-main', 1140, g + 160, 96);
    s += put('bamboo', 960, g + 66, 122) + put('palm', 984, g + 168, 158) + put('palm', 1300, g + 176, 190, true) + put('palm', 1478, g + 190, 150);
    s += put('pine1', 86, g + 150, 160) + put('pine10', 140, g + 186, 190) + put('pine4', 190, g + 170, 118) + put('pine8', 40, g + 206, 140) + put('pine2', 510, g + 82, 74) + put('pine0', 470, g + 96, 80);
    s += reeds(500, g + 196, 11, 56) + reeds(1180, g + 324, 9, 48);
  }
  write(small ? 'valley-s' : 'valley', W, H, s);
}

function bend(name, W, H, line, w, above, below, deco, under = () => '') {
  reseed(name.length * 7 + W);
  const small = W < 1000;
  let s = `<rect width="${W}" height="${H}" fill="${below}"/>`;
  const mid = sample(line, 16);
  const flat = [...mid].sort((a, b) => a[0] - b[0]);
  s += `<path d="M-60 -20L-60 ${f(flat[0][1])}${curve(flat, false)}L${W + 60} -20Z" fill="${above}"/>`;
  s += under();
  s += river(line, w);
  s += deco();
  route(name, line, W, H, 0.05, 0.95);
  void small;
  write(name, W, H, s);
}

valley(1600, 600, false);
valley(800, 640, true);

bend('bend-1', 1600, 470, [[1700, 96], [1460, 104], [1210, 168], [960, 236], [690, 226], [420, 262], [170, 344], [-110, 372]], 128, A, B, () =>
  put('pine10', 92, 186, 176) + put('pine1', 150, 214, 200) + put('pine4', 206, 206, 124) + put('house-main', 356, 190, 92) + put('palm', 452, 178, 164) + put('bamboo', 580, 150, 118) +
  reeds(760, 172, 10, 50) + stone(1090, 96, 15) + put('pine12', 1050, 392, 120) + put('pine9', 1100, 414, 158) + put('pine3', 1156, 404, 112) + put('house-terraces', 1290, 350, 84) + put('palm', 1396, 384, 178, true) + put('palm', 1500, 372, 140) + reeds(620, 372, 9, 46) + stone(560, 380, 17) + stone(592, 390, 11, '#A99E87'),
  () => paddy(760, 80, 170, 34) + path([[356, 190], [300, 214], [262, 250]]) + path([[1290, 350], [1240, 330], [1190, 262]]) + paddy(1330, 428, 150, 26, '#DCE3BF'),
);
bend('bend-1-s', 800, 470, [[900, 84], [700, 110], [520, 200], [330, 246], [150, 330], [-110, 360]], 118, A, B, () =>
  put('pine10', 50, 206, 166) + put('pine1', 104, 230, 186) + put('house-main', 226, 168, 88) + put('palm', 330, 150, 150) + put('pine9', 560, 420, 150) + put('pine3', 612, 408, 108) + put('palm', 730, 384, 180, true) + reeds(420, 392, 9, 48) + stone(340, 410, 16),
);
bend('bend-2', 1600, 470, [[-110, 88], [150, 104], [400, 184], [660, 244], [930, 226], [1190, 252], [1430, 344], [1710, 380]], 128, B, C, () =>
  put('palm', 1130, 176, 176) + put('palm', 1206, 158, 138, true) + put('house-mid-left', 1310, 188, 82) + put('pine11', 1430, 214, 172) + put('pine2', 1486, 236, 196) + put('pine0', 1540, 222, 130) + reeds(700, 172, 10, 52) + stone(560, 92, 16) + stone(592, 100, 10, '#A99E87') +
  put('bamboo', 236, 376, 150) + put('house-upper', 398, 372, 74) + put('pine5', 90, 392, 140) + put('pine7', 138, 412, 112) + reeds(900, 366, 10, 50) + stone(1010, 392, 18),
  () => paddy(900, 92, 170, 36, '#DCE3BF') + path([[1310, 188], [1260, 210], [1220, 250]]) + paddy(640, 402, 140, 30, '#D5DAB4') + path([[398, 372], [440, 330], [470, 280]]),
);
bend('bend-2-s', 800, 470, [[-110, 84], [110, 112], [290, 208], [480, 246], [650, 330], [910, 366]], 118, B, C, () =>
  put('palm', 470, 150, 160) + put('house-mid-left', 580, 176, 82) + put('pine11', 690, 214, 168) + put('pine2', 744, 236, 190) + put('bamboo', 120, 394, 150) + put('house-upper', 262, 402, 74) + reeds(420, 398, 9, 48) + stone(500, 414, 16),
);
bend('bend-3', 1600, 470, [[1700, 92], [1430, 112], [1200, 196], [930, 238], [650, 214], [400, 272], [160, 350], [-110, 372]], 128, C, D, () =>
  put('pine6', 110, 196, 170) + put('pine10', 168, 222, 204) + put('pine12', 226, 206, 136) + put('pine5', 330, 186, 128) + put('bamboo', 470, 168, 140) + reeds(860, 168, 10, 52) + stone(980, 118, 16) +
  put('palm', 1240, 392, 186) + put('palm', 1310, 372, 142, true) + put('house-lower-right', 1090, 380, 86) + put('pine8', 1440, 398, 150) + put('pine4', 1492, 410, 112) + reeds(700, 366, 9, 46) + stone(600, 388, 17) + stone(632, 398, 11, '#A99E87'),
  () => paddy(700, 92, 170, 34, '#D5DAB4') + path([[1090, 380], [1050, 330], [1010, 270]]) + paddy(880, 416, 120, 26, '#E4E9CB'),
);
bend('bend-3-s', 800, 470, [[900, 84], [690, 116], [510, 206], [330, 244], [140, 334], [-110, 362]], 118, C, D, () =>
  put('pine6', 48, 196, 160) + put('pine10', 104, 222, 192) + put('bamboo', 250, 156, 136) + put('palm', 640, 408, 180) + put('house-lower-right', 520, 404, 84) + put('pine8', 746, 414, 140) + reeds(400, 396, 9, 48) + stone(310, 414, 16),
);

/** A field's torn end, lying over the cream page: the last one on the trail, and a case study's. */
for (const [n, W, tone] of [['torn', 1600, D], ['torn-s', 800, D], ['torn-a', 1600, A], ['torn-a-s', 800, A]]) {
  const d = `M-40 -20L${W + 40} -20L${W + 40} 34${tear(W, 40, tone === A ? 53 : 41)}Z`;
  write(n, W, 80, sheet(d, tone, { tint: '#3E2C20', edge: '#F5F4DA' }));
}

/** The skyline a case study's scene stands in front of. Below it the page is plain ground. */
for (const [n, W, H, g, small] of [['skyline', 1600, 240, 172, false], ['skyline-s', 800, 220, 150, true]]) {
  reseed(small ? 19 : 31);
  let s = sheet(hills(g - 20, small ? 74 : 92, small ? 300 : 400, H, W), '#C3CDB4', { up: true }) + sheet(hills(g + 6, small ? 60 : 74, small ? 240 : 320, H, W), '#A4B48C', { up: true });
  (small ? [[22, 0.9], [62, 1.2], [104, 0.84], [700, 0.8], [742, 1.14], [782, 0.9]] : [[26, 0.96], [72, 1.24], [120, 0.86], [168, 1.06], [520, 0.62], [556, 0.8], [596, 0.6], [1470, 0.8], [1514, 1.16], [1560, 0.92]]).forEach(([x, k], i) => (s += put(`pine${[1, 3, 10, 6, 11, 9, 2, 12][i % 8]}`, x, g + 30 + (i % 3) * 5, 124 * k, i % 2 === 1)));
  const top = Array.from({ length: 6 }, (_, i) => [-40 + ((W + 80) * i) / 5, g + 14 + Math.sin(i * 1.9) * 12]);
  s += sheet(`${curve(top)}L${W + 40} ${H + 30}L-40 ${H + 30}Z`, A, { edge: '#F5F4DA', up: true });
  write(n, W, H, s);
}

/** The Lab's hillside: terraces stepping down toward you, one step for each row of scenes. */
function hillside(name, W, H, rows, small) {
  reseed(small ? 77 : 61);
  const tones = ['#B4C3A0', '#C3CDA4', '#CFD6AF', '#DADDB6', '#DEDEB8'];
  let s = sheet(hills(rows[0] - 46, small ? 96 : 120, small ? 340 : 470, H, W), '#C3CDB4', { up: true });
  s += sheet(hills(rows[0] - 14, small ? 70 : 84, small ? 270 : 350, H, W), '#A4B48C', { up: true });
  const trees = small ? [[20, 0.9], [62, 1.15], [104, 0.8], [690, 0.8], [734, 1.1], [776, 0.86]] : [[24, 0.9], [68, 1.16], [112, 0.82], [156, 1], [610, 0.62], [648, 0.8], [1420, 0.76], [1462, 1.08], [1506, 0.86], [1550, 1.2], [1590, 0.8]];
  trees.forEach(([x, k], i) => (s += put(`pine${[1, 3, 10, 6, 11, 9, 2, 12][i % 8]}`, x, rows[0] + 24, 124 * k, i % 2 === 1)));
  rows.forEach((y, r) => {
    const n = small ? 4 : 6;
    const pts = Array.from({ length: n + 1 }, (_, i) => [-40 + ((W + 80) * i) / n, y + Math.sin(i * 1.7 + r * 1.3) * (small ? 9 : 13)]);
    s += sheet(curve(pts) + `L${W + 40} ${H + 20}L-40 ${H + 20}Z`, tones[Math.min(r + (small ? 0 : 1), 4)], { edge: '#F1F2D6', up: true });
    // two thin contour lines, as on the hero's terraces
    for (const k of [16, 30]) s += `<path d="${curve(pts.map(([x, yy]) => [x, yy + k]))}" fill="none" stroke="#fff" opacity=".22" stroke-width="2"/>`;
  });
  write(name, W, H, s);
}
hillside('hillside', 1600, 760, [230, 470, 700], false);
hillside('hillside-s', 800, 2000, [210, 660, 1110, 1560], true);

writeFileSync('src/data/river.json', JSON.stringify(routes, null, 1) + '\n');
