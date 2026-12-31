import { field } from './field.js'; import { passes } from './passes.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], root = document.documentElement;
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, seg = (p, a, b) => cl((p - a) / (b - a)), ss = (p, a, b) => { p = seg(p, a, b); return p * p * (3 - 2 * p) };
const still = matchMedia('(prefers-reduced-motion:reduce)').matches, canvas = $('#field');
// opened from a folder, a browser keeps the photographs from the page: the single file beside it carries them inside
if (location.protocol == 'file:' && !window.PIX) location.replace('PHASORA.html');
let gl; try { gl = field(canvas) } catch (e) { console.error(e) } if (!gl) root.classList.add('flat');
// if the graphics card or the browser refuses, the page goes on with plain photographs, never with an empty screen
function plain(e) { if (!gl) return; console.warn('plain photographs', e?.message || e?.type); gl = null; root.classList.add('flat'); if (W) size() }
canvas.addEventListener('webglcontextlost', plain);
let W, H, tall, box = {}, dirty = 1, born = 0; const ids = ['open', 'come', 'turn', 'lights', 'pass', 'gear', 'end'], LIME = [.835, .969, .216], VIOLET = [.459, .278, .910];

// The figures are drawn once as soft masks: red is the shape, green the same shape out of focus
function mask(w, h, paint) { const c = document.createElement('canvas'), s = document.createElement('canvas'), o = document.createElement('canvas'); c.width = o.width = w; c.height = o.height = h; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; paint(g, w, h);
  s.width = Math.max(4, w / 26 | 0); s.height = Math.max(4, h / 26 | 0); const q = s.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(c, 0, 0, s.width, s.height); const r = o.getContext('2d'); r.imageSmoothingQuality = 'high'; r.fillStyle = '#f00'; r.fillRect(0, 0, w, h); r.globalCompositeOperation = 'multiply'; r.drawImage(c, 0, 0);
  const t = document.createElement('canvas'); t.width = w; t.height = h; const u = t.getContext('2d'); u.imageSmoothingQuality = 'high'; u.fillStyle = '#0f0'; u.fillRect(0, 0, w, h); u.globalCompositeOperation = 'multiply'; u.drawImage(s, 0, 0, w, h); r.globalCompositeOperation = 'lighter'; r.drawImage(t, 0, 0); return o }

const sheets = $$('.lit'), lamps = $$('#lamps button'), words = $$('.word'), slats = { x: .5, y: .5, tx: .5, ty: .5, on: 0 };
function fitWords() { for (const o of live) { o.w0 = cl(o.w, 70, 102); o.l.forEach(e => e.style.cssText = '') } for (const e of words) { const t = e.closest('.lit') ? cl(+e.dataset.w, 70, 102) : +e.dataset.w, room = (tall ? W : W * .53) - 2 * Math.max(16, W * .035); e.style.fontStretch = t + '%'; e.style.fontSize = '100px'; const f = Math.min(room / e.firstElementChild.offsetWidth * 100, H * (tall ? .3 : .30)); e.style.fontSize = f + 'px' } }
function size() { const w0 = W, h0 = H; W = innerWidth; H = $('#view').offsetHeight || innerHeight; tall = W / H < .9; const d = Math.min(devicePixelRatio || 1, 1.5); if (gl && (w0 != W || h0 != H)) { gl.size(Math.round(W * d), Math.round(H * d)); }
  for (const id of ids) { const e = $('#' + id); box[id] = [e.getBoundingClientRect().top + scrollY, e.offsetHeight] } if (w0 != W || h0 != H) fitWords(); dirty = 1 }

// letters under the pointer take room from their neighbours; the line keeps its width
const live = words.filter(e => e.closest('.lit')).map(e => { const sp = e.firstElementChild, t = sp.textContent; sp.setAttribute('role', 'img'); sp.setAttribute('aria-label', t); sp.innerHTML = [...t].map(c => `<i aria-hidden="true">${c}</i>`).join(''); return { e, w: +e.dataset.w, l: [...sp.children], v: [...t].map(() => 0) } });
function breathe(t) { const o = live[act]; if (!o || still) return; const n = o.l.length, px = slats.x * n - .5, near = slats.on * ss(slats.y, .35, .7); const g = o.l.map((_, i) => near * Math.exp(-((i - px) ** 2) / 1.3) + (1 - near) * (.5 + .5 * Math.sin(t * 1.1 - i * .9)) * .45), m = g.reduce((a, b) => a + b, 0) / n; o.l.forEach((e, i) => { const q = o.v[i] = mix(o.v[i], g[i] - m, .12); e.style.fontStretch = cl(o.w0 + q * 46, 62, 125).toFixed(1) + '%'; e.style.fontWeight = cl(800 + q * 120, 600, 900).toFixed(0) }) }
let y = scrollY, last = performance.now(), act = -2, torch = 0;
const prog = id => (y - box[id][0]) / Math.max(1, box[id][1] - H), N = () => Math.round(H / (tall ? 15 : 17));
let blow = null; const hit = () => { if (!blow) return; const q = (performance.now() - blow[2]) / 1000; if (q > 2.4) return blow = null; return [blow[0], blow[1], q * .85, Math.exp(-q * 1.5)] };
addEventListener('pointerdown', e => { if (!still && !e.target.closest('a,button,.pass')) blow = [e.clientX / W, e.clientY / H, performance.now()] }, { passive: true });
function scene(t) {
  let id = 'open'; for (const k of ids) if (y >= box[k][0] - (k == 'gear' || k == 'pass' ? H : 0)) id = k; const p = prog(id), a = W / H, ptr = [slats.x, slats.y], lens = still ? 0 : slats.on;
  // the mark is a doorway: it stands in the first picture and grows until the second one is all there is
  const door = (g, at, h, spin) => { const z = h * Math.pow(26, g), r = spin * (1 - g), S = [.262, -.335], c = Math.cos(r), n = Math.sin(r), k = ss(g, 0, .55), o = [(c * S[0] + n * S[1]), (-n * S[0] + c * S[1])], from = [at[0] * a + o[0] * h, at[1] + o[1] * h], to = [a / 2, .5]; return { em: [mix(from[0], to[0], k) - o[0] * z, mix(from[1], to[1], k) - o[1] * z, z, 0], rot: r, win: ss(g, .74, 1) } };
  if (id == 'open') { const g = seg(p, .42, .96), e = still ? 1 : ss(born, .5, 2.2), h = tall ? a * .92 : .62;
    return { kind: 5, a: 'gate', b: 'panes', ca: [.5, tall ? .5 : .5, mix(1.0, 1.35, ss(p, 0, .96)) + (still ? 0 : .06 * (1 - ss(born, 0, 3)))], cb: [.5, .62, mix(1.02, 1.12, p)], n: N() * .9, emP: e, txP: still ? 0 : .62 * (1 - ss(born, .1, 1.4)), ...door(g * g * .35 + g * .65, [.5, tall ? .56 : .62], h * mix(.7, 1, e), still ? 0 : Math.sin(t * .3) * .3 - p * 3.4), ptr, hit: hit(), lens } }
  if (id == 'come') { const k = still ? (p > .45 ? 1 : 0) : seg(p, .1, .6); return { kind: 1, a: 'panes', b: 'hall', ca: [.5, .62, 1.12 + .2 * p], cb: [tall ? mix(.17, .5, ss(p, .5, .95)) : .5, .5, mix(1.12, 1.0, ss(p, .3, 1))], n: tall ? 9 : 22, k } }
  if (id == 'turn') return { kind: 4, a: 'hall', b: 'planes', ca: [.5, .5, 1], n: tall ? 15 : 13, k: still ? +(p > .5) : seg(p, .02, .94) };
  if (id == 'gear') { const q = (y - box.gear[0] + H) / box.gear[1], k = still ? 1 : ss(q, .12, .56); return { kind: 2, a: 'merch', ca: gearCam(p), n: tall ? 9 : 26, k, paper: VIOLET, ptr, lens } }
  if (id == 'end') { const s = { a: 'board', ca: [tall ? mix(.30, .72, ss(p, .24, .52)) : .5, .5, tall ? 1 : mix(1.14, 1, ss(p, 0, .5))] }; const u = seg(p, .56, .72), g = seg(p, .68, .93); if (u <= 0) return { ...s, kind: 3, k: still ? 1 : seg(p, 0, .5) };
    return { ...s, kind: 5, b: 'gate', cb: [.5, .5, mix(1.2, 1, ss(p, .7, 1))], n: N() * .9, emP: ss(u, 0, .6), ...door(g, [tall ? .5 : .30, .47], (tall ? a * .9 : .7) * mix(.5, 1, ss(u, 0, 1)), still ? 0 : (1 - u) * 2.4 - p * 1.5), ptr, lens, hit: hit() } }
  return null }
const gearCam = p => [tall ? mix(.24, .80, ss(p, .02, .95)) : .5, .5, 1];

const tags = $$('#gear li').map(e => [e, ...e.dataset.at.split(' ').map(Number)]), LAMP = [[.10, .30], [.42, .58], [.70, .86]];
function dom(t) {
  let p = prog('open'); if (p < 1.3) { $('#open .in').style.opacity = 1 - ss(p, .40, .50); $('#dusk').style.opacity = ss(p, .10, .17) * (1 - ss(p, .40, .50)); $('#dates').style.opacity = 1 - ss(p, .05, .12) }
  p = prog('come'); if (p > -.4 && p < 1.4) { const e = $('#inside'); e.style.setProperty('--k', still ? +(p > .5) : ss(p, .56, .74)); e.style.visibility = p > .54 ? '' : 'hidden' }
  p = prog('lights'); if (p > -1 && p < 1.5) { const hx = slats.x * 100, hy = slats.y * 100; let on = -1;
    sheets.forEach((e, i) => { const g = still ? +(p > LAMP[i][1]) : ss(p, ...LAMP[i]), first = i == 0 || p > LAMP[i - 1][1] + .02, rad = first ? torch * (tall ? 13 : 15) : 0, r = mix(rad, 150, g); if (g > .5) on = i; e.style.clipPath = g >= 1 ? 'none' : `circle(${r.toFixed(2)}vmax at ${mix(hx, 50, g * .5).toFixed(2)}% ${mix(hy, 50, g * .5).toFixed(2)}%)`; e.style.visibility = r > .05 ? '' : 'hidden' });
    if (on != act) { act = on; sheets.forEach((e, i) => e.classList.toggle('now', i == on)); lamps.forEach((e, i) => e.setAttribute('aria-pressed', i == on)); $('#lights').dataset.on = on } if (p < .3) $('.print img').style.transform = `scale(${(1.08 + (still ? 0 : .1 * ss(p, 0, .3))).toFixed(3)}) translate(${(still ? 0 : (.5 - slats.x) * 2.4).toFixed(2)}%,${(still ? 0 : (.5 - slats.y) * 2.4).toFixed(2)}%)`; $('#hint').style.opacity = 1 - ss(p, .03, .1) }
  p = prog('gear'); const q = (y - box.gear[0] + H) / box.gear[1]; if (q > 0 && q < 1.4 && gl) { const c = gl.cam('merch', gearCam(p)), v = still ? 1 : ss(q, .54, .62); for (const [e, x, yy] of tags) { e.style.transform = `translate(${(((x - c[0]) / (2 * c[2]) + .5) * W).toFixed(1)}px,${(((yy - c[1]) / (2 * c[3]) + .5) * H).toFixed(1)}px)`; e.style.opacity = v } }
  p = prog('end'); $('#end .in').style.opacity = ss(p, .92, .98); $('#end .in').style.visibility = p > .91 ? '' : 'hidden'; root.classList.toggle('last', p > .8);
}
function frame(now) { requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000); last = now; born += dt; const to = scrollY, was = y; y = still || Math.abs(to - y) > 2.5 * H ? to : y + (to - y) * (1 - Math.exp(-dt * 10)); if (Math.abs(to - y) < .3) y = to; const sx = slats.x, k = 1 - Math.exp(-dt * 9); slats.x += (slats.tx - slats.x) * k; slats.y += (slats.ty - slats.y) * k; torch += ((slats.on ? 1 : prog('lights') < .3 ? .9 : 0) - torch) * k;
  const t = still ? 2 : now / 1000, moved = y != was || dirty || Math.abs(slats.x - sx) > 1e-5 || born < 1; if (moved) dom(t); if (y > box.lights[0] - H && y < box.lights[0] + box.lights[1]) breathe(t); const s = scene(t); canvas.style.visibility = s ? 'visible' : 'hidden'; if (s && gl && (moved || !still) && gl.tex.mark && !document.hidden && gl.tex[s.a] && gl.tex[s.b || s.a]) { gl.draw(s, t % 600); root.classList.add('drawn') } dirty = 0 }
addEventListener('pointermove', e => { if (e.pointerType == 'touch') return; slats.tx = e.clientX / W; slats.ty = e.clientY / H; slats.on = 1 }, { passive: true }); root.addEventListener('pointerleave', () => slats.on = 0);
const goLamp = i => scrollTo({ top: box.lights[0] + (LAMP[i][1] + .03) * (box.lights[1] - H), behavior: still ? 'auto' : 'smooth' });
lamps.forEach((e, i) => e.onclick = () => goLamp(i)); $$('[data-lamp]').forEach(e => e.onclick = v => { v.preventDefault(); goLamp(+e.dataset.lamp) });
async function start() { await document.fonts.load('800 100px Archivo'); if (gl) { const d = $('#m path').getAttribute('d'); gl.put('mark', mask(1024, 1024, g => { g.translate(12, 12); g.scale(1000 / 1360, 1000 / 1360); g.fill(new Path2D(d), 'evenodd') })) } size(); if (matchMedia('(pointer:coarse)').matches) { slats.tx = .5; slats.ty = .36 } passes({ still, dirty: () => dirty = 1 });
  root.classList.add('ready'); if (gl) await Promise.all([gl.load('gate', 'img/gate.webp'), gl.load('panes', 'img/o2.webp')]).catch(plain); requestAnimationFrame(frame); if (gl) for (const [n, f] of [['hall', 'hall'], ['planes', 'o3'], ['merch', 'merch'], ['board', 'board']]) gl.load(n, `img/${f}.webp`).then(() => dirty = 1).catch(plain) }
addEventListener('resize', size); addEventListener('load', size); new ResizeObserver(() => box.open && size()).observe($('main')); start();
