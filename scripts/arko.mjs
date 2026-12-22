// The arko: a Filipino fiesta arch of bamboo, standing where the KIRIGAMI template had a torii.
// Same spot, same footprint (60 x 60 units) and the template's own ground shadow, so it folds and
// moves with its layer. scripts/extract-kirigami.mjs puts it into the scene's markup and engine.
//
// Two pairs of lashed poles, a crosspiece, a bow of split bamboo over it with a woven (sawali)
// panel in between, palm leaves on the posts, and a line of banderitas.
const C = {
  pole: '#D9AE6C', light: '#F3DFC7', shade: '#A87B47', deep: '#816247', node: '#5C4330', tie: '#7B3E3B',
  weave: '#C4955A', back: '#8A6840', leaf: '#56684A', leaf2: '#3E4F37',
};
const f = (n) => +n.toFixed(2);

/** An upright pole: a lit side, a shaded side, and a node every few units. */
function pole(x0, y0, x1, y1, w, nodes) {
  const h = w / 2;
  const at = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t];
  let s =
    `<path fill="${C.pole}" d="M${f(x0 - h)} ${y0}L${f(x0 + h)} ${y0}L${f(x1 + h)} ${y1}L${f(x1 - h)} ${y1}Z"/>` +
    `<path fill="${C.shade}" d="M${f(x0 + h * 0.3)} ${y0}L${f(x0 + h)} ${y0}L${f(x1 + h)} ${y1}L${f(x1 + h * 0.3)} ${y1}Z"/>` +
    `<path stroke="${C.light}" stroke-width=".7" d="M${f(x0 - h * 0.55)} ${y0 + 0.6}L${f(x1 - h * 0.55)} ${y1}"/>` +
    `<ellipse cx="${x0}" cy="${y0}" rx="${f(h)}" ry="${f(h * 0.42)}" fill="${C.light}"/><ellipse cx="${x0}" cy="${y0}" rx="${f(h * 0.55)}" ry="${f(h * 0.22)}" fill="${C.node}"/>`;
  for (const t of nodes) {
    const [x, y] = at(t);
    s += `<path stroke="${C.node}" stroke-width=".8" d="M${f(x - h - 0.35)} ${f(y)}L${f(x + h + 0.35)} ${f(y)}"/>`;
  }
  return s;
}
/** A lashing of rattan round two poles. */
const tie = (x, y, w) => `<rect x="${f(x - w / 2)}" y="${y}" width="${w}" height="2.6" rx=".7" fill="${C.tie}"/><path stroke="#C46864" stroke-width=".5" d="M${f(x - w / 2 + 0.4)} ${y + 0.9}L${f(x + w / 2 - 0.4)} ${y + 0.9}"/>`;
/** A palm leaf tied to the top of a post. */
const leaf = (x, y, d, len, drop, fill) => `<path fill="${fill}" d="M${x} ${y}Q${f(x + d * len * 0.45)} ${f(y - 5.4)} ${f(x + d * len)} ${f(y + drop)}Q${f(x + d * len * 0.42)} ${f(y - 1.6)} ${x} ${f(y + 1.6)}Z"/>`;

// The bow over the crosspiece, outer and inner edge.
const outer = 'M7 21.5C8.4 8.6 18 2.4 30 2.4S51.6 8.6 53 21.5';
const inner = 'M11.4 21.5C12.8 11.8 20.4 6.4 30 6.4S47.2 11.8 48.6 21.5';
// Over and under: one set of strips lies whole, the other shows only at every second crossing.
let under = '';
let over = '';
for (let i = -6; i < 20; i++) {
  const x = 6 + i * 3.4;
  under += `<path stroke="${C.weave}" stroke-width="1.5" d="M${f(x + 1.7)} 4L${f(x + 18.7)} 22"/>`;
  over += `<path stroke="${C.light}" stroke-width="1.5" stroke-dasharray="2.476" stroke-dashoffset="${i % 2 ? 2.476 : 0}" d="M${f(x)} 22L${f(x + 17)} 4"/>`;
}
const weave = under + over;
const FLAGS = ['#C46864', '#FDF6EB', '#E8A564', '#417B7D', '#F6CBC6', '#C46864'];
const sag = (t) => 28.6 + 4.6 * 4 * t * (1 - t);
let flags = `<path fill="none" stroke="${C.node}" stroke-width=".55" d="M15.6 28.6Q30 37.8 44.4 28.6"/>`;
FLAGS.forEach((c, i) => {
  const t = (i + 0.5) / FLAGS.length;
  const w = 28.8 / FLAGS.length / 2 - 0.35;
  const x = 15.6 + 28.8 * t;
  const [a, b] = [sag(t - 0.07), sag(t + 0.07)];
  flags += `<path fill="rgba(77,41,38,.26)" d="M${f(x - w + 0.7)} ${f(a + 0.9)}L${f(x + w + 0.7)} ${f(b + 0.9)}L${f(x + 0.7)} ${f((a + b) / 2 + 6.4)}Z"/><path fill="${c}" d="M${f(x - w)} ${f(a)}L${f(x + w)} ${f(b)}L${f(x)} ${f((a + b) / 2 + 5.4)}Z"/>`;
});

export const ARKO =
  // the template's own ground shadow and paper base
  '<ellipse cx="31" cy="58" rx="28" ry="5.5" fill="#3A4A3D" opacity="0.32"/><path d="M 6 56 L 54 56 L 58 60 L 2 60 Z" fill="#B6BE9D"/>' +
  // woven panel, seen between the bow and the crosspiece
  `<clipPath id="arko-panel"><path d="${inner}Z"/></clipPath><path d="${inner}Z" fill="${C.back}"/><g clip-path="url(#arko-panel)">${weave}<path d="${inner}" fill="none" stroke="#4D2926" stroke-width="2.4" opacity=".32" transform="translate(.7 1.3)"/></g>` +
  // posts: a tall outer pole lashed to a shorter one
  pole(47, 24, 48, 57, 3.3, [0.3, 0.66]) + pole(51.4, 15.4, 52.4, 57, 3.9, [0.22, 0.46, 0.7, 0.9]) +
  pole(13, 24, 12, 57, 3.3, [0.36, 0.72]) + pole(8.6, 15.4, 7.6, 57, 3.9, [0.18, 0.42, 0.66, 0.88]) +
  // the bow: one strip of split bamboo, lit along its top
  `<path d="${outer}" fill="none" stroke="#4D2926" stroke-width="4.2" opacity=".26" transform="translate(.8 1.5)"/>` +
  `<path d="M9 21.5C10.4 10.2 19.2 4.4 30 4.4S49.6 10.2 51 21.5" fill="none" stroke="${C.shade}" stroke-width="4.4"/><path d="M8.6 21C10 9.8 19 4 30 4S50 9.8 51.4 21" fill="none" stroke="${C.pole}" stroke-width="3"/><path d="M7.7 20.4C9.4 9 18.6 3 30 3S50.6 9 52.3 20.4" fill="none" stroke="${C.light}" stroke-width=".8"/>` +
  [[13.7, 10.6, 40], [21.2, 5.6, 20], [30, 4.2, 0], [38.8, 5.6, -20], [46.3, 10.6, -40]].map(([x, y, r]) => `<rect x="${x - 0.45}" y="${y - 2.2}" width=".9" height="4.6" fill="${C.node}" transform="rotate(${-r} ${x} ${y})"/>`).join('') +
  // crosspiece
  `<path fill="#4D2926" opacity=".26" d="M3.6 23.4H57.2V28H3.6Z"/><rect x="2.6" y="21.4" width="54.8" height="4.4" rx="1.6" fill="${C.pole}"/><path fill="${C.shade}" d="M3 23.9H57V24.4A1.6 1.6 0 0 1 55.6 25.8H4.4A1.6 1.6 0 0 1 3 24.4Z"/><path stroke="${C.light}" stroke-width=".7" d="M4 22.4H56"/>` +
  [18, 26, 34, 42].map((x) => `<path stroke="${C.node}" stroke-width=".8" d="M${x} 21.1V26.1"/>`).join('') +
  tie(10.6, 22.2, 9) + tie(49.4, 22.2, 9) + tie(10.2, 40, 8.6) + tie(49.8, 40, 8.6) +
  flags +
  // palm leaves
  leaf(8.6, 15.4, -1, 9.6, 3.6, C.leaf) + leaf(8.4, 15.2, -1, 6.4, -4.4, C.leaf2) + leaf(8.8, 15.2, 1, 4.6, -5.6, C.leaf) +
  leaf(51.4, 15.4, 1, 9.6, 3.6, C.leaf) + leaf(51.6, 15.2, 1, 6.4, -4.4, C.leaf2) + leaf(51.2, 15.2, -1, 4.6, -5.6, C.leaf);
