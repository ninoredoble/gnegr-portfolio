// Builds the land below the hero from the hero's own art (KIRIGAMI, MIT © 2026 Famanias): its
// river carries on down the page, with one small moment on it between each pair of projects.
//   node scripts/build-paper-land.mjs
//
// Writes the drawings to public/img/paper/ (each is an <img>, so the browser paints it once), the
// moments to src/components/moments/ (inline, because parts of them move), and src/data/river.json
// with where each moment stands and the route of whatever sails past it.
import { mkdirSync, writeFileSync } from 'node:fs';
import { parts } from './pieces.mjs';
import { moments } from './moments.mjs';

const MOMENTS = moments();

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

const place = {};
/**
 * One gap between two projects: the ground on both sides, the river, a little planting and one
 * small moment (scripts/moments.mjs). `at` is the moment's middle, its ground line and its scale.
 */
function bend(name, W, H, line, w, above, below, { moment, at, foot = 1, under = () => '', deco }) {
  reseed(name.length * 7 + W);
  let s = `<rect width="${W}" height="${H}" fill="${below}"/>`;
  const flat = sample(line, 16).sort((a, b) => a[0] - b[0]);
  s += `<path d="M-60 -20L-60 ${f(flat[0][1])}${curve(flat, false)}L${W + 60} -20Z" fill="${above}"/>`;
  s += under() + river(line, w) + deco();
  route(name, line, W, H, 0.05, 0.95);
  if (moment) {
    const [x, y, k] = at;
    const m = MOMENTS[moment];
    place[name] = [+(((x - (m.w * k) / 2) / W) * 100).toFixed(2), +(((y - m.h * k * foot) / H) * 100).toFixed(2), +(((m.w * k) / W) * 100).toFixed(2)];
  }
  write(name, W, H, s);
}
/** Water lilies. */
const lily = (x, y, k, flower) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="3" cy="5" rx="21" ry="8" fill="#163537" opacity=".24"/><path d="M0 0L18 -4.6A21 8 0 1 0 20 3Z" fill="#6E8262"/><path d="M0 0L-19 3.400A21 8 0 0 0 20 3Z" fill="#56684A"/>` +
  (flower ? '<path d="M0 -2C-12 -4 -14 -11 -12 -13C-7 -12 -4 -9 0 -2C-6 -9 -5 -16 0 -19C5 -16 6 -9 0 -2C4 -9 7 -12 12 -13C14 -11 12 -4 0 -2Z" fill="#F6CBC6"/><path d="M0 -2C-6 -9 -5 -16 0 -19C5 -16 6 -9 0 -2Z" fill="#FDF6EB"/>' : '') + '</g>';
/** A low, leafy bush cut from two sheets. */
const bush = (x, y, k, tone = '#6E8262', dark = '#56684A') => {
  const d = 'M-40 0C-46 -14 -34 -24 -24 -22C-22 -36 -4 -42 6 -32C16 -42 34 -36 34 -22C46 -20 48 -6 42 0Z';
  return `<g transform="translate(${x} ${y}) scale(${k})">${sheet(d, tone, { tint: '#3E2C20' })}<path d="M42 0C48 -6 46 -20 34 -22C34 -36 16 -42 6 -32C18 -26 16 -14 8 -10C16 -8 16 -2 12 0Z" fill="${dark}"/><path d="M-28 -6C-26 -12 -20 -14 -14 -13M-10 -22C-6 -27 0 -28 5 -26" fill="none" stroke="#DCE3BF" stroke-width="1.6" stroke-linecap="round" opacity=".6"/></g>`;
};

valley(1600, 600, false);
valley(800, 640, true);

const pool = (lo, hi, c, r) => (t) => lo + (hi - lo) * Math.exp(-(((t - c) / r) ** 2));

// Home, 1: a carabao having its bath.
bend('carabao', 1600, 320, [[1720, 86], [1500, 94], [1240, 130], [940, 176], [620, 188], [260, 226], [-110, 244]], pool(96, 196, 0.48, 0.22), A, B, {
  moment: 'carabao', at: [936, 250, 0.98],
  deco: () => put('palm', 300, 158, 150) + bush(372, 164, 0.8) + reeds(660, 116, 9, 42) + stone(1190, 218, 16) + stone(1222, 226, 10, '#A99E87') + bush(1440, 208, 1) + put('pine9', 1506, 246, 150) + put('pine3', 1550, 258, 112),
});
bend('carabao-s', 800, 340, [[900, 88], [700, 102], [520, 156], [380, 190], [170, 232], [-110, 254]], pool(100, 210, 0.52, 0.24), A, B, {
  moment: 'carabao', at: [420, 268, 1.16],
  deco: () => put('palm', 110, 160, 140) + bush(172, 164, 0.8) + reeds(690, 214, 9, 44) + bush(738, 226, 0.9),
});
// Home, 2: children on a raft. The raft is what sails, so the banks stay quiet.
bend('raft', 1600, 320, [[-110, 90], [170, 102], [450, 144], [760, 190], [1080, 188], [1380, 218], [1710, 240]], 118, B, C, {
  deco: () => put('bamboo', 206, 286, 168) + put('bamboo', 286, 300, 122) + bush(352, 300, 0.8, '#778764') + lily(640, 142, 1, true) + lily(690, 152, 0.8, false) + lily(1180, 234, 1, false) + lily(1226, 244, 1.1, true) + reeds(980, 116, 10, 46) + bush(1330, 128, 1.05) + stone(1254, 134, 15),
});
bend('raft-s', 800, 340, [[-110, 92], [110, 112], [300, 174], [500, 202], [660, 230], [910, 256]], 122, B, C, {
  deco: () => put('bamboo', 92, 316, 164) + bush(150, 320, 0.8, '#778764') + lily(250, 122, 1, true) + lily(620, 286, 1, true) + lily(668, 294, 0.8, false) + bush(660, 128, 1) + stone(590, 132, 14),
});
// Home, 3: the net, and the one that got away.
bend('net', 1600, 320, [[1720, 86], [1400, 96], [1050, 134], [680, 178], [380, 186], [120, 226], [-120, 240]], pool(98, 190, 0.62, 0.26), C, D, {
  moment: 'net', at: [666, 266, 0.98],
  deco: () => put('pine6', 90, 150, 132) + put('pine10', 136, 168, 158) + put('pine12', 182, 160, 104) + stone(300, 124, 15) + reeds(344, 118, 9, 44) + bush(1190, 218, 1.05) + reeds(1106, 232, 10, 46) + stone(1276, 222, 14),
});
bend('net-s', 800, 340, [[900, 90], [690, 108], [520, 162], [360, 190], [160, 230], [-110, 252]], pool(104, 210, 0.52, 0.28), C, D, {
  moment: 'net', at: [410, 282, 1.12],
  deco: () => put('pine6', 40, 154, 128) + put('pine10', 84, 170, 150) + bush(716, 262, 1) + reeds(654, 274, 9, 42),
});
// Lab, 1: one cloud, one field, one scarecrow. Ducks go by.
bend('rain', 1600, 330, [[1720, 172], [1420, 196], [1080, 240], [720, 270], [400, 262], [140, 212], [-120, 186]], 92, A, B, {
  moment: 'rain', at: [630, 224, 0.72],
  under: () => paddy(330, 140, 120, 25) + paddy(940, 142, 140, 27),
  deco: () => bush(176, 138, 0.9) + stone(1130, 160, 15) + stone(1160, 168, 10, '#A99E87') + reeds(1330, 276, 10, 44) + put('pine11', 1380, 142, 118) + put('pine2', 1422, 156, 140),
});
bend('rain-s', 800, 350, [[900, 200], [690, 246], [480, 286], [280, 282], [90, 230], [-110, 210]], 90, A, B, {
  moment: 'rain', at: [404, 240, 0.76],
  under: () => paddy(112, 146, 92, 24) + paddy(700, 158, 96, 24),
  deco: () => bush(60, 106, 0.7) + stone(630, 214, 13),
});
// Lab, 2: laundry day, with a goat. A lost slipper has found a captain.
bend('laundry', 1600, 330, [[-110, 66], [180, 58], [480, 82], [800, 72], [1120, 88], [1420, 70], [1710, 92]], 86, B, C, {
  moment: 'laundry', at: [990, 322, 0.8],
  deco: () => bush(560, 250, 1) + stone(632, 256, 15) + reeds(420, 164, 9, 42) + put('bamboo', 330, 298, 130) + reeds(1344, 184, 9, 40) + stone(1420, 246, 13),
});
bend('laundry-s', 800, 360, [[-110, 70], [100, 62], [290, 86], [500, 76], [690, 92], [910, 80]], 92, B, C, {
  moment: 'laundry', at: [404, 348, 1.04],
  deco: () => stone(80, 176, 13) + reeds(740, 176, 9, 40),
});
// Lab, 3: gone fishing. A paper boat goes by.
bend('nap', 1600, 340, [[1710, 204], [1360, 240], [1010, 272], [690, 280], [380, 252], [130, 210], [-110, 194]], 92, C, D, {
  moment: 'nap', at: [690, 285, 0.8],
  deco: () => bush(410, 182, 1.05) + stone(1050, 194, 15) + stone(1080, 202, 10, '#A99E87') + reeds(1136, 198, 10, 46) + bush(1330, 168, 0.9, '#778764') + reeds(110, 262, 9, 42),
});
bend('nap-s', 800, 370, [[900, 246], [690, 284], [480, 316], [280, 300], [90, 252], [-110, 234]], 90, C, D, {
  moment: 'nap', at: [404, 321, 0.92],
  deco: () => bush(56, 198, 0.8) + stone(742, 216, 12),
});

/* ---------- the moments ---------- */
mkdirSync('src/components/moments', { recursive: true });
for (const [name, m] of Object.entries(MOMENTS)) {
  const out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${m.x ?? 0} ${m.y ?? 0} ${m.w} ${m.h}" width="${m.w}" height="${m.h}">${m.svg}</svg>\n`;
  writeFileSync(`src/components/moments/${name}.svg`, out.replace(/(\d+\.\d{2})\d+/g, '$1'));
  console.log('moment', name, (out.length / 1024).toFixed(0) + ' KB');
}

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

/** A thin strip of the same hills with a torn lower edge, for the top of the resume page. */
for (const [n, W, H, small] of [['strip', 1600, 150, false], ['strip-s', 800, 130, true]]) {
  reseed(small ? 23 : 37);
  const g = H - 58;
  let s = sheet(hills(g - 12, small ? 44 : 54, small ? 230 : 330, g + 28, W), '#C3CDB4', { up: true }) + sheet(hills(g + 6, small ? 32 : 38, small ? 170 : 240, g + 28, W), '#A4B48C', { up: true });
  (small ? [[30, 0.5], [56, 0.66], [84, 0.46], [716, 0.52], [744, 0.68], [772, 0.48]] : [[36, 0.5], [66, 0.7], [98, 0.5], [128, 0.58], [1476, 0.5], [1508, 0.72], [1540, 0.54], [1572, 0.6]]).forEach(([x, k], i) => (s += put(`pine${[1, 3, 10, 6, 11, 9, 2, 12][i % 8]}`, x, g + 20 + (i % 3) * 3, 124 * k, i % 2 === 1)));
  const top = Array.from({ length: 6 }, (_, i) => [-40 + ((W + 80) * i) / 5, g + 12 + Math.sin(i * 1.9) * 6]);
  s += sheet(`${curve(top)}L${W + 40} ${H - 24}${tear(W, H - 20, small ? 47 : 59)}Z`, A, { tint: '#3E2C20', edge: '#F5F4DA' });
  s += put('palm', small ? 560 : 1180, g + 22, small ? 62 : 74) + put('palm', small ? 586 : 1212, g + 26, small ? 50 : 60, true);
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

writeFileSync('src/data/river.json', JSON.stringify({ routes, place }) + '\n');
