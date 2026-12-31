{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e };
const picture = src => { const i = new Image; i.src = src; return i };
const seen = (e, fn, at = .35) => { const o = new IntersectionObserver(x => { if (x.some(y => y.isIntersecting)) { o.disconnect(); fn() } }, {threshold:at}); o.observe(e) };
const press = (group, b) => $$('button:not(.flow)', group).forEach(x => x.setAttribute('aria-pressed', x === b));

/* ---------- menu ----------
   The bar and its lists are menu/mas-menu.js, shared by all the MAS-AI sites and not edited here. Ours is only the thin line under it once the page has moved */
const menu = $('mas-menu'), underline = () => menu.classList.toggle('on', scrollY > innerHeight * .9);
addEventListener('scroll', underline, {passive:true}); underline();

/* on a phone each marker ends where the heading below it ends */
const reach = () => $$('.near').forEach(n => { n.style.height = ''; const h = innerWidth <= 900 && $('h2,h3', n.nextElementSibling); if (h) n.style.height = h.getBoundingClientRect().bottom - n.getBoundingClientRect().top + 'px' });
reach(); addEventListener('resize', reach); document.fonts.ready.then(reach);
/* Daena's script looks again only once the page rests, so while it moves a note leaves as soon as a heading gets close */
{ let tip, tick = 0; const heads = $$('h1,h2,h3'); addEventListener('scroll', () => { tick ||= requestAnimationFrame(() => { tick = 0;
  tip ||= [...document.body.children].map(e => e.shadowRoot && e.shadowRoot.querySelector('.tip')).find(Boolean); if (!tip || !tip.classList.contains('on')) return;
  const t = tip.getBoundingClientRect(); if (heads.some(h => { const r = h.getBoundingClientRect(); return h.offsetParent && r.width && r.left < t.right && r.right > t.left && r.top < t.bottom + 36 && r.bottom > t.top - 8 && +getComputedStyle(h.closest('.cap') || h).opacity > .1 })) tip.classList.remove('on') }) }, {passive:true}) }
/* ---------- choices that go round by themselves ----------
   Only while they are in view. Touching one takes over at once, and it carries on after HOLD. Typing in a field stops it for good.
   o.n: how many steps. o.go(i): show step i. o.ms: how long to read it, a number or a function of i. o.rest(): undo a running animation. */
const HOLD = 8000, SETTLE = 900; // a section arrives and Daena turns first, then its choices begin
function flow(box, slot, o) {
  if (calm) return {at() {}, stop() {}};
  let i = o.from || 0, timer = 0, near = false, off = false;
  const ms = () => typeof o.ms === 'function' ? o.ms(i) : o.ms || 3600, live = $$('[aria-live]', o.box || box).concat((o.box || box).matches('[aria-live]') ? [o.box || box] : []);
  const btn = el('button', {type:'button', className:'flow', ariaLabel:'Pause this example'}); btn.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17"/><circle class="go-round" cx="20" cy="20" r="17" pathLength="100"/><path d="M15.5 13.5v13M24.5 13.5v13"/></svg>';
  if (slot) slot.append(btn);
  const wait = (t, fresh) => { clearTimeout(timer); btn.classList.remove('run'); if (off || !near || document.hidden) return; if (fresh) { btn.style.setProperty('--ms', t + 'ms'); void btn.offsetWidth; btn.classList.add('run') } timer = setTimeout(next, t) };
  const next = () => { live.forEach(e => e.setAttribute('aria-live', 'off')); i = (i + 1) % o.n; o.go(i); wait(ms(), true) };
  let begin = 0; const halt = () => { clearTimeout(begin); if (o.rest) o.rest() };
  const held = () => { live.forEach(e => e.setAttribute('aria-live', 'polite')); halt(); wait(HOLD) };
  const mine = e => { if (e.isTrusted && !btn.contains(e.target)) held() };
  for (const t of ['pointerdown', 'keydown', 'input']) (o.box || box).addEventListener(t, mine);
  btn.onclick = () => { off = !off; btn.classList.toggle('off', off); btn.ariaLabel = off ? 'Play this example' : 'Pause this example'; $('path', btn).setAttribute('d', off ? 'M16.5 13l10 7-10 7z' : 'M15.5 13.5v13M24.5 13.5v13'); if (off) { clearTimeout(timer); btn.classList.remove('run'); halt() } else next() };
  new IntersectionObserver(([e]) => { near = e.isIntersecting; if (!near) { clearTimeout(timer); btn.classList.remove('run'); halt(); return } if (o.start && !off) begin = setTimeout(o.start, SETTLE); wait(Math.max(ms(), 1800) + SETTLE, true) }, {threshold:o.at || .5}).observe(box);
  document.addEventListener('visibilitychange', () => near && wait(ms(), true));
  return {at(k) { i = k }, stop() { off = true; clearTimeout(timer); btn.remove() }};
}
/* keep the chosen name in view in a row that scrolls sideways, without moving the page */
const reveal = (row, b) => { if (row.scrollWidth > row.clientWidth + 4) row.scrollTo({left:row.scrollLeft + b.getBoundingClientRect().left - row.getBoundingClientRect().left - (row.clientWidth - b.offsetWidth) / 2, behavior:calm ? 'auto' : 'smooth'}) };
/* a film starts by itself each time it comes into view, from above or below, and rests when it has left. film.js (shared by the MAS-AI sites, not edited here)
   plays the video, or draws the same file where a phone refuses to play it. If neither works the still picture stays, and a tap plays the real video.
   o.btn: a small pause button. o.loop. o.come(), o.leave(): as it comes into view and leaves it. o.say(): it started or stopped. o.tick(): every frame while it moves.
   film.stopped: the visitor's own pause, or less motion asked for. "real": the real video, on a visitor's tap, on a phone that refuses it otherwise */
function autoFilm(v, box, src, o = {}) {
  const f = new Film(v, src, {loop:!!o.loop}); let near = false, real = false, peek = false, dead = false, raf = 0;
  const tick = () => { raf = 0; if (o.tick) o.tick(); if (!film.paused) raf = requestAnimationFrame(tick) };
  const say = () => { if (o.btn) { const p = film.paused; o.btn.ariaLabel = p ? 'Play the film' : 'Pause the film'; $('path', o.btn).setAttribute('d', p ? 'M16.5 13l10 7-10 7z' : 'M15.5 13.5v13M24.5 13.5v13'); o.btn.classList.toggle('off', p) } if (o.say) o.say(); raf ||= requestAnimationFrame(tick) };
  const takeReal = (sound, t) => { film.rest(); real = true; if (!v.getAttribute('src')) v.src = src; v.muted = !sound; v.currentTime = t; f.c.style.opacity = 0; v.style.opacity = 1; v.play().catch(e => { if (e.name !== 'AbortError') { leaveReal(); film.go() } }); say() };
  const leaveReal = () => { real = false; v.pause(); v.muted = true; v.style.opacity = 0; f.currentTime = v.currentTime || 0; say() };
  const film = {stopped:calm,
    get source() { return real || !f.drawn ? v : f.c }, get moved() { return this.source === v ? v.readyState > 1 && v.played.length > 0 : f.c.width > 1 },
    get paused() { return peek || (real ? v.paused : !f.wants || dead) }, get time() { return real ? v.currentTime : f.currentTime }, get loud() { return !v.muted },
    run() { peek = dead = false; if (real) v.play().catch(leaveReal); else f.play().then(ok => { dead = !ok; if (ok && f.wants && !f.drawn) f.shown = true; say() }); say() },
    rest() { peek = false; if (real) v.pause(); else f.pause(); say() },
    go() { if (near && !film.stopped && film.paused) film.run() },
    tapped() { if (dead) takeReal(false, f.t); else film.run() }, // from a tap only
    play() { film.stopped = false; film.tapped() }, toggle() { if (film.paused) film.play(); else { film.stopped = true; film.rest() } },
    /* go to a moment. While it is paused, a drawn film has to run for one picture */
    seek(t) { if (real) return void (v.currentTime = t); f.load(); f.currentTime = t; if (f.drawn && !f.wants) { peek = true; f.play().then(ok => { if (!ok) { peek = false; dead = true } }) } },
    /* sound only ever starts from a tap, and that tap may play the real video on any phone */
    sound(on, t = 0) { if (on && f.drawn) { film.stopped = false; takeReal(true, t) } else if (on) { v.muted = false; f.currentTime = t; film.play() } else if (real) { const go = !v.paused; leaveReal(); if (go) film.run() } else v.muted = true; say() }
  };
  f.addEventListener('play', () => { if (peek) { peek = false; f.pause() } say() }); f.addEventListener('ended', say); for (const e of ['play', 'pause']) v.addEventListener(e, say); v.addEventListener('seeked', () => { if (!real && !f.drawn && !f.wants && near) f.shown = true; say() });
  new IntersectionObserver(all => { const e = all[all.length - 1], was = near; near = e.intersectionRatio > .29 || was && e.isIntersecting; if (near && !was) { if (o.come) o.come(f); film.go() } else if (!near && was) { film.rest(); if (real) leaveReal(); v.muted = true; if (o.leave) o.leave(); say() } }, {threshold:[0, .3]}).observe(box);
  /* ready a screen before it is seen; a drawn one gives its memory back when it is that far away again */
  if (!calm) new IntersectionObserver(all => { if (all[all.length - 1].isIntersecting) f.load(); else if (f.drawn && !near) f.drop() }, {rootMargin:'100% 0px'}).observe(box);
  box.addEventListener('click', () => { if (!film.paused || !dead && (f.ended || calm && !o.btn)) return; film.play() });
  if (o.btn) { o.btn.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true"><path/></svg>'; o.btn.onclick = film.toggle } say();
  return film;
}
/* browsers decode the same film one colour step apart, enough to show a faint box: measure its floor, then shift it onto the page colour */
const PAPER = getComputedStyle(document.documentElement).getPropertyValue('--ground').trim().match(/[a-f\d]{2}/gi).map(h => parseInt(h, 16));
const floorOff = (src, w, h) => { const c = el('canvas', {width:16, height:16}), g = c.getContext('2d', {willReadFrequently:true}); g.drawImage(src, w * .02, h * .02, 16, 16, 0, 0, 16, 16); const d = g.getImageData(0, 0, 16, 16).data; return PAPER.map((p, k) => { const v = []; for (let i = k; i < d.length; i += 4) v.push(d[i]); const m = v.sort((a, b) => a - b)[128] - p; return Math.abs(m) < 9 ? m : 0 }) };
const level = (g, off, ...box) => { for (const [mode, s] of [['difference', 1], ['lighter', -1]]) { const c = off.map(v => Math.max(0, v * s)); if (c.some(Boolean)) { g.globalCompositeOperation = mode; g.fillStyle = `rgb(${c})`; g.fillRect(...box) } } g.globalCompositeOperation = 'source-over' };
const GROUND = getComputedStyle(document.documentElement).getPropertyValue('--ground').trim();
/* ---------- the opening film: real rendered frames, played by the scroll ---------- */
let shift; const film = $('.film'), cv = $('#film'), cx = cv.getContext('2d'), caps = $$('.cap');
const tall = innerWidth / innerHeight < .9, kind = tall ? 'phone' : 'wide', COUNT = 110, INTRO = 36, PACK = 20;
const frames = new Array(COUNT); let want = calm ? INTRO - 1 : 0, drawn = null, started = 0, introDone = calm;
/* only the pictures near the current one are kept decoded, so a phone doesn't run out of memory */
const mixed = (a, b, k) => a + (b - a) * k;
const near = new Map, busy = new Set, REACH = 9;
const loadPack = async k => { const list = await (await fetch(`film/${kind}-${k}.json`)).json(); list.forEach((b, i) => { const r = atob(b), a = new Uint8Array(r.length); for (let n = 0; n < r.length; n++) a[n] = r.charCodeAt(n); frames[k * PACK + i] = new Blob([a], {type:'image/webp'}) }) };
function keep(f) { for (const [n, b] of near) if (Math.abs(n - f) > REACH + 4) { b.close(); near.delete(n) } for (let d = 0; d <= REACH && busy.size < 4; d++) for (const n of d ? [f + d, f - d] : [f]) if (frames[n] && !near.has(n) && !busy.has(n)) { busy.add(n); createImageBitmap(frames[n]).then(b => near.set(n, b)).catch(() => {}).finally(() => { busy.delete(n) }) } }
function size() { const d = Math.min(devicePixelRatio || 1, 2), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; drawn = null } }
function draw() {
  const at = Math.round(want); keep(at); let f = -1; for (const n of near.keys()) if (f < 0 || Math.abs(n - at) < Math.abs(f - at)) f = n;
  const im = near.get(f); if (!im || f === drawn) return; drawn = f;
  const s = Math.max(cv.width / im.width, cv.height / im.height), w = im.width * s, h = im.height * s;
  cx.imageSmoothingQuality = 'high'; const ease = (a, b) => { const k = clamp((f - a) / (b - a)); return k * k * (3 - 2 * k) }, H = cv.height, rest = tall ? Math.min(0, H - h * .97) : (H - h) / 2;
  /* the picture sits lower while the ads are laid out, so the words stay clear of them */
  const px = cv.width / cv.clientWidth, under = (e, top) => (e.offsetTop + e.offsetHeight + 8) * px - h * top;
  const hero = tall ? Math.max(rest + H * .035, under(caps[0], .351)) : rest + H * .05, wall = tall ? Math.max(rest + H * .075, under(caps[1], .225)) : H * .17, y = mixed(mixed(hero, wall, ease(INTRO, INTRO + 9)), rest, ease(86, 98));
  if (y > 0) { cx.fillStyle = GROUND; cx.fillRect(0, 0, cv.width, y + 2) }
  const x = (cv.width - w) * mixed(.5, tall ? .5 : .92, ease(86, 98)); cx.drawImage(im, x, y, w, h); shift ||= floorOff(im, im.width, im.height); level(cx, shift, x, y, w, h);
}
/* Daena waits until the opening has played */
if (!calm) cv.dataset.daenaClear = '';
function rested() { introDone = true; delete cv.dataset.daenaClear; dispatchEvent(new Event('scroll')) }
function tick(now) {
  if (!introDone) { if (frames[0]) { started ||= now; want = Math.min(INTRO - 1, (now - started) / 1000 * 18); if (want >= INTRO - 1) rested() } }
  const run = film.offsetHeight - innerHeight, p = calm || run <= 0 ? 0 : clamp(scrollY / run);
  if (introDone || p > .01) { introDone || rested(); const goal = INTRO - 1 + clamp((p - .02) / .94) * (COUNT - INTRO); want += (goal - want) * (Math.abs(goal - want) > 60 ? 1 : .22) }
  for (const c of caps) { const on = p >= +c.dataset.from && p < +c.dataset.to; if (on !== c.classList.contains('in')) c.classList.toggle('in', on) }
  if (scrollY < film.offsetHeight) draw();
  requestAnimationFrame(tick);
}
(async () => { size(); await Promise.all([0, 1].map(k => loadPack(k).catch(() => {}))); draw(); if (!calm) for (let k = 2; k * PACK < COUNT; k++) await loadPack(k).catch(() => {}) })();
addEventListener('resize', () => { size(); draw() });
requestAnimationFrame(tick);

/* ---------- the ad mixer: 5 lines x 4 pictures x 3 asks ---------- */
const LINES = [['Warm', 'at seven.'], ['Gone', 'by ten.'], ['Butter.', 'Lots.'], ['Too hot', 'to hold.'], ['Worth', 'the walk.']], BAD = ['Last 5', 'ever!'];
const PICS = [['croissant-sun', 'Croissant'], ['loaf-coral', 'Loaf'], ['donut-teal', 'Donut'], ['cup-lilac', 'Coffee']], ASKS = ['Order tonight', 'Save me one', 'Find the shop'];
const raw = PICS.map(p => picture(`img/ph-${p[0]}.webp`)), INK = '#17161c', CREAM = '#fffaf1';
const ready = Promise.all([...raw.map(i => i.decode().catch(() => {})), document.fonts.load('100px Gloock', 'Aa'), document.fonts.load('600 40px Archivo', 'Aa')]).catch(() => {});
function paintAd(c, line, m, ask) {
  const g = c.getContext('2d'), k = c.width / 720; g.setTransform(k, 0, 0, k, 0, 0); const W = 720, X = 50;
  if (raw[m].naturalWidth) g.drawImage(raw[m], 0, 0, 720, 1280);
  g.fillStyle = INK; g.beginPath(); g.arc(X + 28, 86, 28, 0, 7); g.fill(); g.textBaseline = 'alphabetic';
  g.font = '650 32px Archivo, sans-serif'; g.fillText('Early Loaf', X + 74, 97); g.font = '400 27px Archivo, sans-serif'; g.textAlign = 'right'; g.fillText('Sponsored', W - X, 96);
  g.textAlign = 'center'; g.fillStyle = CREAM; g.font = '32px Gloock, serif'; g.fillText('E', X + 28, 97);
  g.textAlign = 'left'; g.fillStyle = INK; let s = 190; do { g.font = `${s}px Gloock, Georgia, serif`; s -= 4 } while (s > 60 && Math.max(...line.map(t => g.measureText(t).width)) > W - 2 * X);
  line.forEach((t, i) => g.fillText(t, X - s * .02, 170 + s * .78 + i * s * .99));
  g.beginPath(); g.roundRect(X, 1140, W - 2 * X, 88, 44); g.fill(); g.fillStyle = CREAM; g.font = '620 35px Archivo, sans-serif'; g.textAlign = 'center'; g.fillText(ask, W / 2, 1196); g.textAlign = 'left';
}
/* end of the ad painter */
const mix = {h:0, m:0, c:0, bad:false}, wall = $('#wall'), small = [];
const chips = (box, list, key) => list.forEach((t, i) => { const b = el('button', {type:'button', className:'chip', textContent:t}); b.onclick = () => { mix[key] = i; mix.bad = false; remix(); reveal(box, b) }; box.append(b) });
chips($('#pick-h'), LINES.map(l => l.join(' ')), 'h'); chips($('#pick-c'), ASKS, 'c');
const badChip = el('button', {type:'button', className:'chip bad', textContent:BAD.join(' ')}); badChip.onclick = () => { mix.bad = true; remix() }; $('#pick-h').append(badChip);
PICS.forEach((p, i) => { const b = el('button', {type:'button', ariaLabel:p[1]}, el('img', {src:`img/ph-${p[0]}.webp`, alt:''})); b.onclick = () => { mix.m = i; remix() }; $('#pick-m').append(b) });
for (let i = 0; i < 60; i++) { const h = i % 5, m = Math.floor(i / 5) % 4, c = Math.floor(i / 20), k = el('canvas', {width:180, height:320}), b = el('button', {type:'button', ariaLabel:`${LINES[h].join(' ')} ${PICS[m][1]}. ${ASKS[c]}.`}, k); b.onclick = () => { Object.assign(mix, {h, m, c, bad:false}); remix() }; small.push({h, m, c, k, b}); wall.append(b) }
/* sixty buttons, one stop for the Tab key: the arrow keys move between them */
const wallStop = b => small.forEach(s => s.b.tabIndex = s.b === b ? 0 : -1); wallStop(small[0].b);
wall.addEventListener('keydown', e => { const i = small.findIndex(s => s.b === document.activeElement), row = small.findIndex(s => s.b.offsetTop > small[0].b.offsetTop + 9), to = {ArrowRight:i + 1, ArrowLeft:i - 1, ArrowDown:i + row, ArrowUp:i - row, Home:0, End:59}[e.key];
  if (to === undefined || !small[to]) return; e.preventDefault(); wallStop(small[to].b); small[to].b.focus() });
let first = true;
function remix() {
  $$('#pick-h button').forEach((b, i) => b.setAttribute('aria-pressed', mix.bad ? b === badChip : i === mix.h));
  press($('#pick-m'), $$('#pick-m button')[mix.m]); press($('#pick-c'), $$('#pick-c button')[mix.c]);
  paintAd($('#ad'), mix.bad ? BAD : LINES[mix.h], mix.m, ASKS[mix.c]); $('#refused').hidden = !mix.bad;
  let n = 0; small.forEach((s, i) => { const on = !mix.bad && s.h === mix.h && s.m === mix.m && s.c === mix.c; if (on) n = i + 1; s.b.setAttribute('aria-pressed', on); });
  if (!first) [['h', mix.bad ? 5 : mix.h], ['m', mix.m], ['c', mix.c]].forEach(([k, j]) => reveal($('#pick-' + k), $$(`#pick-${k} button`)[j])); first = false;
  $('#ad-id').textContent = mix.bad ? 'Not made' : `Ad ${n} of 60`;
}
/* lines and pictures that belong together, and one ad the Studio would refuse */
const MIXES = [[0, 0, 0], [1, 1, 1], [3, 3, 2], [2, 0, 0], [4, 2, 2], [0, 1, 1, true]];
flow($('#ad'), $('.mix-ad figcaption'), {n:MIXES.length, box:$('.mix'), at:.6, go(i) { const [h, m, c, bad] = MIXES[i]; Object.assign(mix, {h, m, c, bad:!!bad}); remix() }});
ready.then(() => { small.forEach(s => paintAd(s.k, LINES[s.h], s.m, ASKS[s.c])); remix(); slip(false) });

/* ---------- a post is judged at 72 hours, not before ---------- */
const POSTS = [['worth', 7.2, 3.1], ['quiet', 3.4, 1.9], ['v-gone', 1.8, 5.7], ['v-butter', 1.6, .6]], TOP = 8.6; /* picture, how it starts, where it ends */
const race = $('#race'), day = $('#day'), at = v => { const k = innerWidth < 701 ? 2.9 : 1.85; return clamp(1 - (v + k) / (TOP + k)) * 100 + '%' };
$$('.ln', race).forEach(l => l.style.top = at(+l.dataset.at));
for (const p of POSTS) race.append(el('div', {className:'lane'}, el('img', {src:`img/ad-${p[0]}.webp`, alt:''}), el('b', {}, el('span'), el('em'))));
function judge() {
  const h = +day.value, over = h >= 72; $('#day-n').textContent = h; day.setAttribute('aria-valuetext', h + ' hours');
  $$('.lane', race).forEach((l, i) => { const [, a, b] = POSTS[i], v = b + (a - b) * Math.exp(-h / 17) * (1 - h / 90) + (over ? 0 : .35 * Math.sin(h / 3 + i * 2) * Math.exp(-h / 26)); $('img', l).style.top = $('b', l).style.top = at(v); $('b span', l).textContent = v.toFixed(1); $('em', l).textContent = b >= 5 ? 'Worth paying for' : b < 1 ? 'Stop' : 'New opening'; $('em', l).classList.toggle('in', over) });
  $('.verdict').style.setProperty('--v', over ? 'var(--coral)' : '#b9ad9b'); $('#v-word').textContent = over ? 'Now decide' : 'Too early to tell';
  $('#v-why').textContent = over ? 'The third one started slowly and did best.' : h < 24 ? 'The first one looks like a hit, but it’s only day one.' : 'The numbers are still moving. We look at 72 hours.';
}
day.oninput = judge; judge();
let clock = 0; const three = () => { clearInterval(clock); let d = -8; day.value = 1; judge(); clock = setInterval(() => { day.value = ++d; judge(); if (d >= 72) clearInterval(clock) }, 85) };
flow(race, $('.day'), {n:1, ms:12500, box:$('#results'), at:.6, start:three, go:three, rest:() => clearInterval(clock)});

/* ---------- the sample video and its timeline ---------- */
const vid = $('#vid'), LEN = 14, head = $('.tracks .head'), scrub = $('#scrub'), pct = t => t / LEN * 100 + '%';
const WORDS = [[0, 3.17, 'A furnace price over the phone is a guess'], [3.19, 5.57, 'So we measure your house first'], [5.59, 8.08, 'You get one price, in writing'], [8.1, 11.28, 'And nothing starts until you say yes'], [11.3, 14.0, 'Book a visit today']];
const VOICE = [0,0,0,0,38,2,0,0,37,12,0,0,0,38,0,0,0,53,22,0,0,0,0,0,0,1,29,34,7,86,17,3,8,11,14,15,14,14,11,8,3,0,0,0,0,0,10,36,22,80,49,5,0,0,0,0,11,18,17,18,17,18,17,0,0,0,0,0,19,35,14,85,29,0,0,0,0,0,0,0,0,0,0,0,0,100,47,24,49,61,64,55,42,16,3,49,61,63,72,52,44,36,24,15,8,4,1,0,0,0,0,0,0,0,0,0,0,0,0,0];
const clips = []; WORDS.forEach(([a, b, t], i) => { const w = el('div', {className:'clip', textContent:t}), s = el('div', {className:'clip'}); for (const c of [w, s]) c.style.cssText = `left:${pct(a)};width:calc(${pct(b - a)} - 3px)`; s.style.backgroundImage = `url(img/shot-${i}.webp)`; $('.words').append(w); $('.shots').append(s); clips.push([a, b, w, s]) });
$('.voice').innerHTML = `<svg viewBox="0 0 240 62" preserveAspectRatio="none"><path d="${VOICE.map((v, i) => `M${i * 2 + 1} ${31 - 1 - v * .24}V${31 + 1 + v * .24}`).join('')}" stroke="#7fd8cc" stroke-width="1.15"/></svg>`;
let held = false;
function sync() {
  const t = held ? +scrub.value : film1.time || 0; if (!held) scrub.value = t;
  head.style.transform = `translateX(${t / LEN * $('#tracks').clientWidth}px)`; $('#tc').textContent = '00:' + String(Math.floor(t)).padStart(2, '0');
  clips.forEach(([a, b, w, s]) => { const on = t >= a - .1 && t < b + .1; w.classList.toggle('now', on); s.classList.toggle('now', on); if (on && $('#said').textContent !== w.textContent) $('#said').textContent = w.textContent });
}
const icon = () => { const p = film1.paused; $('#snd span').textContent = film1.loud ? 'Sound off' : 'Sound on'; $('#play').ariaLabel = p ? 'Play' : 'Pause'; $('#play path').setAttribute('d', p ? 'M7 4.5v15l12-7.5z' : 'M6 5h4.2v14H6zM13.8 5H18v14h-4.2z') };
let film1; film1 = autoFilm(vid, vid, 'img/sample-video.mp4', {loop:true, tick:() => sync(), say:() => film1 && icon()}); $('#play').onclick = film1.toggle; $('#snd').onclick = () => film1.sound(!film1.loud);
scrub.oninput = () => { if (!held) film1.rest(); held = true; film1.seek(+scrub.value); sync() }; scrub.onchange = () => { held = false; film1.go() }; icon(); sync();

/* ---------- the presenter ---------- */
const SCORE = [.91, .78, .66, .52, .37], figImg = $('#fig'), drift = $('#drift');
function pose() {
  const d = +drift.value, s = SCORE[d], ok = s >= .6; figImg.src = `img/chair-${d}.webp`;
  $('#ship').className = ok ? 'ship' : 'ship no'; $('#ship').replaceChildren(el('b', {textContent:s.toFixed(2)}), el('span', {textContent:ok ? 'Looks like you' : 'Too different, so we stop'})); drift.setAttribute('aria-valuetext', `Likeness ${s.toFixed(2)}`);
}
drift.oninput = pose; pose();
flow($('.fig'), $('.fig'), {n:5, ms:i => i === 0 || i === 4 ? 4200 : 2600, box:$('#presenter'), go(i) { drift.value = i; pose() }});
seen($('#presenter'), () => { for (let d = 1; d < 5; d++) picture(`img/chair-${d}.webp`) }, .05);

/* ---------- one post, every app ---------- */
/* name, picture's width over height, longest text, kind, text, picture in words, then what sits on the picture: a line, a playing time */
const APPS = [
  ['Instagram', .8, 2200, 'Post', 'Gone by ten most days. Come before the school run and it’s still warm.\n\n#bakery #sourdough #freshbread', 'One loaf on a coral ground'],
  ['TikTok', .5625, 2200, 'Video', 'You’ve got four minutes. #bakery #sourdough', 'One last loaf on a baking tray, as an upright video', 'POV: it’s 9:55 and there’s one left', '0:12'],
  ['YouTube', 1.7778, 100, 'Video title', 'Why our bread is gone by ten', 'A wide video cover with a loaf on it', 'Gone by ten.', '4:10'],
  ['LinkedIn', 1.9048, 3000, 'Post', 'We bake 60 loaves a day and they’re usually gone by ten.\n\nWe tried 90 for a month and gave a lot of it away at closing time, so we went back to 60.', 'A tray of twelve loaves'],
  ['X', 1.7778, 280, 'Post', 'Sold out at 9:52 today. Sorry to the man who ran.', 'An empty baking tray with crumbs on it'],
  ['Threads', 1, 500, 'Post', 'What time does a bakery have to open for you to come before work? Asking for our oven.', 'A cup of coffee on a yellow ground'],
  ['Facebook', 1.25, 63206, 'Post', 'Good morning! Sourdough is out at seven, and it’s usually gone by ten. We’ll hold one for you if you call.', 'A loaf put aside in a paper bag']
];
const appBox = $('#apps'), card = $('#post'), pic = $('#p-pic img');
function shape(i, slide = true) { const [n, r, max, sub, text, alt, line, time] = APPS[i], b = $$('button', appBox)[i], len = [...text].length; press(appBox, b);
  card.dataset.app = n; card.style.setProperty('--r', r); pic.src = `img/app-${n.toLowerCase()}.webp`; pic.alt = alt; $('.p-line', card).textContent = line || ''; $('.p-time', card).textContent = time || '';
  $('#p-sub').textContent = `${n} · ${sub}`; $('#p-text').replaceChildren(...text.split('\n').flatMap((t, k) => k ? [el('br'), t] : [t]));
  $('#p-count').textContent = `${len} of ${max.toLocaleString('en-CA')} characters`; $('#ring').style.strokeDasharray = `${Math.max(2, len / max * 100)} 100`;
  if (slide) { reveal(appBox, b); if (!calm) card.animate([{opacity:0, transform:'translateX(26px)'}, {opacity:1, transform:'none'}], {duration:420, easing:'cubic-bezier(.22,1,.36,1)'}) } }
APPS.forEach((a, i) => { const b = el('button', {type:'button', textContent:a[0]}); b.onclick = () => { appFlow.at(i); shape(i) }; appBox.append(b) }); shape(0, false);
seen($('#social'), () => APPS.forEach(a => picture(`img/app-${a[0].toLowerCase()}.webp`)), .05);
const appFlow = flow(card, $('footer', card), {n:APPS.length, ms:3800, box:$('#social'), go:i => shape(i)});

/* ---------- comments ---------- */
const MSGS = [
  ['Dana K.', 'DK', '#7fd8cc', 'BREAD', 'Wants the guide', '#bfe9e2', 'Draft: “Here’s the bread guide. It’s free.”', 0],
  ['Omar', 'OM', '#ffcb4d', 'Is this bread even real?', 'Doubt', '#ffe6a3', 'Draft: “The bread is. We used AI for the video.”', 2],
  ['Jean L.', 'JL', '#9fc4ea', 'Please stop messaging me', 'Stop', '#f3c1bb', 'Noted. Jean won’t hear from you again.', 4],
  ['Sofia M.', 'SM', '#c9b3f7', 'Do you open at 7 or 8?', 'Question', '#e0d3fb', 'Draft: “Seven. The sign on the door is old, sorry.”', 1],
  ['Theo', 'TH', '#ff9d84', 'Can I get the recipe?', 'Reply blocked', '#ffc4b5', '', 3]
];
const msgs = $('#msgs'), rows = MSGS.map(m => { const s = el('div', {}, m[6] ? el('span', {textContent:m[6]}) : el('span', {}, el('s', {textContent:'“Follow us first, then we’ll send it.”'}), ' We don’t trade recipes for follows.')), a = el('i', {textContent:m[1]}), t = el('em', {textContent:m[4]}); a.style.setProperty('--c', m[2]); t.style.setProperty('--k', m[5]); const li = el('li', {className:'msg' + (m[7] > 3 ? ' low' : '')}, a, el('b', {textContent:m[0]}), t, el('p', {textContent:m[3]}), s); msgs.append(li); return li });
function sortThem(on) {
  const was = rows.map(r => r.getBoundingClientRect().top); msgs.classList.toggle('sorted', on); $('#sort').textContent = on ? 'Mix them up' : 'Sort them';
  rows.map((r, i) => [r, on ? MSGS[i][7] : i]).sort((a, b) => a[1] - b[1]).forEach(([r]) => msgs.append(r));
  if (!calm) rows.forEach((r, i) => r.animate([{transform:`translateY(${was[i] - r.getBoundingClientRect().top}px)`}, {transform:'none'}], {duration:620, easing:'cubic-bezier(.22,1.15,.4,1)', delay:i * 25, fill:'backwards'}));
}
$('#sort').onclick = () => sortThem(!msgs.classList.contains('sorted')); seen(msgs, () => setTimeout(() => msgs.classList.contains('sorted') || sortThem(true), SETTLE), .5);
/* once they are sorted, go down the list and point at one at a time, most useful first */
const order = MSGS.map((m, i) => i).sort((a, b) => MSGS[a][7] - MSGS[b][7]), point = i => rows.forEach((r, k) => r.classList.toggle('now', k === order[i]));
const msgFlow = flow(msgs, $('#sort').parentNode.insertBefore(el('span', {className:'beside'}), $('#sort').nextSibling), {n:5, ms:3600, box:$('#inbox'), from:4, go(i) { if (!msgs.classList.contains('sorted')) sortThem(true); point(i) }});
rows.forEach((r, k) => r.addEventListener('click', () => { const i = order.indexOf(k); msgFlow.at(i); point(i) }));

/* ---------- contacts ---------- */
const PEOPLE = [
  ['PRIYA R.', [['3 Dec', 'Commented BREAD'], ['3 Dec', 'Got the guide'], ['3 Dec', 'Said yes to emails'], ['8 Dec', 'Asked for a price'], ['9 Dec', 'You sent it'], ['14 Dec', 'Ordered']], 'CLIENT', 'Ask how it went'],
  ['TOM O.', [['10 Dec', 'Asked about hours'], ['10 Dec', 'You answered'], ['12 Dec', 'Commented BREAD'], ['12 Dec', 'Got the guide'], ['12 Dec', 'Said yes to emails'], ['18 Dec', 'Asked for a price']], 'TALKING', 'Send the price'],
  ['LENA N.', [['5 Dec', 'Commented BREAD'], ['5 Dec', 'Got the guide'], ['5 Dec', 'Said yes to emails'], ['11 Dec', 'Asked about Saturdays'], ['20 Dec', 'Asked you to stop'], ['20 Dec', 'Taken off the list']], 'STOPPED', 'Don’t write again']
];
const line = ([a, b], c = '') => el('div', {className:c}, el('dt', {textContent:a}), el('dd', {textContent:b})), folk = $$('#people button');
function person(i, slide = true) { const [n, log, stage, next] = PEOPLE[i]; folk.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); $('#r-name').textContent = n; $('#r-list').replaceChildren(...log.map(l => line(l))); $('#r-sum').replaceChildren(line(['Stage', stage], 'big'), line(['Next', next]));
  if (slide && !calm) $('#receipt').animate([{translate:'0 -96%'}, {translate:'0 0'}], {duration:900, easing:'cubic-bezier(.3,.6,.3,1)'}) }
folk.forEach((b, i) => b.onclick = () => { folkFlow.at(i); person(i) }); person(0, false);
const folkFlow = flow($('.till'), $('.who .fine'), {n:3, ms:4600, box:$('#leads'), at:.4, go:i => person(i)});

/* ---------- your yes ---------- */
const btn = $('#press'), shots = $$('img', btn), box = $('#slip'); let face = 0, yes = false, word = 1;
const setFace = i => shots.forEach((s, k) => s.classList.toggle('on', k === i));
let turn = 0;
async function push(to) { const mine = ++turn; while (face !== to && mine === turn) { face += Math.sign(to - face); setFace(face); if (!calm) await new Promise(r => setTimeout(r, 34)) } }
let own = false;
function slip(changed) {
  paintAd($('#slip-ad'), LINES[word], 1, ASKS[1]); box.className = 'slip' + (yes ? ' done' : changed ? ' void' : ''); $('#change').disabled = !yes;
  $('#slip-t').textContent = yes ? 'Approved' : changed ? 'It asks again' : 'Waiting for you';
  $('#slip-s').textContent = yes ? (own ? 'You said yes to this version.' : 'The baker said yes to this version.') : changed ? 'The words changed, so it needs a new yes.' : `“${LINES[word].join(' ')}” is ready. Press the button.`;
}
setFace(0); btn.addEventListener('pointerdown', () => push(yes ? 3 : 2)); addEventListener('pointerup', () => push(yes ? 2 : 0)); addEventListener('pointercancel', () => push(yes ? 2 : 0));
btn.addEventListener('click', async () => { yes = own = true; yesFlow.at(1); slip(false); await push(3); btn.setAttribute('aria-label', 'Approved'); setTimeout(() => { if (yes) push(2) }, 160) });
$('#change').onclick = () => { yes = false; yesFlow.at(2); word = word === 1 ? 0 : 1; push(0); btn.setAttribute('aria-label', 'Yes, use this version'); slip(true) };

const yesFlow = flow(btn, $('.yes .tag'), {n:3, ms:i => i === 1 ? 4200 : 3600, box:$('#yes'), at:.6, async go(i) { own = false;
  if (i === 1) { yes = true; slip(false); await push(3); setTimeout(() => yes && push(2), 260) } else if (i === 2) { yes = false; word = word === 1 ? 0 : 1; push(0); slip(true) } else { yes = false; push(0); slip(false) } }});

/* ---------- things that move with the scroll ---------- */
const fixes = $$('.fix');
for (const f of fixes) { const n = $('.new', f); n.replaceChildren(...n.textContent.split(' ').flatMap((t, i) => [i ? ' ' : '', el('span', {textContent:t})])) }
function write(f, p) { f.style.setProperty('--n', p.toFixed(3)); const s = $$('.new span', f); s.forEach((e, i) => e.style.opacity = p * s.length > i + .2 ? 1 : 0) }
function onScroll() {
  if (calm) return; const h = innerHeight;
  for (const f of fixes) { const t = f.getBoundingClientRect().top, p = clamp((h * .84 - t) / (h * .3)); f.style.setProperty('--s', clamp(p * 2).toFixed(3)); write(f, clamp(p * 2 - 1)) }
}
if (calm) for (const f of fixes) { f.style.setProperty('--s', 1); write(f, 1) }
addEventListener('scroll', onScroll, {passive:true}); addEventListener('resize', onScroll); document.fonts.ready.then(onScroll); onScroll();
}
