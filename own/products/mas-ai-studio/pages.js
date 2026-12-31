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
/* ---------- the opening clip of a page ---------- */
{ const reel = $('.p-film video'), name = reel.dataset.film, c = $('.p-film .floor'), box = c.parentNode, g = c.getContext('2d'); let film, lit, from;
  /* one picture, shifted onto the page colour. The still goes on first and stays until the film has really given a picture */
  const put = (im, w, h) => { if (im !== from || c.width !== w) { c.width = w; c.height = h; g.drawImage(im, 0, 0); if (g.getImageData(w >> 1, h >> 1, 1, 1).data[3] < 255) return im === still ? 0 : first(); lit = floorOff(im, w, h); from = im; box.classList.add('on') } g.drawImage(im, 0, 0); level(g, lit, 0, 0, w, h) };
  const still = $('.p-film img'), first = () => { if (still.naturalWidth) put(still, still.naturalWidth, still.naturalHeight) }; still.decode().then(() => from || first(), () => {}); // if it can't be drawn, the picture itself is still there
  const tick = () => { if (film && film.moved) { const s = film.source; put(s, s.videoWidth || s.width, s.videoHeight || s.height) } };
  let btn; const loop = 'loop' in reel.dataset; if (loop) { btn = el('button', {type:'button', className:'flow stop'}); box.after(btn) }
  film = autoFilm(reel, box, `film/${name}-${innerWidth <= 900 ? 'phone' : 'wide'}.mp4`, {btn, loop, tick, come(f) { if (!loop && f.currentTime) f.currentTime = 0 }}); } // a short one is always seen from its beginning
const chip = (t, fn) => { const b = el('button', {type:'button', className:'chip', textContent:t}); b.onclick = fn; return b };

/* ---------- ads ---------- */
if ($('#mini')) {
  const n = {h:5, m:4, c:3}, max = {h:5, m:4, c:3}, all = [], box = $('#mini');
  for (let i = 0; i < 60; i++) { const s = {h:i % 5, m:Math.floor(i / 5) % 4, c:Math.floor(i / 20), k:el('canvas', {width:180, height:320})}; all.push(s); box.append(s.k) }
  const count = () => { $$('.step').forEach(s => { const k = s.dataset.key, [a, b] = $$('button', s); $('output', s).textContent = n[k]; a.disabled = n[k] <= 1; b.disabled = n[k] >= max[k] }); $('#clips').textContent = n.h + n.m + n.c; $('#made').textContent = n.h * n.m * n.c; all.forEach(s => s.k.className = s.h < n.h && s.m < n.m && s.c < n.c ? '' : 'off') };
  $$('.step').forEach(s => { const k = s.dataset.key; $$('button', s).forEach((b, i) => b.onclick = () => { n[k] = clamp(n[k] + (i ? 1 : -1), 1, max[k]); count() }) }); count();
  /* take clips away and put them back, so the count shows what each one is worth */
  const TAKE = [[5, 4, 3], [4, 4, 3], [4, 3, 3], [4, 3, 2], [3, 2, 2]]; flow(box, $('.sum').parentNode, {n:TAKE.length, ms:2800, box:$('#count'), at:.4, go(i) { [n.h, n.m, n.c] = TAKE[i]; count() }});
  const FOUR = [[['Last 5', 'ever!'], 2, 2, 'Refused', 'There are more than five left.'], [['Best loaf', 'in town.'], 1, 0, 'Refused', 'Nobody has written down who says so.'], [['Half price', 'today.'], 3, 1, 'Refused', 'You haven’t approved that offer.'], [['Gone', 'by ten.'], 0, 0, 'Fine', 'It’s true most days, so it can run.']];
  const four = FOUR.map(([l, m, c, w, why]) => { const k = el('canvas', {width:540, height:960}), b = el('button', {type:'button', className:w === 'Fine' ? 'ok' : '', ariaLabel:`${l.join(' ')} See the answer`}, k, el('span', {className:'st', textContent:w}), el('small', {textContent:why})); b.setAttribute('aria-pressed', false); b.onclick = () => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); b.ariaLabel = on ? `${l.join(' ')} ${w}. ${why}` : `${l.join(' ')} See the answer` }; $('#four').append(b); return [k, l, m, c, b] });
  const stamp = (b, on) => { if ((b.getAttribute('aria-pressed') === 'true') !== on) b.onclick() };
  flow($('#four'), $('.lies-top > p'), {n:5, ms:i => i === 0 ? 1800 : 3400, box:$('#lies'), at:.45, go(i) { four.forEach((f, k) => stamp(f[4], i > 0 && k === i - 1)) }});
  ready.then(() => { all.forEach(s => paintAd(s.k, LINES[s.h], s.m, ASKS[s.c])); four.forEach(([k, l, m, c]) => paintAd(k, l, m, ASKS[c])); paintAd($('#da'), LINES[4], 2, ASKS[2]); paintAd($('#db'), LINES[2], 0, ASKS[0]) });
  /* two ads, ten days: the chance that A really is better */
  const VIEWS = [240, 500, 770, 1020, 1290, 1550, 1810, 2080, 2350, 2620], A = [3, 10, 19, 27, 36, 44, 51, 60, 69, 77], B = [8, 13, 17, 21, 25, 30, 35, 40, 45, 50], day = $('#d-in');
  const phi = z => { const t = 1 / (1 + .2316419 * Math.abs(z)), d = .3989423 * Math.exp(-z * z / 2), p = d * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p };
  const duel = () => { const i = day.value - 1, v = VIEWS[i], a = A[i] / v, b = B[i] / v, p = phi((a - b) / Math.sqrt(a * (1 - a) / v + b * (1 - b) / v)), enough = i >= 2 && v >= 2000 && A[i] >= 50, up = p >= .5;
    $('#d-n').textContent = i + 1; $('#na').textContent = `${A[i]} clicks`; $('#nb').textContent = `${B[i]} clicks`; $('.odd-bar').style.setProperty('--p', Math.max(p, 1 - p).toFixed(3)); day.setAttribute('aria-valuetext', `Day ${i + 1}`);
    $$('.side').forEach((s, k) => s.classList.toggle('lead', enough && p > .95 && !k));
    $('#o-word').textContent = enough && p > .95 ? 'A wins' : 'Too early to tell'; $('#o-why').textContent = enough && p > .95 ? `It’s ${Math.round(p * 100)}% likely to be the better ad. Now you can stop B.` : `${up ? 'A' : 'B'} looks better, but each ad has only ${v.toLocaleString('en-CA')} views.` };
  day.oninput = duel; duel();
  flow($('.ring2'), $('.days'), {n:10, ms:i => i === 9 ? 6000 : i === 0 ? 3000 : 1200, box:$('#duel'), at:.5, go(i) { day.value = i + 1; duel() }});
}

/* ---------- video ---------- */
if ($('#script')) {
  const vid = $('#vid'), WORDS = [[0, 3.17, 'A furnace price over the phone is a guess.'], [3.19, 5.57, 'So we measure your house first.'], [5.59, 8.08, 'You get one price, in writing.'], [8.1, 11.28, 'And nothing starts until you say yes.'], [11.3, 14.0, 'Book a visit today.']], list = $('#script'); let stopAt = 99, again = 0;
  const btns = WORDS.map(([a, b, t]) => { const x = el('button', {type:'button', textContent:t}); x.onclick = () => { stopAt = Math.min(b - .05, 13.8); clearTimeout(again); again = setTimeout(() => { stopAt = 99; film1.go() }, (b - a) * 1000 + HOLD); film1.seek(a + .02); film1.tapped() }; list.append(el('li', {}, x)); return x });
  let film1; const mark = () => { const t = film1 ? film1.time : 0; btns.forEach((b, i) => t >= WORDS[i][0] - .1 && t < (WORDS[i + 1] || [99])[0] - .1 ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); if (film1 && t >= stopAt) { stopAt = 99; film1.rest() } };
  /* it plays round and round while it is in view; its own button stops it, and sound only ever starts from a tap */
  const hold = el('button', {type:'button', className:'flow stop'}); $('.lines .player').append(hold); hold.addEventListener('click', () => { stopAt = 99; clearTimeout(again) });
  film1 = autoFilm(vid, vid, 'img/sample-video.mp4', {btn:hold, loop:true, tick:mark, come() { stopAt = 99 }, leave() { clearTimeout(again) }, say() { if (film1) $('#snd span').textContent = film1.loud ? 'Sound off' : 'Sound on' }}); mark();
  $('#snd').onclick = () => { stopAt = 99; film1.sound(!film1.loud) };
  const F = [
    ['Nothing wrong', '', '', 'Passes', 'Now it goes to you for your yes.'],
    ['Blank picture', 'blank', '', 'Fails', 'There’s nothing on the screen, so we make that part again.'],
    ['Missing word', '', 'You get one <u></u>', 'Fails', 'The script says “price” and the voice skipped it.'],
    ['Claim with no source', '', '<s>Half the price of others</s>', 'Fails', 'Nobody wrote down where that comes from.'],
    ['No AI label', '', 'Post text: “Book a visit today.”', 'Fails', 'The post has to say the video was made with AI.']], fx = $('#faults'); let seenFault = false;
  const bs = F.map(f => chip(f[0], () => fault(f))); fx.append(...bs);
  const fault = f => { press(fx, bs[F.indexOf(f)]); seenFault && reveal(fx, bs[F.indexOf(f)]); $('.fault-pic').classList.toggle('blank', f[1] === 'blank'); $('#f-cap').innerHTML = f[2]; $('#f-word').textContent = f[3]; $('#f-why').textContent = f[4]; $('.res').style.setProperty('--v', f[3] === 'Passes' ? 'var(--green)' : 'var(--red)') }; fault(F[2]); seenFault = true;
  const faultFlow = flow($('.fault-pic'), $('.fault .res'), {n:5, from:2, ms:3800, box:$('#checks'), go:i => fault(F[i])}); bs.forEach((b, i) => b.addEventListener('click', () => faultFlow.at(i)));
  const E = [['Send a picture and a voice recording. An AI version of you does the talking. We only do it with your signed permission.', 'img/chair-0.webp', 'An empty director’s chair with You printed on its back'], ['No face, no camera. The pictures and the words carry it, like the heating sample above.', 'img/big-3.webp', 'A picture from the sample video: a furnace lights up when a Yes button is pressed']], two = $$('.two button');
  const either = i => { press($('.two'), two[i]); $('#e-say').textContent = E[i][0]; $('#e-img').src = E[i][1]; $('#e-img').alt = E[i][2] }; two.forEach((b, i) => b.onclick = () => { twoFlow.at(i); either(i) }); either(0);
  const twoFlow = flow($('.e-pic'), $('.two'), {n:2, ms:4800, box:$('#either'), go:either});
}

/* ---------- social ---------- */
if ($('#fits')) {
  const APPS = [['TikTok', 2200], ['Instagram', 2200], ['YouTube', 100, 'title'], ['LinkedIn', 3000], ['X', 280], ['Threads', 500], ['Facebook', 63206]];
  const BAD = /last chance|act now|don[’']t miss out|only \d+ left|limited time|hurry|guaranteed?|game[- ]chang(?:er|ing)|unlock|revolutioni[sz]e|seamless(?:ly)?|cutting[- ]edge|world[- ]class|take your [\w’' ]{1,24} to the next level|elevate|best in the world|number one|#1/gi;
  const box = $('#words'), rows = APPS.map(([n, m, t]) => { const li = el('li', {}, el('b', {textContent:n + (t ? ` ${t}` : '')}), el('i'), el('span')); $('#fits').append(li); return [li, m] });
  box.value = 'Last chance! Unlock the best sourdough of your life. We bake 60 loaves a day and they’re usually gone by ten, so come before the school run.';
  const check = () => { const len = [...box.value].length; rows.forEach(([li, m]) => { const over = len - m; li.className = over > 0 ? 'over' : ''; $('i', li).style.setProperty('--p', clamp(len / m)); $('span', li).textContent = over > 0 ? `${over.toLocaleString('en-CA')} too long` : `${len.toLocaleString('en-CA')} of ${m.toLocaleString('en-CA')}` });
    const hit = [...new Set((box.value.match(BAD) || []).map(s => s.toLowerCase()))]; $('#marks').replaceChildren(...hit.length ? ['We’d take out', ...hit.map(t => el('s', {textContent:t}))] : [box.value.trim() ? 'Nothing here we’d take out.' : 'Type something first.']) };
  box.oninput = check; check();
  /* three posts to look at, until someone types */
  const TRY = [box.value, 'Rye today. We made 20.', 'We’re closed on Monday for the new oven. It’s bigger, so from Tuesday there will be 80 loaves in the morning and you won’t have to run for one.'];
  const tryFlow = flow($('#fits'), $('#try .fine'), {n:3, ms:4800, box:$('#try'), at:.4, go(i) { box.value = TRY[i]; check() }}); box.addEventListener('focus', () => tryFlow.stop());
  const calc = () => { const h = +$('#c-h').value, v = +$('#c-v').value, f = +$('#c-f').value, r = v > 0 ? f / v * 1000 : 0, say = (w, y, c) => { $('#c-word').textContent = w; $('#c-why').textContent = y; $('.res').style.setProperty('--v', c) }, per = r.toFixed(1) + ' new followers for every 1,000 views.';
    if (!(v > 0) || f < 0 || h < 0) say('Fill in all three', 'You’ll find them in the app, under the post.', '#b9ad9b'); else if (f > v) say('Check the numbers', 'More followers than views can’t be right.', '#b9ad9b'); else if (h < 3) say('Wait', `Look again in ${Math.ceil(3 - h)} day${Math.ceil(3 - h) > 1 ? 's' : ''}. Early numbers move a lot.`, '#b9ad9b'); else if (r >= 5) say('Worth paying for', per + ' At 5 or more, it’s worth paying to show it to more people.', 'var(--green)'); else if (r < 1) say('Let it go', per + ' Under 1, leave it.', 'var(--red)'); else say('Try a new opening', per + ' That’s between 1 and 5, so the idea may be fine.', 'var(--sun)') };
  ['h', 'v', 'f'].forEach(k => $('#c-' + k).oninput = calc); calc();
  const SUMS = [[3, 4200, 23], [1, 900, 6], [4, 3800, 2], [3, 5200, 14]], sumFlow = flow($('.calc'), $('.calc .res'), {n:4, ms:4600, box:$('#worth'), go(i) { ['h', 'v', 'f'].forEach((k, j) => $('#c-' + k).value = SUMS[i][j]); calc() }}); $$('.calc input').forEach(i => i.addEventListener('focus', () => sumFlow.stop()));
}
}
