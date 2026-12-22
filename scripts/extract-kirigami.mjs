// Extracts the KIRIGAMI scene (openlanding.page, MIT, © 2026 Famanias) into src/kirigami/.
// The art is copied byte for byte except for one piece: the torii becomes a bamboo arko
// (scripts/arko.mjs). The engine gets a few small, checked patches.
//
//   npm run kirigami -- <path to kirigami.html>
//
// Outputs (all committed):
//   src/kirigami/scene.html   server-rendered markup React hydrates (#standalone-root contents)
//   public/kirigami/kirigami.js  the patched React + GSAP bundle (served as-is, deferred)
//   src/kirigami/LICENSE.md   the template's MIT notice
// public/kirigami/mindanao.js (the Mindanao additions) is ours and hand-written, not generated.
// The template's 450 KB stylesheet is dropped on purpose: the scene styles itself inline,
// and the stylesheet only served the demo control panel, which we never show.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ARKO } from './arko.mjs';

const src = process.argv[2];
if (!src) {
  console.error('usage: npm run kirigami -- <path to kirigami.html>');
  process.exit(1);
}
const html = readFileSync(src, 'utf8');
const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'kirigami');
mkdirSync(out, { recursive: true });

// --- licence -------------------------------------------------------------
const lic = html.match(/<!-- openlanding\.page:license\s*([\s\S]*?)-->/);
if (!lic) throw new Error('MIT notice not found');
writeFileSync(join(out, 'LICENSE.md'),
  '# KIRIGAMI scene licence\n\nThe hero scene is adapted from KIRIGAMI on openlanding.page.\n' +
  'Our changes: small engine patches (see scripts/extract-kirigami.mjs), a bamboo arko in place of the torii (scripts/arko.mjs),\n' +
  'and the Mindanao additions in public/kirigami/mindanao.js.\n\n```\n' +
  lic[1].trim() + '\n```\n');

// --- markup --------------------------------------------------------------
const open = '<div id="standalone-root" style="display:contents">';
const start = html.indexOf(open);
const scriptAt = html.indexOf('<script', start);
if (start < 0 || scriptAt < 0) throw new Error('scene markup not found');
const root = html.slice(start, scriptAt).trimEnd();
if (!root.endsWith('</div>')) throw new Error('unexpected root markup end');
// The demo control panel's launcher is server-rendered, but we start with the UI hidden,
// so React would render nothing there. Drop it here too, or hydration fails (React #418).
let scene = root.slice(open.length, -'</div>'.length);
const ctl = scene.lastIndexOf('<div class="pointer-events-none fixed right-4 top-4 z-50');
if (ctl < 0 || !scene.endsWith('</button></div></main>')) throw new Error('control panel markup not found');
scene = scene.slice(0, ctl) + '</main>';
// Clouds and houses are decorative toys: keep them clickable but out of the Tab order.
const tabbable = (scene.match(/tabindex="0"/g) ?? []).length;
if (tabbable === 0) throw new Error('expected tabbable clouds/houses in the scene markup');
scene = scene.replaceAll('tabindex="0"', 'tabindex="-1"');
// The gate: same group, same place and ground shadow, our own art inside.
const gate = { open: '<g id="kirigami-torii-position" transform="translate(836, 526)"><g id="kirigami-torii-gate">', close: '</g></g></g><g data-depth-layer="5"' };
const g0 = scene.indexOf(gate.open);
const g1 = scene.indexOf(gate.close, g0);
if (g0 < 0 || g1 < 0 || scene.split('torii gate').length !== 2) throw new Error('torii not found in the scene markup');
scene = scene.slice(0, g0) + `<g id="kirigami-arko-position" transform="translate(836, 526)"><g id="kirigami-arko">${ARKO}` + scene.slice(g1);
scene = scene.replace('torii gate', 'bamboo arch');
if (/torii/i.test(scene)) throw new Error('torii left in the scene markup');
writeFileSync(join(out, 'scene.html'), scene);

// --- engine --------------------------------------------------------------
const body = html.slice(html.indexOf('<body'));
let js = body.match(/<script>([\s\S]*?)<\/script>/)[1];
function patch(name, from, to) {
  const n = js.split(from).length - 1;
  if (n !== 1) throw new Error(`patch "${name}": expected 1 match, found ${n}`);
  js = js.replace(from, to);
}
// 1. Demo control panel: hidden, and the H shortcut no longer opens it.
patch('hide panel',
  '[t,l]=(0,Pe.useState)(!1),[u,o]=(0,Pe.useState)(!1)',
  '[t,l]=(0,Pe.useState)(!1),[u,o]=(0,Pe.useState)(!0)');
// 2. Arrive unfolded. All eight paper layers are groups inside one big SVG, so replaying the
//    unfold redraws the whole drawing on every frame while the browser is still painting it for
//    the first time, and the scene flashed in half-drawn on first load. React hydrates the
//    unfolded tree the server rendered and stays there; KirigamiHero.astro fades the stage in
//    instead (a composited fade, no redraw). The effect still fires `kirigami:ready` so add-ons
//    (public/kirigami/mindanao.js) only touch the DOM once React owns it.
patch('no H toggle + ready signal',
  '(0,Pe.useEffect)(()=>{let g=h=>{if(h.key==="h"||h.key==="H"){',
  '(0,Pe.useEffect)(()=>{window.__kirigamiReady=!0,window.dispatchEvent(new Event("kirigami:ready"))},[]),(0,Pe.useEffect)(()=>{let g=h=>{if(!1){');
// 3. No wheel hijack (it blocked page scrolling). The scene keeps animating while it's on
//    screen and pauses (ambient motion and petals) once it isn't. This uses an
//    IntersectionObserver, not scroll events: re-rendering the whole scene on every scroll
//    event made the background flicker.
patch('pause off screen',
  'let g=h=>{if(h.target?.closest("aside"))return;h.preventDefault();let C=h.deltaY*55e-5;a(S=>({...S,isPlayingUnfold:!1,unfoldProgress:Xt(S.unfoldProgress+C)}))};return window.addEventListener("wheel",g,{passive:!1}),()=>window.removeEventListener("wheel",g)',
  'let g=new IntersectionObserver(([en])=>{let on=en.isIntersecting;a(S=>S.ambientMotion===on&&S.petalsEnabled===on?S:({...S,ambientMotion:on,petalsEnabled:on}))}),el=document.querySelector(".kirigami-stage");return el&&g.observe(el),()=>g.disconnect()');

// 4. No pointer parallax. It shifts eight full-size paper layers on every pointer frame,
//    which forces a full SVG redraw and made the scene flicker on hover (also in the
//    original template). Wind, petals, cloud hover and house clicks all stay.
patch('no parallax',
  'var dL={unfoldProgress:1,isPlayingUnfold:!1,ambientMotion:!0,parallaxEnabled:!0',
  'var dL={unfoldProgress:1,isPlayingUnfold:!1,ambientMotion:!0,parallaxEnabled:!1');
// 5. Clouds and houses out of the Tab order (matches the markup change above).
patch('cloud tabindex', 'tabIndex:l?0:void 0', 'tabIndex:l?-1:void 0');
patch('house tabindex', 'tabIndex:t?0:void 0', 'tabIndex:t?-1:void 0');
// 6. Ignore resizes from a phone's address bar showing and hiding while you scroll:
//    re-fit the camera only when the width changes or the height changes a lot.
patch('stable camera on scroll',
  '(0,Te.useEffect)(()=>{let E=()=>{let F=Dc(window.innerWidth,window.innerHeight);C(F),L?.(F)};',
  '(0,Te.useEffect)(()=>{let W0=0,H0=0,E=()=>{let w=window.innerWidth,hh=window.innerHeight;if(w===W0&&Math.abs(hh-H0)<hh*.25)return;W0=w,H0=hh;let F=Dc(w,hh);C(F),L?.(F)};');

// 7. The gate's component draws the same arko as the markup above, so hydrating changes nothing.
//    It keeps the template's ref, so it still folds with its layer.
const c0 = js.indexOf('var Yx=({toriiRef:e,shadowsEnabled:a})=>');
const c1 = js.indexOf(';var Mu=', c0);
if (c0 < 0 || c1 < 0) throw new Error('torii component not found');
js = js.slice(0, c0) +
  `var Yx=({toriiRef:e})=>m("g",{id:"kirigami-arko-position",transform:"translate(836, 526)",children:m("g",{ref:e,id:"kirigami-arko",dangerouslySetInnerHTML:{__html:${JSON.stringify(ARKO)}}})})` +
  js.slice(c1);
patch('scene label', 'torii gate', 'bamboo arch');

const pub = join(out, '..', '..', 'public', 'kirigami');
mkdirSync(pub, { recursive: true });
writeFileSync(join(pub, 'kirigami.js'),
  '/*! KIRIGAMI scene, openlanding.page, MIT © 2026 Famanias. Patched for ninoredoble.is-a.dev; see LICENSE.md. */\n' + js);
console.log('kirigami: scene.html %d KB, kirigami.js %d KB', Math.round(root.length / 1024), Math.round(js.length / 1024));
