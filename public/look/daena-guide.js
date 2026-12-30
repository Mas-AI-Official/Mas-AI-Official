/* Daena, the page guide. No service, no tracking: she only says what the page gives her.
   1. Put a JSON block on the page:  <script type="application/json" id="daena-guide">{...}</script>
   2. She sits in the lower right corner, and a short note pops up as each section comes into view.
      Any button with the attribute  data-daena  opens her too.
   See README.md for the JSON. */
(() => {
const here = new URL('.', document.currentScript.src), box = document.getElementById('daena-guide'); if (!box) return;
const data = JSON.parse(box.textContent), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, small = matchMedia('(max-width:820px)'), light = data.look !== 'dark';
const COLORS = data.colors || ['#1f55f5','#6a3ff0','#0a9d5c','#12a3b4','#ffb400','#ff6207','#4a9bff','#e62b2b','#c53ce0','#ff4f94'];
const host = document.createElement('div'), root = host.attachShadow({mode:'open'}); document.body.append(host);
root.innerHTML = `<style>
:host{--p:var(--daena-paper,#fbf7f0);--i:var(--daena-ink,#15171c);--d:var(--daena-dim,#5b564d);--l:var(--daena-line,#ddd3c4);--a:var(--daena-accent,#15171c)}
*{box-sizing:border-box;margin:0}
dialog{position:fixed;inset:auto 16px 16px auto;z-index:60;width:392px;max-height:min(680px,calc(100vh - 104px));padding:0;border:0;border-radius:28px;background:var(--p);color:var(--i);font-size:1.0625rem;line-height:1.45;box-shadow:0 24px 70px rgba(12,10,21,.28),0 2px 8px rgba(12,10,21,.1);overflow:hidden;opacity:0;transform:translateY(28px) scale(.97);transform-origin:100% 100%;transition:opacity .22s,transform .5s cubic-bezier(.22,1,.36,1)}
dialog[open]{display:flex;flex-direction:column}dialog.in{opacity:1;transform:none}
dialog::backdrop{background:rgba(12,10,21,.42)}
.stage{position:relative;flex:none;height:178px;background:#0c0a15;color:#fff;overflow:hidden}
canvas{position:absolute;left:50%;top:50%;width:220px;height:220px;margin:-110px}
.x{position:absolute;right:10px;top:10px;width:44px;height:44px;border:0;border-radius:50%;background:rgba(255,255,255,.12);color:#fff;cursor:pointer;display:grid;place-items:center}
.x:hover{background:rgba(255,255,255,.22)}
.talk{padding:22px 24px 4px;overflow:auto;overscroll-behavior:contain}
.q{color:var(--d);font-size:.9375rem;margin-bottom:6px}
.say{font-size:1.25rem;line-height:1.36;letter-spacing:-.012em;font-weight:500;min-height:4.08em;text-wrap:pretty}
.say span{opacity:0;transition:opacity .35s}.say span.on{opacity:1}
.go{display:inline-flex;align-items:center;min-height:44px;padding:0;margin-top:2px;border:0;background:none;color:var(--i);font-family:inherit;font-size:1.0625rem;font-weight:600;text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:1.5px;cursor:pointer}
.asks{list-style:none;padding:12px 24px 0;flex:none}
.asks button{width:100%;min-height:50px;padding:12px 0;border:0;border-top:1px solid var(--l);background:none;color:var(--i);font-family:inherit;font-size:1.0625rem;line-height:1.3;font-weight:600;letter-spacing:-.01em;text-align:left;cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:12px}
.asks button::after{content:"";width:8px;height:8px;border:solid var(--d);border-width:2px 2px 0 0;transform:rotate(45deg);flex:none;margin-right:4px;transition:transform .2s}
.asks button:hover::after{transform:translateX(3px) rotate(45deg)}
.note{padding:12px 24px calc(16px + env(safe-area-inset-bottom));font-size:.875rem;color:var(--d);border-top:1px solid var(--l);margin:0 0;flex:none}
:focus-visible{outline:3px solid #1f55f5;outline-offset:2px}.stage :focus-visible{outline-color:#fff}
@media(max-width:820px){dialog{inset:auto 0 0;width:100%;max-width:none;max-height:88vh;max-height:88svh;border-radius:28px 28px 0 0;transform:translateY(100%);transform-origin:50% 100%}.stage{height:158px}canvas{width:196px;height:196px;margin:-98px}}
@media(max-height:620px){.stage{height:104px}canvas{width:140px;height:140px;margin:-70px}}
.me{position:fixed;right:calc(20px + env(safe-area-inset-right));bottom:calc(20px + env(safe-area-inset-bottom));z-index:29;width:64px;height:64px;padding:0;border:0;border-radius:18px;background:none;display:grid;place-items:center;cursor:pointer;transition:transform .4s cubic-bezier(.22,1,.36,1),opacity .25s,visibility .25s}
.me img{width:64px;height:64px;object-fit:contain;display:block;pointer-events:none;transform:perspective(260px) rotate(var(--lean,0deg));transition:transform .5s cubic-bezier(.3,1.5,.5,1)}.me.lean{--lean:-13deg}.me:hover{transform:scale(1.06)}.me:active{transform:scale(.96)}
.me:focus-visible{outline:3px solid #14238a;box-shadow:0 0 0 2px #fff}
.me.off{opacity:0;visibility:hidden;transform:scale(.7)}
.me.hop img{animation:turn 1s cubic-bezier(.45,.05,.3,1)}@keyframes turn{0%{transform:perspective(260px)}28%{transform:perspective(260px) translateY(-10px) rotateY(90deg);animation-timing-function:step-end}28.1%{transform:perspective(260px) translateY(-10px) rotateY(-90deg);animation-timing-function:cubic-bezier(.2,.8,.3,1)}70%{transform:perspective(260px) translateY(-3px) rotateY(0deg) rotate(-16deg)}100%{transform:perspective(260px) rotate(var(--lean,0deg))}}
.tip{position:fixed;right:calc(20px + env(safe-area-inset-right));bottom:calc(100px + env(safe-area-inset-bottom));z-index:29;display:flex;align-items:stretch;max-width:min(300px,calc(100vw - 40px));border-radius:20px 20px 6px 20px;background:var(--p);color:var(--i);box-shadow:0 12px 36px rgba(12,10,21,.22),0 1px 4px rgba(12,10,21,.12);opacity:0;visibility:hidden;transform:translateY(10px) scale(.94);transform-origin:calc(100% - 34px) 100%;transition:opacity .2s,visibility .2s,transform .42s cubic-bezier(.22,1,.36,1)}
.tip.side{right:calc(100px + env(safe-area-inset-right));bottom:calc(24px + env(safe-area-inset-bottom));border-radius:20px 20px 6px 20px;transform-origin:100% 80%}
.tip.quick{transition-duration:.08s}
.tip.on{opacity:1;visibility:visible;transform:none}
.tip button{border:0;background:none;color:inherit;font-family:inherit;cursor:pointer}
.tip .t{flex:1;padding:13px 0 13px 18px;font-size:1rem;line-height:1.38;font-weight:500;letter-spacing:-.008em;text-align:left;text-wrap:balance}
.tip .n{flex:none;width:44px;min-height:44px;display:grid;place-items:center;color:var(--d)}.tip .n:hover{color:var(--i)}
@media(max-width:820px){.me{right:calc(14px + env(safe-area-inset-right));bottom:calc(14px + env(safe-area-inset-bottom));width:56px;height:56px}.me img{width:56px;height:56px}.tip{right:calc(14px + env(safe-area-inset-right));bottom:calc(82px + env(safe-area-inset-bottom));max-width:min(272px,calc(100vw - 28px))}.tip.side{right:calc(82px + env(safe-area-inset-right));bottom:calc(14px + env(safe-area-inset-bottom));max-width:calc(100vw - 98px)}}
@media print{.me,.tip{display:none}}
@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}.tip{transform:none}.me img{transform:none!important}}
${light ? '.stage{background:var(--daena-stage,#ebe2d4);color:#15171c}.x{color:#15171c;background:rgba(21,23,28,.09)}.x:hover{background:rgba(21,23,28,.17)}.stage :focus-visible{outline-color:#1f55f5}' : ''}
</style><button class="me" type="button" aria-label="Ask Daena" aria-haspopup="dialog"><img alt=""></button><div class="tip"><button class="t" type="button"></button><button class="n" type="button" aria-label="Hide Daena’s notes"><svg width="14" height="14" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M3.5 3.5l11 11M14.5 3.5l-11 11"/></svg></button></div><dialog aria-label="Daena, the page guide"><div class="stage"><canvas width="560" height="560" aria-hidden="true"></canvas><button class="x" type="button" aria-label="Close"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3.5 3.5l11 11M14.5 3.5l-11 11"/></svg></button></div>
<div class="talk"><p class="q" hidden></p><p class="say" aria-live="polite"></p><button class="go" type="button" hidden></button></div><ul class="asks"></ul><p class="note"></p></dialog>`;
const $ = s => root.querySelector(s), dlg = $('dialog'), say = $('.say'), q = $('.q'), go = $('.go'), asks = $('.asks'); $('.note').textContent = data.note || 'Prepared answers, not the live app.';

// her emblem, made of the same tiles as the film
const cv = $('canvas'), cx = cv.getContext('2d'), pic = new Image(), R = 26, tiles = []; let raf = 0, wave = [];
for (let r = -14; r <= 14; r++) for (let c = -14; c <= 14; c++) { const x = 280 + R*Math.sqrt(3)*(c + (r & 1)/2), y = 280 + R*1.5*r, d = Math.hypot(x - 280, y - 280); if (d < 292) tiles.push({x, y, d, c:COLORS[Math.floor((Math.atan2(y - 280, x - 280)/Math.PI/2 + 1.25)*COLORS.length + d/64) % COLORS.length]}) }
const hex = (p, x, y, r, w) => { for (let k = 0; k < 6; k++) { const a = Math.PI/6 + k*Math.PI/3; p[k ? 'lineTo' : 'moveTo'](x + Math.cos(a)*r*w, y + Math.sin(a)*r) } p.closePath() };
function paint(now) {
  raf = 0; cx.clearRect(0, 0, 560, 560); const lit = new Path2D; let busy = false; wave = wave.filter(w => now - w.t < 1900);
  const col = new Map;
  for (const t of tiles) { let a = 1; /* 1: emblem side up, 0: coloured side */
    for (const w of wave) { const u = (now - w.t - t.d*1.7)/420; if (w.first) a = Math.min(a, Math.max(0, Math.min(1, u - .3))); else if (u > 0 && u < 2) a = Math.min(a, Math.abs(u - 1)) }
    if (wave.length) busy = true; const c = Math.cos(Math.PI*a), w = Math.max(.02, Math.abs(c));
    if (c < 0) hex(lit, t.x, t.y, R*(a === 1 ? 1.03 : .97), w); else { if (!col.has(t.c)) col.set(t.c, new Path2D); hex(col.get(t.c), t.x, t.y, R*.95*(wave[0] && wave[0].first ? Math.max(0, Math.min(1, (now - wave[0].t - t.d*.9)/260)) : 1), w) } }
  if (pic.complete && pic.naturalWidth) { cx.save(); cx.clip(lit); cx.drawImage(pic, 0, 0, 560, 560); cx.restore() }
  col.forEach((p, c) => { cx.fillStyle = c; cx.fill(p) });
  cx.globalCompositeOperation = 'destination-in'; const g = cx.createRadialGradient(280, 280, 215, 280, 280, 280); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); cx.fillStyle = g; cx.fillRect(0, 0, 560, 560); cx.globalCompositeOperation = 'source-over';
  if (busy && dlg.open) raf = requestAnimationFrame(paint);
}
const ripple = first => { if (!calm) wave.push({t:performance.now(), first}); raf ||= requestAnimationFrame(paint) };
pic.onload = () => { raf ||= requestAnimationFrame(paint) };

let place = null, talking = 0, asked = false;
function speak(text) { clearInterval(talking); say.textContent = ''; const w = text.split(' ').map((s, i) => { const e = document.createElement('span'); e.textContent = (i ? ' ' : '') + s; say.append(e); return e });
  if (calm) return w.forEach(e => e.classList.add('on')); let i = 0; talking = setInterval(() => { if (i >= w.length) return clearInterval(talking); w[i++].classList.add('on') }, 38) }
function list(items) { asks.replaceChildren(...items.slice(0, 3).map(a => { const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.textContent = a.q; b.onclick = () => answer(a); li.append(b); return li })) }
const pool = () => [...(place && place.ask || []), ...(data.always || [])], done = new Set;
const next = not => { const all = pool().filter((a, i, s) => a !== not && s.findIndex(b => b.q === a.q) === i); return [...all.filter(a => !done.has(a.q)), ...all.filter(a => done.has(a.q))] };
function answer(a) { asked = true; done.add(a.q); q.hidden = false; q.textContent = a.q; speak(a.a); ripple(); go.hidden = !a.go; if (a.go) { go.textContent = a.label || 'Show me'; go.onclick = () => jump(a.go) } list(next(a)); $('.talk').scrollTop = 0; if (root.activeElement && !root.activeElement.isConnected) $('.x').focus() }
function tell(p) { place = p; asked = false; q.hidden = true; go.hidden = true; speak(p.say); list(next()) }
function jump(to) { if (small.matches) close(); if (to[0] === '#') { const e = document.querySelector(to); e && e.scrollIntoView({behavior:calm ? 'auto' : 'smooth'}) } else location.href = to }
function where() { let best = data.places[0]; for (const p of data.places) { const e = p.at && document.querySelector(p.at); if (e && e.getBoundingClientRect().top < innerHeight*.32) best = p } return best }
function open(to) { if (dlg.open) return close(); hush(); me.classList.add('off'); if (!pic.src) pic.src = new URL(light ? 'daena-light.webp' : 'daena.webp', here); small.matches ? dlg.showModal() : dlg.show(); requestAnimationFrame(() => dlg.classList.add('in')); ripple(true); tell(where()); back = to }
let back; function close() { clearInterval(talking); dlg.classList.remove('in'); me.classList.remove('off'); setTimeout(() => { if (!dlg.classList.contains('in')) dlg.close() }, calm ? 0 : 260); back && back.focus({preventScroll:true}) }
$('.x').onclick = close; dlg.addEventListener('cancel', e => { e.preventDefault(); close() }); dlg.addEventListener('click', e => { if (e.target === dlg && small.matches) close() });
addEventListener('keydown', e => { if (e.key === 'Escape' && dlg.open) close() });
document.addEventListener('click', e => { const b = e.target.closest('[data-daena]'); if (b) open(b) });
// on a big screen she stays open and talks about whatever is in front of you
let still; addEventListener('scroll', () => { if (!dlg.open || small.matches) return; clearTimeout(still); still = setTimeout(() => { const p = where(); if (p !== place && dlg.classList.contains('in') && !asked) { tell(p); ripple() } else if (p !== place) { place = p; asked = false } }, 260) }, {passive:true});

// her corner: the avatar, and one short note as each section comes into view
const me = $('.me'), tip = $('.tip'), line = $('.t'), told = new Set, KEY = 'daena-notes'; let quiet = data.notes === false, gone = 0, rest = 0, shown = 0, moved = 0; const brief = new Set;
try { quiet ||= sessionStorage[KEY] === 'off' } catch {}
$('.me img').src = new URL(data.mark || (light ? 'mark-light.png' : 'mark.png'), here);
function hush() { clearTimeout(gone); clearTimeout(rest); tip.classList.remove('on'); me.classList.remove('lean') }
// the D turns over like a tile when a section arrives, and leans toward the note while it is up
let spun = null; // once for each section, also when its note finds room a little later
function turn() { if (spun === at) return; spun = at; me.classList.remove('hop'); void me.offsetWidth; me.classList.add('hop') }
// a note never lands on something you can press, watch or type in, and keeps off headings where it can
const PRESS = 'a,button,input,textarea,select,summary,video[controls],label,[role=button]', seen = e => +getComputedStyle(e).opacity > .1;
// a part that is still being uncovered can't be found by its place on the screen, so look inside it
const loading = () => (document.getAnimations ? document.getAnimations() : []).map(a => a.effect && a.effect.target).filter(e => e && e.closest && e.closest('main'));
function free(easy) { const x0 = tip.offsetLeft - 8, y0 = tip.offsetTop - 10, x1 = x0 + tip.offsetWidth + 16, y1 = y0 + tip.offsetHeight + 16; if (x0 < 0) return false;
  for (const part of loading()) for (const e of [part, ...part.querySelectorAll('*')]) if (e.matches(PRESS)) { const r = e.getBoundingClientRect(); if (r.width && r.left < x1 && r.right > x0 && r.top < y1 && r.bottom > y0) return false }
  for (let y = y0; y <= y1; y += 13) for (let x = x0; x <= x1; x += 21) for (let e of document.elementsFromPoint(Math.min(x, innerWidth - 2), Math.min(y, innerHeight - 2))) if (e !== host && (e.closest(PRESS) || (e = e.closest(easy ? '[data-daena-clear]' : 'h1,h2,h3,[data-daena-clear]')) && seen(e))) return false; return true }
function spot(easy) { for (const s of [false, true]) { tip.classList.toggle('side', s); if (free(easy)) return true } }
function note(easy) { const p = where(), text = p && (p.tip || p.say); if (quiet || !p || told.has(p) || brief.has(p) && performance.now() - moved < 1000 || dlg.open || me.classList.contains('off') || document.querySelector('dialog[open]')) return;
  line.textContent = text; if (!spot() && !(easy === true && spot(true))) return; told.add(p); shown = performance.now(); tip.classList.remove('quick'); tip.classList.add('on'); me.classList.add('lean'); turn(); stay() }
function stay() { clearTimeout(gone); gone = setTimeout(hush, 2600 + line.textContent.length*70) }
// while the page scrolls under an open note, it leaves before it reaches something you can press. If you had no time to read it, it comes back once, when the page has been still for a second
function giveWay() { if (!tip.classList.contains('on')) return; const x = tip.getBoundingClientRect();
  for (const e of document.querySelectorAll(PRESS)) { const r = e.getBoundingClientRect(); if (r.width && r.left < x.right && r.right > x.left && r.top < x.bottom + 16 && r.bottom > x.top - 16 && seen(e)) { if (performance.now() - shown < 1200 && !brief.has(at)) { brief.add(at); told.delete(at) } tip.classList.add('quick'); return hush() } } }
let at = null, end = 0, late = 0; // she speaks a moment after a section arrives, and tries again when the page comes to rest
function settle() { moved = performance.now(); giveWay(); const p = where(); if (p !== at) { at = p; hush(); rest = setTimeout(() => { note(); if (!quiet && !dlg.open && !tip.classList.contains('on')) turn() }, 380) } clearTimeout(end); end = setTimeout(() => { if (tip.classList.contains('on') && !free(true)) hush(); note(true) }, 520);
  clearTimeout(late); late = setTimeout(() => { if (brief.has(at)) note(true); if (tip.classList.contains('on') && !free(true) && !spot(true)) hush() }, 1100) } // one more look when the section has finished loading
addEventListener('scroll', settle, {passive:true}); setTimeout(settle, 1400);
tip.onpointerenter = () => clearTimeout(gone); tip.onpointerleave = stay; tip.addEventListener('focusin', () => clearTimeout(gone)); tip.addEventListener('focusout', stay);
line.onclick = () => open(me); me.onclick = () => open(me); $('.n').onclick = () => { quiet = true; hush(); try { sessionStorage[KEY] = 'off' } catch {} me.focus({preventScroll:true}) };
// she steps aside while you type or pick from a list, and comes back after
const FIELD = 'textarea,select,[contenteditable=""],[contenteditable=true],input' + ['radio','checkbox','range','button','submit','reset','color','file','image'].map(t => `:not([type=${t}])`).join('');
const typing = e => !!(e.target.matches && e.target.matches(FIELD));
addEventListener('focusin', e => { if (typing(e)) { hush(); me.classList.add('off') } });
addEventListener('focusout', e => { if (typing(e) && !dlg.open) { me.classList.remove('off'); settle() } });
})();
