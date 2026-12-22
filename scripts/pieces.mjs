// Pieces cut out of the hero's own art (KIRIGAMI, MIT © 2026 Famanias, plus our Mindanao
// additions), for the drawings below it: scripts/build-paper-land.mjs and scripts/moments.mjs.
import { readFileSync } from 'node:fs';

const scene = readFileSync('src/kirigami/scene.html', 'utf8');
const mindanao = readFileSync('public/kirigami/mindanao.js', 'utf8');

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
const CLOUD = { x: 221, y: 57, w: 352, h: 94 };
const TERRACES = { x: 1051, y: 321, w: 507, h: 272 };

/** name -> its drawing, and the box it fills in the hero's coordinates */
export const parts = {};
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
{
  const at = scene.indexOf('id="cloud-upper-left"');
  parts.cloud = { art: clean(group(scene, scene.lastIndexOf('<g', at))), ...CLOUD };
}
