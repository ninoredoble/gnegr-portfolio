// The small moments in the river's bends, one for each gap between projects, drawn in the hero's
// way: flat sheets of paper with a folded, darker side, a light cut edge and a stacked shadow.
// scripts/build-paper-land.mjs writes them to src/components/moments/. Parts with a class
// starting "m-" move a little; Bend.astro animates them and rests them off the screen.

import { parts } from './pieces.mjs';

const INK = '#3E2C20';
const BAMBOO = { pole: '#D9AE6C', light: '#F3DFC7', shade: '#A87B47', node: '#5C4330' };
const SKIN = { base: '#A9714B', shade: '#8B5838' };
const f = (n) => +n.toFixed(1);

const SHADOW = [[4.6, 7, 0.05], [2.6, 4, 0.09], [1.2, 1.9, 0.15]];
const P = (d, fill, more = '') => `<path d="${d}" fill="${fill}"${more && ' ' + more}/>`;
const L = (d, stroke, w, more = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${more && ' ' + more}/>`;
const E = (cx, cy, rx, ry, fill, more = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}"${more && ' ' + more}/>`;
const G = (inner, more) => `<g ${more}>${inner}</g>`;

let ids = '';
let n = 0;
const start = (name) => ((ids = `m-${name}-`), (n = 0));
const clip = (d, inner) => {
  const id = ids + n++;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
};
/** One sheet: its shadow, itself, whatever is folded or printed on it, then its cut edge. */
const cut = (d, fill, inside = '', { edge, w = 1.2, lift = 1 } = {}) =>
  (lift ? SHADOW.map(([x, y, o]) => P(d, INK, `opacity="${o}" transform="translate(${f(x * lift)} ${f(y * lift)})"`)).join('') : '') +
  P(d, fill) +
  (inside ? clip(d, inside) : '') +
  (edge ? L(d, edge, w) : '');
const flip = (inner) => G(inner, 'transform="scale(-1 1)"');

/** A length of bamboo lying down. */
const lying = (x0, x1, y, h, nodes, tone = BAMBOO.pole) =>
  `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="${h}" rx="${h / 2}" fill="${tone}"/>` +
  P(`M${x0 + h / 2} ${y + h * 0.58}H${x1 - h / 2}V${y + h}H${x0 + h / 2}Z`, BAMBOO.shade, 'opacity=".75"') +
  L(`M${x0 + h / 2} ${y + h * 0.24}H${x1 - h}`, BAMBOO.light, 1) +
  nodes.map((x) => L(`M${x} ${y + 0.4}V${y + h - 0.4}`, BAMBOO.node, 1.2)).join('') +
  E(x1 - h * 0.36, y + h / 2, h * 0.3, h * 0.42, BAMBOO.light) + E(x1 - h * 0.36, y + h / 2, h * 0.15, h * 0.22, BAMBOO.node);

const ripple = (x, y, w, more = '') => L(`M${x - w} ${y}Q${x} ${y + w * 0.2} ${x + w} ${y}`, '#D2E4E0', 2, more);

/* ---------- 1. A carabao having its bath ---------- */
function carabao() {
  start('carabao');
  const horn = 'M17 95C42 95 68 88 82 54C92 86 66 114 19 108Z';
  const half =
    // ear, then the horn over it
    cut('M20 111C35 105 54 110 64 122C47 129 30 125 20 118Z', '#65574D', P('M27 113C38 110 49 114 56 121C45 123 34 121 27 116Z', '#C99B88'), { lift: 0.6 }) +
    cut(horn, '#D3BC98', P('M18 108C62 112 92 88 82 54C78 88 52 102 17 101Z', '#A98F6C') + [26, 33, 40].map((x) => L(`M${x} ${93 - (x - 26) * 0.12}Q${x + 3} 101 ${x + 1} 109`, '#8D7557', 1)).join(''), { edge: '#EBDCC0', w: 1, lift: 0.7 });
  const body =
    G(L('M285 132C301 124 310 134 305 146', '#554942', 4.4) + P('M301 142C308 143 311 152 306 160C299 157 297 148 301 142Z', '#3F3530'), 'class="m-tail"') +
    cut('M110 170C110 116 138 84 186 80C240 76 284 100 294 170Z', '#695B51', P('M206 76C256 80 290 108 298 172H232C246 132 236 98 206 76Z', '#554942') + P('M118 138C124 104 150 86 188 84C158 94 138 112 134 150Z', '#7D6E62', 'opacity=".6"'), { edge: '#857567' }) +
    cut('M84 170C84 122 106 96 138 95C170 96 188 124 190 170Z', '#756559', P('M142 92C178 98 194 128 194 172H160C170 138 162 108 142 92Z', '#5F5248'), { edge: '#8D7C6E' }) +
    // wet shine along the back
    L('M206 88C222 90 236 96 246 104', '#B7A797', 2.4, 'opacity=".7"') + L('M252 110L257 116', '#B7A797', 2.4, 'opacity=".7"');
  const petal = P('M0 0C-6 -4 -6.5 -12 0 -14C6.5 -12 6 -4 0 0Z', '#C46864') + L('M0 -2V-10', '#9C4642', 0.9);
  const flower = G([0, 72, 144, 216, 288].map((a) => G(petal, `transform="rotate(${a})"`)).join('') + L('M0 0L7 -8', '#EBA586', 2.2) + E(7.4, -8.6, 2, 2, '#F6D88F'), 'transform="translate(-27 98) scale(1.05)"');
  const head = G(
    flip(half) + half +
      cut('M-26 99C-22 87 22 87 26 99C31 112 24 128 22 141C21 158 12 168 0 168C-12 168 -21 158 -22 141C-24 128 -31 112 -26 99Z', '#837367',
        P('M2 84H40V172H2C12 146 11 112 2 84Z', '#6C5D53') + P('M-20 98C-11 93 11 93 20 98L9 118H-9Z', '#94836F', 'opacity=".45"'), { edge: '#9A897B' }) +
      P('M-9 90C-9 98 -6 104 -5 109C-3 103 -2 100 0 95C2 101 3 105 6 110C7 104 9 98 9 90C5 86 -5 86 -9 90Z', '#40352F') +
      // muzzle, nostrils and a very contented face
      cut('M-22 143C-19 131 19 131 22 143C24 160 14 170 0 170C-14 170 -24 160 -22 143Z', '#A39182', P('M2 128H30V172H2C8 158 8 142 2 128Z', '#8C7A6C'), { lift: 0.4 }) +
      E(-9, 146, 4, 2.7, '#2E211A', 'transform="rotate(-18 -9 146)"') + E(9, 146, 4, 2.7, '#2E211A', 'transform="rotate(18 9 146)"') +
      L('M-9 156C-4 160 4 160 9 156', '#4A3A31', 1.8) +
      L('M-21 120C-18 125 -12 125 -9 120', '#2A1D16', 2.6) + L('M9 120C12 125 18 125 21 120', '#2A1D16', 2.6) +
      L('M-20 123.500L-23 126M-15 125L-16 128.500M20 123.500L23 126M15 125L16 128.500', '#2A1D16', 1.4) +
      flower,
    'transform="translate(94 0)"');
  const egret = G(
    L('M203 84V64M211 85V65M203 84L198 86M203 84L207 87M211 85L206 87M211 85L215 88', '#5C4330', 1.8) +
      cut('M187 60C188 46 204 40 222 46C236 51 246 60 254 72C236 69 220 72 206 70C195 69 188 66 187 60Z', '#FDF6EB', P('M200 54C216 48 236 56 256 74C234 68 214 68 205 62Z', '#E6D8C2') + L('M212 58C224 57 236 62 246 69', '#CDBBA0', 1), { lift: 0.7 }) +
      G(L('M192 58C178 48 200 40 190 28C186 22 188 17 193 16', INK, 7.4, 'opacity=".14" transform="translate(1.6 2.4)"') + L('M192 58C178 48 200 40 190 28C186 22 188 17 193 16', '#FDF6EB', 7) + P('M188 12.500L166 18L188 19.500Z', '#E8A564') + P('M188 16.500L166 18L188 19.500Z', '#C9793F') + E(193, 15.5, 7, 5.4, '#FDF6EB') + L('M198 12C206 9 213 13 217 20M198 14C205 13 210 17 212 22', '#FDF6EB', 1.8) + E(190.5, 14.5, 1.3, 1.3, INK), 'class="m-nod"'),
    '');
  const line = 'M-20 -40H340V156C324 162 306 154 290 158C262 164 236 155 206 158C178 161 156 166 128 162C104 159 76 166 52 160C32 156 10 162 -20 156Z';
  const svg =
    clip(line, body + egret + head) +
    // where the water closes round it
    L('M40 161C64 167 86 163 100 164C126 168 152 164 182 160C214 156 250 163 304 158', '#1E4345', 5, 'opacity=".28"') +
    L('M30 164C58 172 82 167 104 169C132 172 158 168 190 164C224 160 256 168 316 161', '#E3F0EC', 2.4) +
    ripple(94, 178, 46) + ripple(236, 172, 58, 'opacity=".8"') + ripple(160, 184, 34, 'opacity=".6"') +
    G([[78, 170, 3.4], [70, 176, 2.4], [110, 172, 2.8], [118, 178, 2]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#E3F0EC" fill-opacity=".5" stroke="#FDF6EB" stroke-width="1.2"/>`).join(''), 'class="m-bubbles"');
  return { w: 330, h: 196, svg };
}

/* ---------- 2. Children on a bamboo raft ---------- */
/** A child seen from behind: hair, ears, shirt. `y` is where the shirt ends. */
const head = (x, y, k = 1) =>
  G(E(-11.6, 1, 3, 3.6, SKIN.base) + E(11.6, 1, 3, 3.6, SKIN.shade) + P('M-3.600 8H3.600V16H-3.600Z', SKIN.shade) +
    cut('M-11.800 2C-13 -14 13 -14 11.800 2C11 10 6 12.500 0 12.500C-6 12.500 -11 10 -11.800 2Z', INK, P('M2 -14H16V14H4C9 4 8 -6 2 -14Z', '#2A1D16') + L('M-7 -4C-5 -8 -1 -9.500 2 -9', '#7A5C46', 1.6), { lift: 0.35 }) +
    P('M-5 -8.500L-6.500 -13L-2 -10.500L0.500 -14.500L2.500 -10.500L6.500 -12.500L5.500 -8Z', INK), `transform="translate(${x} ${y}) scale(${k})"`);
function raft() {
  start('raft');
  const poles = Array.from({ length: 7 }, (_, i) => {
    const x = 34 - i * 4.4;
    const y = 128 + i * 5.6;
    return lying(x, x + 208 + (i % 2) * 6, y, 7, [x + 46 + (i % 3) * 9, x + 104 - (i % 2) * 12, x + 160 + (i % 3) * 7], i % 2 ? '#CFA05D' : BAMBOO.pole);
  }).join('');
  const lash = (x) => P(`M${x} 127L${x + 7} 127L${x - 20} 169L${x - 27} 169Z`, '#7B3E3B') + L(`M${x + 2} 128L${x - 25} 168`, '#C46864', 1.2);
  const under = E(128, 172, 118, 12, '#163537', 'opacity=".3"');
  // the biggest one, poling
  const legs = (x, y) => P(`M${x - 10} ${y - 12}H${x - 3}L${x - 3.5} ${y}H${x - 10}Z`, SKIN.base) + P(`M${x + 3} ${y - 12}H${x + 10}L${x + 10} ${y}H${x + 3.5}Z`, SKIN.shade) + E(x - 7, y + 0.6, 5, 2.4, SKIN.base) + E(x + 7, y + 0.6, 5, 2.4, SKIN.shade);
  const boy = G(
    legs(66, 142) +
      cut('M52 111H81L79 131H69L66.500 122L64 131H53Z', '#417B7D', P('M67 108H84V134H67Z', '#2F6366'), { lift: 0.5 }) +
      cut('M54 80C60 76 73 76 79 80L83 113H50Z', '#FDF6EB', [86, 94, 102, 110].map((y) => `<rect x="46" y="${y}" width="42" height="3.600" fill="#C46864"/>`).join('') + P('M68 74H90V116H72C74 100 73 86 68 74Z', INK, 'opacity=".14"'), { lift: 0.6 }) +
      head(66.5, 63, 1.06) +
      G(L('M27 18L41 184', INK, 5, 'opacity=".16" transform="translate(3 4)"') + L('M27 18L41 184', BAMBOO.pole, 4.6) + L('M26 18L40 184', BAMBOO.light, 1.1) + [[29.6, 48], [32.6, 84], [35.4, 118], [38, 150]].map(([x, y]) => L(`M${x - 2.6} ${y}L${x + 2.8} ${y - 0.4}`, BAMBOO.node, 1.4)).join('') +
        L('M56 84L42 78L31.500 68', '#93603D', 6.4) + L('M56 83.500L42 77.500L31.500 67.500', SKIN.base, 5.4) + L('M78 86C66 98 50 98 35 99', '#93603D', 6.4) + L('M78 85.500C66 97.500 50 97.500 35 98.500', SKIN.base, 5.4), ''),
    'class="m-pole"');
  // two little ones, sat close
  const small = (x, y, shirt, dark, k) =>
    cut(`M${x - 15} ${y}C${x - 18} ${y - 14} ${x - 14} ${y - 30} ${x - 9} ${y - 34}C${x - 4} ${y - 37} ${x + 4} ${y - 37} ${x + 9} ${y - 34}C${x + 14} ${y - 30} ${x + 18} ${y - 14} ${x + 15} ${y}Z`, shirt, P(`M${x + 1} ${y - 40}H${x + 22}V${y + 2}H${x + 4}C${x + 7} ${y - 12} ${x + 6} ${y - 28} ${x + 1} ${y - 40}Z`, dark), { lift: 0.5 }) + head(x, y - 49, k);
  const pair = G(
    small(121, 147, '#E8A564', '#C98645', 0.98) + small(150, 148, '#F6CBC6', '#DDA49C', 0.86) +
      // an arm round the smaller one's shoulders
      L('M127 121C136 114 148 114 158 121', '#93603D', 6.6) + L('M127 120.500C136 113.500 148 113.500 158 120.500', SKIN.base, 5.6) + E(159, 122, 3.6, 3.2, SKIN.base) +
      // a ribbon in the small one's hair
      P('M150 88L142 83V93ZM150 88L158 83V93Z', '#C46864') + E(150, 88, 2, 2, '#9C4642'), '');
  // the dog has the best seat
  const dog = G(
    L('M191 141C180 138 178 126 187 124C193 123 194 130 189 131', '#C08B52', 5) +
      cut('M188 147C186 130 194 116 206 110L220 112C224 124 222 138 221 147Z', '#CD9A5F', P('M206 104H228V150H212C216 134 214 118 206 104Z', '#F3DFC7') + P('M186 150C186 138 192 130 202 130C206 138 204 146 202 150Z', '#B5824A'), { lift: 0.5 }) +
      P('M212 128H217.500V147H211Z', '#F3DFC7') + E(215, 147, 5.4, 2.6, '#F3DFC7') + E(198, 147, 8, 3, '#B5824A') +
      G(cut('M201 104C200 92 210 86 220 89C226 90 230 95 238 98C243 100 242 106 237 107C228 109 222 114 213 114C206 114 201 110 201 104Z', '#CD9A5F', P('M222 100C230 98 238 98 244 102V112H220C226 108 226 104 222 100Z', '#F3DFC7'), { lift: 0.4 }) +
        P('M208 92C198 88 190 92 186 100C194 106 204 104 210 98Z', '#8A5C33') + E(239.5, 100, 3.2, 2.6, INK) + E(224, 96.5, 1.7, 1.9, INK) + L('M236 107C232 109 228 109 225 107.500', '#5C4330', 1.4) + P('M229 108.500C232 109 234 108 235 107.500C237 113 234 118 231 117C228 116 228 112 229 108.500Z', '#D9817B'), 'class="m-nod"'),
    '');
  const svg = under + poles + lash(76) + lash(214) + boy + pair + dog +
    ripple(70, 178, 44) + ripple(196, 178, 40) + ripple(130, 184, 30, 'opacity=".7"');
  return { w: 262, h: 194, svg };
}

/* ---------- 3. The net, and the one that got away ---------- */
function net() {
  start('net');
  // the cast net in the air: a dome of mesh with weights along its rim
  const cx = 312, cy = 116, rx = 104, ry = 50;
  const ax = 286, ay = 74; // the crown, where the rope is tied
  const N = 26;
  const rim = Array.from({ length: N }, (_, i) => {
    const a = (i / N) * Math.PI * 2;
    const j = 1 + 0.035 * Math.sin(i * 2.7) + 0.02 * Math.sin(i * 4.9);
    return [cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j + Math.cos(a) * 12];
  });
  const loop = (pts) => {
    let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
    for (let i = 0; i < pts.length; i++) {
      const [p0, p1, p2, p3] = [-1, 0, 1, 2].map((k) => pts[(i + k + pts.length) % pts.length]);
      d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
    }
    return d + 'Z';
  };
  const at = (t, i) => {
    const [x, y] = rim[i];
    return [ax + (x - ax) * t, ay + (y - ay) * t - 26 * Math.sin(Math.PI * t) * 0.55];
  };
  let mesh = '';
  for (let i = 0; i < N; i++) {
    // each cord swings to the next as it goes out, both ways, which makes the diamonds
    for (const s of [1, -1]) {
      const pts = [0.1, 0.28, 0.46, 0.64, 0.82, 1].map((t, k) => at(t, (i + s * Math.round(k * 0.6) + N * 2) % N));
      mesh += 'M' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L');
    }
  }
  mesh = L(mesh, '#FDF6EB', 1.05, 'opacity=".85"');
  for (const t of [0.28, 0.46, 0.64, 0.82]) mesh += L(loop(rim.map((_, i) => at(t, i))), '#FDF6EB', 0.8, 'opacity=".6"');
  const d = loop(rim);
  const cast = G(
    P(d, '#FDF6EB', 'opacity=".2"') + mesh + L(d, '#FDF6EB', 2.6) + rim.map(([x, y]) => E(f(x), f(y + 1), 2.6, 3.2, '#5C4330')).join('') + E(ax, ay, 4, 3, '#A87B47'),
    'class="m-net"');
  const shade = E(322, 196, 92, 17, '#163537', 'opacity=".22"');
  const rope = L(`M170 98C196 70 240 58 ${ax} ${ay}`, INK, 2.4, 'opacity=".18" transform="translate(2 4)"') + L(`M170 98C196 70 240 58 ${ax} ${ay}`, '#F3DFC7', 2);
  const boat =
    E(132, 206, 118, 12, '#163537', 'opacity=".28"') +
    L('M66 184C58 196 60 206 66 212M190 182C196 194 194 204 188 211', '#A87B47', 4) + 
    cut('M12 168C46 184 180 184 238 160C228 190 196 202 128 202C64 202 28 194 12 168Z', '#7B3E3B', P('M12 168C46 184 180 184 238 160L236 168C182 190 52 190 16 174Z', '#4D2926') + P('M130 184C180 184 214 176 238 162C226 192 194 204 130 204Z', INK, 'opacity=".18"') + L('M34 190C84 198 168 198 212 184', '#E8A564', 2.4), { edge: '#9C5A50' }) +
    lying(34, 224, 208, 7, [80, 128, 176]);
  const man =
    // legs, trousers rolled to the knee
    P('M104 164H112L111 178H103Z', SKIN.base) + P('M128 162H136L137 177H129Z', SKIN.shade) +
    cut('M100 138C112 134 128 134 138 138L142 166H127L120 148L114 168H99Z', '#417B7D', P('M121 130H146V170H124L120 148Z', '#2F6366'), { lift: 0.5 }) +
    cut('M101 104C110 98 128 98 137 104L140 142H98Z', '#F3DFC7', P('M120 94H146V146H126C130 128 128 108 120 94Z', '#D9C0A0') + L('M104 122C112 126 126 126 138 121', '#CDB291', 1.2), { lift: 0.6 }) +
    // both arms still out from the throw
    L('M106 110C124 112 144 108 163 102', SKIN.shade, 8) + L('M134 108C146 104 158 98 171 97', '#93603D', 8.6) + L('M134 107C146 103 158 97 171 96', SKIN.base, 7.4) + E(172, 96, 5, 4.4, SKIN.base) +
    P('M109 88H129V100C124 105 114 105 109 100Z', SKIN.shade) +
    // the salakot hides his face, and what he hasn't noticed
    G(cut('M74 90C88 78 108 64 119 60C130 64 150 78 164 90C146 101 92 101 74 90Z', BAMBOO.pole,
      P('M119 56C132 62 154 78 168 92C150 104 134 102 122 100C130 88 128 72 119 56Z', '#B98B4E') +
      [0.26, 0.5, 0.74].map((t) => L(`M${f(119 - 45 * t)} ${f(60 + 31 * t)}Q119 ${f(66 + 37 * t)} ${f(119 + 45 * t)} ${f(60 + 31 * t)}`, '#8A6840', 1.1)).join('') +
      [-34, -20, -7, 7, 20, 34].map((x) => L(`M119 60L${119 + x} 98`, '#8A6840', 0.8)).join(''), { edge: '#F0D9AE' }) + E(119, 60, 4, 2.6, '#7B3E3B'), 'class="m-nod"');
  const fish = G(
    G(cut('M8 0C18 -15 48 -17 66 -2C50 13 22 14 8 0Z', '#9FC1BE', P('M6 2C24 8 48 6 68 -2V18H6Z', '#FDF6EB') + P('M6 -20H70V-8C48 -14 24 -10 8 2Z', '#5F9593') + [26, 32, 38].map((x) => L(`M${x} -6Q${x + 4} -1 ${x} 5`, '#6FA3A1', 1.1)).join(''), { edge: '#D6E7E3', w: 1, lift: 0.7 }) +
      G(P('M10 0L-10 -13C-5 -4 -5 3 -9 13Z', '#5F9593') + L('M6 0L-6 -7M6 0L-5 7', '#D6E7E3', 1), 'class="m-fin"') + P('M30 -12C36 -22 46 -20 50 -13Z', '#417B7D') + P('M34 6L40 15L44 5Z', '#5F9593') +
      E(55, -4, 4.2, 4.2, '#FDF6EB') + E(56, -3.4, 2.1, 2.1, INK) + L('M50 -8.500C53 -10.500 57 -10 59 -7.500', '#2F6366', 2) + L('M57 3.500C60 4 62 2.500 63 0.500', '#2F6366', 1.6), 'transform="translate(-6 118) rotate(-52)"'), 'class="m-leap"') +
    // splash
    [[2, 150, 3], [18, 156, 2.4], [-14, 146, 2.2], [30, 146, 2]].map(([x, y, r]) => P(`M${x} ${y - r * 2}C${x + r * 1.4} ${y} ${x + r} ${y + r} ${x} ${y + r}S${x - r * 1.4} ${y} ${x} ${y - r * 2}Z`, '#E3F0EC')).join('') + L('M-26 168Q4 178 32 167', '#E3F0EC', 2.2) + L('M-16 175Q6 182 26 174', '#D2E4E0', 1.8, 'opacity=".8"');
  const svg = shade + fish + boat + man + rope + cast + ripple(60, 222, 40) + ripple(204, 218, 36);
  return { w: 470, h: 236, x: -44, svg };
}

/** A piece of the hero, standing on (x, y). */
const stand = (name, x, y, k, back = false) => {
  const p = parts[name];
  return G(p.art, `transform="translate(${x} ${y}) scale(${back ? -k : k} ${k}) translate(${-(p.x + p.w / 2)} ${-(p.y + p.h)})"`);
};
const salakot = (x, y, r, h) =>
  cut(`M${x - r} ${y}C${x - r * 0.7} ${y - h * 0.42} ${x - r * 0.24} ${y - h * 0.9} ${x} ${y - h}C${x + r * 0.24} ${y - h * 0.9} ${x + r * 0.7} ${y - h * 0.42} ${x + r} ${y}C${x + r * 0.6} ${y + h * 0.36} ${x - r * 0.6} ${y + h * 0.36} ${x - r} ${y}Z`, BAMBOO.pole,
    P(`M${x} ${y - h - 4}L${x + r + 6} ${y - h - 4}V${y + h}H${x + r * 0.1}C${x + r * 0.24} ${y - h * 0.3} ${x + r * 0.16} ${y - h * 0.7} ${x} ${y - h - 4}Z`, '#B98B4E') +
    [0.3, 0.54, 0.78].map((t) => L(`M${f(x - r * t)} ${f(y - h + h * t)}Q${x} ${f(y - h + h * t * 1.34)} ${f(x + r * t)} ${f(y - h + h * t)}`, '#8A6840', 1)).join('') +
    [-0.72, -0.42, -0.14, 0.14, 0.42, 0.72].map((t) => L(`M${x} ${y - h}L${f(x + r * t)} ${f(y + h * 0.3)}`, '#8A6840', 0.7)).join(''), { edge: '#F0D9AE', lift: 0.6 }) +
  E(x, y - h, r * 0.09, r * 0.055, '#7B3E3B');

/* ---------- 4. One cloud, one field, one scarecrow ---------- */
function rain() {
  start('rain');
  const field = 'M70 214C130 206 236 204 292 210C312 226 330 246 340 262C250 272 112 272 22 264C32 246 50 228 70 214Z';
  const row = ['', ''];
  for (let r = 0; r < 6; r++) {
    const y = 220 + r * 8.4;
    const half = 122 + r * 7.5;
    for (let i = 0; i <= 15; i++) {
      const x = 181 - half + (i / 15) * half * 2 + (r % 2 ? 5 : 0);
      const h = 7 + r * 0.9;
      row[r % 2] += `M${f(x)} ${f(y)}L${f(x - 3)} ${f(y - h * 0.8)}L${f(x - 0.4)} ${f(y - 2)}L${f(x + 0.4)} ${f(y - h)}L${f(x + 1)} ${f(y - 2)}L${f(x + 3.4)} ${f(y - h * 0.7)}Z`;
    }
  }
  const rows = P(row[0], '#56684A') + P(row[1], '#6E8262');
  const paddy = cut(field, '#B4A377', P(field, '#8DB6B3', 'transform="translate(181 238) scale(.95 .86) translate(-181 -238)"') + P('M40 262C120 250 250 250 330 262V280H30Z', '#6FA3A1', 'opacity=".45"') + rows, { edge: '#E9DDB4', w: 2 });
  // strips of rain: they slide by exactly one dash, so the fall never jumps
  const strip = (x, i, tone) => L(`M${x + 2.86} -10L${x - 12} 250`, tone, i % 3 ? 2 : 2.8, `stroke-dasharray="${[13, 17, 9][i % 3]} ${[17, 13, 21][i % 3]}" stroke-dashoffset="${(i * 11) % 30}"`);
  const back = Array.from({ length: 13 }, (_, i) => strip(84 + i * 17.4, i, '#B9D5D3')).join('');
  const front = [100, 146, 226, 262].map((x, i) => strip(x, i + 1, '#E3F0EC')).join('');
  const wet = (inner) => clip('M62 34H312V226L292 232H50Z', G(inner, 'class="m-rain"'));
  const straw = (x, y, d) => [-7, -3, 1, 5].map((k, i) => L(`M${x} ${y + k * 0.4}L${x + d * (11 + (i % 2) * 4)} ${y + k * 1.5 + 2}`, i % 2 ? '#E8C98C' : '#C9A35E', 2)).join('');
  const shirt = 'M118 124C132 118 156 118 168 117H194C206 118 230 118 244 124L242 141C230 139 218 139 211 140L214 184L204 180L196 187L184 181L172 188L162 181L149 186L151 140C144 139 132 139 120 141Z';
  let plaid = '';
  for (let k = 0; k < 12; k++) plaid += `<rect x="${112 + k * 12}" y="110" width="4" height="84" fill="#FDF6EB" opacity=".34"/>`;
  for (let k = 0; k < 7; k++) plaid += `<rect x="110" y="${116 + k * 11}" width="140" height="3.600" fill="#7B3E3B" opacity=".5"/>`;
  const crow =
    E(182, 236, 26, 6, '#1E4345', 'opacity=".34"') +
    P('M178 96H185.500L186 237H177.500Z', BAMBOO.pole) + P('M182.500 96H185.500L186 237H182.500Z', BAMBOO.shade) + [196, 216].map((y) => L(`M177.500 ${y}H186`, BAMBOO.node, 1.2)).join('') +
    straw(120, 132, -1) + straw(242, 132, 1) + [156, 170, 186, 202].map((x, i) => L(`M${x} 178L${x - 3 + i * 2} 194`, i % 2 ? '#E8C98C' : '#C9A35E', 2)).join('') +
    cut(shirt, '#C46864', plaid + P('M184 110H250V194H190C196 160 194 136 184 110Z', INK, 'opacity=".16"') + `<rect x="158" y="150" width="17" height="16" fill="#9FC1BE" transform="rotate(-6 166 158)"/>` + L('M156 151L175 149M177 165L159 168M157.500 150L159.500 167M174.500 149L176.500 165', '#FDF6EB', 1.2, 'stroke-dasharray="2 3"'), { edge: '#E09A94', w: 1 }) +
    // a flour-sack head with a stitched smile
    cut('M164 98C163 84 171 78 181 78C192 78 200 85 199 98C198 111 190 117 181 117C172 117 165 111 164 98Z', '#EAD9BC', P('M184 74H204V120H186C193 106 192 88 184 74Z', '#CDB891'), { lift: 0.5 }) +
    // a neckerchief, two buttons, and a smile
    cut('M163 112C172 119 191 119 200 112L202 119C196 124 189 125 184 124L178 136L172 124C168 123 164 121 161 118Z', '#417B7D', P('M182 110H206V128H184L178 138Z', '#2F6366') + [[170, 119], [178, 122], [190, 120], [177, 129]].map(([x, y]) => E(x, y, 1.1, 1.1, '#FDF6EB')).join(''), { lift: 0.3 }) +
    [173, 189].map((x) => E(x, 95, 3.4, 3.4, INK) + E(x - 1, 94, 0.8, 0.8, '#FDF6EB') + E(x + 1, 96, 0.8, 0.8, '#FDF6EB')).join('') + E(166.500, 101.500, 3.400, 2.200, '#E4A491', 'opacity=".8"') + E(195.500, 101.500, 3.400, 2.200, '#D18F7C', 'opacity=".8"') +
    L('M174 103C177 107 185 107 188 103', INK, 1.7) +
    salakot(181, 81, 56, 34);
  // a maya keeping dry under the brim
  const maya = G(
    cut('M136 121C129 119 126 111 130 104C133 98 141 97 146 101C152 105 154 113 160 118C152 122 143 123 136 121Z', '#A5673F', P('M128 108C132 104 139 107 140 114C141 119 138 122 134 122Z', '#EAD9BC') + P('M142 106C148 108 153 114 160 118C152 120 145 117 142 106Z', '#6B4025'), { lift: 0.35 }) +
      cut('M127 102C126 95 131 91 137 92C143 93 145 98 143 103C140 108 129 108 127 102Z', '#7E4627', P('M127 101C130 99 134 101 134 106H127Z', '#EAD9BC'), { lift: 0.2 }) +
      P('M128 99L122 101.500L128 103Z', INK) + E(132.500, 98.500, 1.3, 1.3, '#1F1510') + E(132.200, 98.100, 0.45, 0.45, '#FDF6EB'), 'class="m-nod"');
  const cloud =
    // the rainy side of it, a darker sheet underneath
    cut('M66 58C54 46 74 36 96 40C112 20 150 18 166 32C188 14 236 20 246 38C272 32 306 42 298 58C290 72 236 66 206 72C168 78 92 76 66 58Z', '#8FABAD', P('M60 58C110 62 240 62 306 54V84H60Z', '#76959A'), { edge: '#B9CFCF' }) +
    G(parts.cloud.art, `transform="translate(182 34) scale(.72) translate(${-(parts.cloud.x + parts.cloud.w / 2)} ${-(parts.cloud.y + parts.cloud.h / 2)})"`);
  const drops = [[132, 77, -1], [156, 57, -1], [208, 58, 1], [232, 78, 1]].map(([x, y, d]) => L(`M${x} ${y - 4}Q${x + d * 4} ${y - 10} ${x + d * 8} ${y - 6}`, '#E3F0EC', 1.8)).join('');
  const rings = [[92, 236], [262, 232], [124, 254], [292, 252], [222, 256]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="3" fill="none" stroke="#E3F0EC" stroke-width="1.4"/>`).join('');
  return { w: 360, h: 308, y: -32, svg: paddy + G(rings, 'class="m-rings"') + wet(back) + crow + maya + wet(front) + drops + G(G(cloud, 'transform="translate(0 -30)"'), 'class="m-cloud"') };
}

/* ---------- 5. Laundry day, with a goat ---------- */
function laundry() {
  start('laundry');
  const peg = (x, y) => `<rect x="${x - 1.6}" y="${y - 5}" width="3.200" height="9" rx="1" fill="#816247"/>`;
  const line = 'M136 104C176 130 236 143 270 146C290 149 308 151 322 151C352 146 392 126 432 92';
  const shade = E(262, 240, 150, 9, '#3B4A2E', 'opacity=".16"');
  const socks =
    cut('M182 129L191 132L189 150C189 155 184 158 178 157C174 156 174 152 178 150L181 146Z', '#FDF6EB', P('M170 150H196V162H170Z', '#417B7D') + P('M181 128L192 132V136L180 133Z', '#417B7D'), { lift: 0.5 }) + peg(186, 131);
  const shirt =
    cut('M206 138L214 137C218 143 228 145 233 141L241 143L252 156L244 163L239 158L238 192C228 195 214 194 205 190L208 154L202 158L196 150Z', '#FDF6EB', P('M226 134H256V200H222C230 178 232 156 226 134Z', '#E6D8C2') + L('M223 146L221 191', '#CDBBA0', 1.2) + [154, 165, 176].map((y) => E(224 - (y - 154) * 0.08, y, 1.3, 1.3, '#B69676')).join(''), { lift: 0.8 }) + peg(211, 138) + peg(237, 143);
  const shorts =
    cut('M258 145L292 149L293 158C294 168 294 176 294 182L278 181L276 168L272 180L256 178C257 168 258 156 258 145Z', '#F6CBC6', [[264, 154], [274, 157], [284, 160], [262, 166], [270, 172], [284, 172], [290, 178], [288, 153]].map(([x, y]) => E(x, y, 2.3, 2.3, '#C46864')).join('') + P('M258 144L293 148.500V152L258 148Z', '#C46864'), { lift: 0.7 }) + peg(263, 145) + peg(287, 148);
  // the good shirt, and where it's going
  const stolen =
    cut('M302 150L342 145L350 154L342 163L337 159C338 172 340 184 344 192C347 198 351 200 356 201L352 211C340 212 328 206 320 208C313 209 305 206 301 201C305 188 306 172 305 160L297 165L291 157Z', '#417B7D', [156, 166, 176, 186, 196, 206].map((y, i) => `<path d="M286 ${y}C304 ${y + 3} 330 ${y + 3 + i} 360 ${y + i * 1.6}" stroke="#FDF6EB" stroke-width="3" fill="none"/>`).join('') + P('M326 140H362V216H330C324 190 332 164 326 140Z', INK, 'opacity=".16"') + L('M312 176C322 186 336 196 350 203M316 192C326 197 338 202 350 206', '#2F6366', 1.4), { lift: 0.7 }) + peg(308, 150) + peg(337, 146);
  const leg = (x, y, w, tone, lean = 0) => P(`M${x} ${y}H${x + w}L${x + w - 1 + lean} 232H${x + 1.6 + lean}Z`, tone) + P(`M${x + 1.4 + lean} 230H${x + w - 0.8 + lean}L${x + w + lean} 238H${x + 0.4 + lean}Z`, '#4D3A2C');
  const cream = '#F7E8D3';
  const goat = E(412, 239, 56, 7, '#3B4A2E', 'opacity=".3"') +
    leg(394, 208, 9, '#D9C2A2', -3) + leg(440, 206, 10, '#D9C2A2', 3) +
    L('M460 184C470 178 474 170 470 163', cream, 5) +
    cut('M380 182C386 170 404 168 424 170C446 168 464 174 465 190C466 202 462 212 456 216C434 222 402 222 388 214C380 206 377 194 380 182Z', cream, P('M430 164C452 160 474 172 470 200C462 206 448 200 440 192C432 184 426 174 430 164Z', '#9A6A3E') + P('M376 204C402 216 440 216 468 200V226H376Z', '#D9C2A2') + P('M400 168C408 176 402 186 394 184C388 180 392 170 400 168Z', '#9A6A3E'), { edge: '#FFF7E8', lift: 0.7 }) +
    leg(384, 208, 9.6, cream, 2) + leg(446, 206, 10.6, cream, -1) +
    cut('M382 204C370 196 364 182 364 168L386 158C392 170 402 176 412 180C406 194 394 204 382 204Z', cream, P('M370 194C380 200 392 200 402 190V212H366Z', '#D9C2A2'), { lift: 0.4 }) +
    G(
      // far horn, head, near horn
      P('M378 150C382 132 396 124 410 130C398 132 390 140 388 152Z', '#8D7557') +
      cut('M390 150C384 142 372 142 364 149L346 178C341 187 343 199 351 203C359 206 366 201 370 194C382 188 396 172 390 150Z', cream, P('M382 140H400V196H366C380 184 388 164 382 140Z', '#D9C2A2', 'opacity=".8"') + P('M364 149C372 142 384 142 390 150C386 160 376 162 368 158Z', '#9A6A3E'), { edge: '#FFF7E8', lift: 0.5 }) +
      P('M372 150C374 130 388 118 406 122C392 126 384 136 384 150Z', '#BFA57C') + [128, 134, 141].map((y, i) => L(`M${389 - i * 5.5} ${y - 4}L${393 - i * 4.4} ${y + 1.5}`, '#8D7557', 1.2)).join('') +
      cut('M386 156C398 152 410 158 416 168C404 172 392 168 384 163Z', '#9A6A3E', P('M391 158C400 157 407 162 411 166C402 167 395 165 390 161Z', '#D9A08F'), { lift: 0.3 }) +
      // that look
      E(366.500, 165, 5, 4.2, '#EBC774') + `<rect x="362.500" y="163.600" width="8" height="2.700" rx="1.200" fill="#1F1510"/>` + L('M360.500 161.500C364 158.500 369 158.500 372.500 162', '#6B4A2C', 2.2) +
      E(347.500, 188, 1.8, 1.4, '#7A5540') +
      G(P('M349 197C354 202 362 202 368 195C370 200 368 206 362 208C355 210 349 206 349 197Z', '#E6D3B6') + P('M356 206C355 216 359 224 364 229C367 220 368 211 366 205Z', '#FFF7E8') + L('M350.500 198.500C355 202 362 201 367.500 196.500', '#6B4A2C', 1.5), 'class="m-chew"'),
      '');
  return { w: 520, h: 262, x: -4, y: -6, svg: shade + L(line, INK, 2.6, 'opacity=".16" transform="translate(3 5)"') + L(line, '#F3DFC7', 2.2) + stand('house-main', 90, 238, 1.72) + stand('palm', 424, 226, 1.3, true) + L('M424.500 90L437 93M425 94L437.500 97', '#F3DFC7', 2) + G(socks + shirt + shorts, 'class="m-breeze"') + stolen + goat };
}

/* ---------- 6. Gone fishing ---------- */
function nap() {
  start('nap');
  const weave = ['#C46864', '#FDF6EB', '#417B7D', '#E8A564', '#FDF6EB', '#7B3E3B', '#FDF6EB'];
  const bed = 'M128 170C168 212 326 214 374 168C366 222 316 250 250 250C184 250 138 224 128 170Z';
  let cloth = '';
  for (let i = 0; i < 24; i++) cloth += P(`M${112 + i * 11.4} 160C${116 + i * 11} 190 ${134 + i * 10} 226 ${168 + i * 7} 256H${173 + i * 7}C${142 + i * 10} 226 ${124 + i * 11} 190 ${123.400 + i * 11.4} 160Z`, weave[i % 7]);
  const rope = (d) => L(d, INK, 3.4, 'opacity=".16" transform="translate(3 5)"') + L(d, '#D9B98A', 2.4);
  const sleeper =
    // back edge of the hammock, then the sleeper sunk in it
    P('M128 170C176 190 322 190 374 168C340 214 168 216 128 170Z', '#5A2F2C') +
    cut('M182 204C190 176 236 164 268 172C296 178 318 192 328 206Z', '#F3DFC7', P('M250 160H336V214H262C270 196 266 176 250 160Z', '#D9C0A0') + L('M226 180C232 186 234 194 232 204', '#CDB291', 1.4), { lift: 0.4 }) +
    cut('M286 204C294 182 314 170 330 160L342 172C334 184 326 196 318 206Z', '#417B7D', P('M306 206L342 172L346 210Z', '#2F6366'), { lift: 0.3 }) +
    L('M333 169L352 146', SKIN.shade, 10) + L('M332 168L351 145', SKIN.base, 8.4) +
    // one bare foot, and the toe that does the work
    cut('M343 150C341 140 347 126 354 121C361 118 368 123 367 131C366 141 360 153 353 157C347 158 344 155 343 150Z', '#C58A62', P('M356 116H372V158H352C362 146 364 130 356 116Z', SKIN.base), { lift: 0.4 }) +
    E(352, 119.500, 3.9, 4.3, '#C58A62') + E(358.500, 116.800, 2.7, 3, '#C58A62') + E(363.600, 118, 2.4, 2.7, '#B97D55') + E(367.600, 121, 2.1, 2.4, SKIN.base) + E(370, 125, 1.8, 2.1, SKIN.base) +
    L('M348.500 117.500C350.500 120 354 120 356 117.500', '#FDF6EB', 1.8);
  const arm = L('M206 200C198 216 196 236 200 256', '#8B5838', 9.4) + L('M205 199C197 215 195 235 199 255', SKIN.base, 8) + E(200, 259, 5, 6, SKIN.base) + L('M198 262V268M202 262V267', SKIN.base, 3);
  const hammock = G(
    rope('M68 138C92 146 112 158 130 171') + rope('M68 138C96 142 122 156 140 180') + rope('M437 136C412 146 392 158 372 169') + rope('M437 136C408 140 380 156 360 182') + L('M61 134L77 138M60 139L76 143M429 137L445 133M430 142L446 138', '#D9B98A', 2.6) +
      sleeper + salakot(184, 192, 38, 25) + cut(bed, '#FDF6EB', cloth + P('M120 206C180 252 320 252 380 200V262H120Z', INK, 'opacity=".13"'), { edge: '#FDF6EB', w: 2.4, lift: 1.1 }) + arm,
    'class="m-hammock"');
  // the line runs from the toe to the river
  const fishing = L('M352 116C400 84 478 150 498 322', '#FDF6EB', 1.5) + ripple(498, 329, 24) + ripple(498, 336, 13, 'opacity=".7"') +
    G(E(498, 322, 7, 8.4, '#FDF6EB') + P('M491 321.500A7 8.400 0 0 1 505 321.500Z', '#C46864') + L('M498 313V307', INK, 1.6), 'class="m-bob"');
  const bone = (x, y, r) => G(L('M0 0H20', '#FDF6EB', 1.8) + L('M4 -4V4M8.500 -4.500V4.500M13 -4V4', '#FDF6EB', 1.5) + P('M20 -4.500C27 -4 28 4 20 4.500Z', '#FDF6EB') + E(23, -0.6, 0.9, 0.9, INK) + P('M0 0L-6 -5V5Z', '#FDF6EB'), `transform="translate(${x} ${y}) rotate(${r})"`);
  const cat =
    E(290, 283, 34, 6, '#3B4A2E', 'opacity=".3"') +
    L('M314 278C332 280 338 266 328 258', '#D98B4A', 7) + L('M329.500 259C330 258.500 328.500 257.500 327.500 257', '#3E2C20', 7) +
    cut('M268 282C264 262 272 246 290 246C308 246 318 262 314 282Z', '#FDF6EB', P('M296 240H322V290H300C306 272 304 254 296 240Z', '#D98B4A') + P('M262 270C270 262 276 268 276 284H262Z', '#3E2C20'), { edge: '#FFFDF6', lift: 0.7 }) +
    E(282, 282, 7, 3.6, '#FDF6EB') + E(298, 282, 7, 3.6, '#FDF6EB') +
    G(
      P('M269 230L268 212L282 222Z', '#D98B4A') + P('M311 230L313 212L299 222Z', '#3E2C20') + P('M271.500 226L271 217L278 222Z', '#E9B7A6') + P('M308.500 226L309.800 217L303 222Z', '#7A5C50') +
        cut('M267 236C266 224 277 218 290 218C303 218 314 224 313 236C312 248 302 254 290 254C278 254 268 248 267 236Z', '#FDF6EB', P('M262 212H284C286 224 280 234 266 236Z', '#D98B4A') + P('M298 212H318V238C306 236 298 226 298 212Z', '#3E2C20'), { edge: '#FFFDF6', lift: 0.4 }) +
        // caught in the act
        E(280, 234, 4.6, 5, '#F6E3A8') + E(301, 234, 4.6, 5, '#F6E3A8') + E(277.800, 233.500, 2.1, 3.6, '#1F1510') + E(298.800, 233.500, 2.1, 3.6, '#1F1510') + P('M288 240H293L290.500 243Z', '#C46864') +
        cut('M262 249C272 241 300 240 316 247C302 257 274 257 262 249Z', '#9FC1BE', P('M258 250C276 253 300 253 318 247V260H258Z', '#FDF6EB') + P('M256 238H320V244C300 240 274 242 262 249Z', '#5F9593'), { lift: 0.3 }) + P('M263 249L250 241C253 247 253 251 251 257Z', '#5F9593') + E(308, 246.500, 1.5, 1.5, INK) + L('M299 243C301 246 301 250 299 253', '#6FA3A1', 1.1),
      'class="m-nod"');
  return { w: 550, h: 352, x: -20, y: -12, svg: stand('palm', 82, 272, 1.5) + stand('palm', 424, 272, 1.5, true) + E(250, 276, 110, 9, '#3B4A2E', 'opacity=".2"') + hammock + bone(228, 286, 8) + bone(334, 290, -14) + cat + fishing };
}

/* ---------- what sails through each bend ---------- */
function ducks() {
  start('ducks');
  const duck = (x, y, k, a, b) =>
    G(cut('M-22 0C-26 -8 -30 -12 -36 -14C-28 -16 -20 -14 -14 -13C-4 -18 12 -16 18 -8C20 -4 18 2 14 4H-14C-18 4 -20 2 -22 0Z', a, P('M-16 -10C-4 -14 8 -10 10 -2C0 2 -12 0 -16 -10Z', b) + P('M-24 0H22V8H-24Z', INK, 'opacity=".16"'), { lift: 0.5 }) +
      P('M10 -8C10 -16 12 -22 18 -24L26 -14C22 -10 20 -6 18 -2Z', a) + cut('M12 -26C12 -33 18 -36 24 -34C30 -32 31 -25 27 -21C22 -17 12 -19 12 -26Z', a, '', { lift: 0.3 }) + P('M28 -29C34 -29 39 -27 40 -25C37 -22.500 31 -22 27 -23Z', '#E8A564') + E(23, -28.500, 1.6, 1.6, INK) +
      L('M-26 5Q0 11 24 5', '#E3F0EC', 1.8), `transform="translate(${x} ${y}) scale(${k})"`);
  return { w: 200, h: 66, svg: [[22, 0.4], [52, 0.42], [82, 0.42]].map(([x, k], i) => G(duck(x, 54 - (i % 2), k, '#F3D58F', '#E3BC68'), `class="m-duck" style="--k:${i}"`)).join('') + duck(146, 52, 1.12, '#9A6A3E', '#6E4727') };
}
function slipper() {
  start('slipper');
  const sole = 'M6 40C2 30 12 24 26 26C40 28 54 24 70 22C90 20 106 28 104 40C102 52 84 56 68 53C52 50 42 52 28 54C14 55 8 48 6 40Z';
  return {
    w: 116, h: 70,
    svg: G(E(56, 52, 50, 9, '#163537', 'opacity=".3"') +
      P(sole, '#2B4F55', 'transform="translate(0 5)"') + cut(sole, '#EBA586', P('M6 40C2 30 12 24 26 26C40 28 54 24 70 22C90 20 106 28 104 40L98 40C98 32 86 26 70 28C54 30 40 34 26 32C16 31 10 34 12 42Z', '#F8CDB6') + [36, 46, 56].map((x) => L(`M${x} 36V46`, '#D28B6B', 1.4, 'opacity=".7"')).join(''), { edge: '#F8CDB6', w: 1, lift: 0 }) +
      // the captain
      cut('M22 36C20 24 28 16 40 16C52 16 58 26 54 37C46 41 30 41 22 36Z', '#6E8262', P('M28 38C30 30 46 30 49 38Z', '#DDE3BF') + P('M42 12H60V42H46C50 32 48 20 42 12Z', '#56684A'), { lift: 0.4 }) +
      E(31, 16, 5.6, 5.4, '#6E8262') + E(46, 16, 5.6, 5.4, '#56684A') + E(31.800, 15.500, 3.4, 3.6, '#FDF6EB') + E(46.800, 15.500, 3.4, 3.6, '#FDF6EB') + E(33, 15.500, 1.8, 2.4, INK) + E(48, 15.500, 1.8, 2.4, INK) +
      L('M29 26C35 31 45 31 51 25.500', '#33432F', 1.8) + P('M20 38C14 36 14 42 19 42L28 41Z', '#6E8262') + P('M55 38C61 36 61 42 56 42L47 41Z', '#56684A') +
      // the strap
      L('M92 38C82 30 72 26 60 27', '#417B7D', 5) + L('M92 38C82 44 72 48 60 48', '#417B7D', 5) + L('M91 37C82 30 72 26 61 26.500', '#6FA3A1', 1.2) + E(92, 38, 3, 2.4, '#2B4F55'), 'class="m-bobbing"') + ripple(34, 60, 24) + ripple(86, 58, 20),
  };
}
function paperboat() {
  start('paperboat');
  return {
    w: 116, h: 84,
    svg: E(58, 70, 46, 8, '#163537', 'opacity=".28"') +
      cut('M34 44L58 8L82 44Z', '#FDF6EB', P('M58 8L82 44H58Z', '#E6D8C2'), { edge: '#FFFDF6', w: 1, lift: 0.8 }) +
      cut('M6 36L34 46H82L110 36L90 68H26Z', '#FDF6EB', P('M6 36L34 46L46 68H26Z', '#EFE4CE') + P('M110 36L82 46L70 68H90Z', '#D9C9AE') + P('M34 46H82L70 68H46Z', '#F8EEDD') + [51, 56, 61].map((y) => L(`M44 ${y}H72`, '#9FC1BE', 0.9)).join(''), { edge: '#FFFDF6', w: 1, lift: 0.8 }) +
      P('M58 10V-2L70 3L58 7Z', '#C46864') + L('M58 10V-2', '#816247', 1.4) + L('M10 71Q58 80 106 71', '#E3F0EC', 2.2) + ripple(58, 79, 26, 'opacity=".7"'),
    y: -4,
  };
}

/** Everything, by name. `w`, `h`, `x`, `y` are its viewBox. */
export const moments = () => ({ carabao: carabao(), raft: raft(), net: net(), rain: rain(), laundry: laundry(), nap: nap(), ducks: ducks(), slipper: slipper(), paperboat: paperboat() });
