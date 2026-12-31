const $ = i => document.getElementById(i), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const mixed = (a, b, k) => a + (b - a) * k;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- the film: still frames, drawn on a canvas as the page scrolls
const COUNT = 104, KEEP = 9; // frames in each film; how many decoded pictures to hold either side of the current one
const film = $('film'), cv = $('c'), cx = cv.getContext('2d'), says = [$('s0'), $('s1'), $('s2')];
let tall = innerHeight > innerWidth * 1.05, set = 0, blobs = [], pics = new Map(), busy = new Set(), W = 0, H = 0, cur = 0, goal = 0, shown = -1, raf = 0;
const dir = () => tall ? 'tall' : 'wide', name = n => `film/${dir()}/${String(n).padStart(3, '0')}.webp`;
async function load() { // first frames, then every eighth, then the rest, four at a time
  const mine = ++set; blobs = []; pics.forEach(p => p.close()); pics.clear(); busy.clear(); shown = -1; $('poster').src = `img/first-${dir()}.webp`;
  const order = [...new Set([0, 1, 2, 3, ...Array.from({length: COUNT}, (_, i) => i).filter(i => i % 8 === 0 || i === COUNT - 1), ...Array.from({length: COUNT}, (_, i) => i)])];
  const next = async () => { while (order.length && mine === set) { const n = order.shift(); try { const r = await fetch(name(n)); if (r.ok) { const b = await r.blob(); if (mine === set) { blobs[n] = b; kick(); } } } catch {} } };
  for (let i = 0; i < 4; i++) next();
}
function want(n) { // decode what is near, drop what is far, so a phone never holds the whole film
  const mine = set; if (!blobs[n]) { let b = -1, q = 1e9; blobs.forEach((x, k) => { if (Math.abs(k - n) < q) { q = Math.abs(k - n); b = k; } }); if (b < 0) return; n = b; } // not here yet: the closest one that is
  for (const k of pics.keys()) if (Math.abs(k - n) > KEEP + 3 && k !== shown) { pics.get(k).close(); pics.delete(k); }
  for (let d = 0; d <= KEEP; d++) for (const k of d ? [n + d, n - d] : [n]) if (blobs[k] && !pics.has(k) && !busy.has(k) && busy.size < 5) { busy.add(k); createImageBitmap(blobs[k]).then(p => { busy.delete(k); if (mine !== set) return p.close(); pics.set(k, p); kick(); }, () => busy.delete(k)); }
}
const near = n => { let b = -1, q = 1e9; for (const k of pics.keys()) { const d = Math.abs(k - n); if (d < q) { q = d; b = k; } } return b; };
function size() { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, tall ? 3 : 2), t = innerHeight > innerWidth * 1.05; W = cv.width = Math.round(r.width * d); H = cv.height = Math.round(r.height * d); shown = -1; if (t !== tall) { tall = t; load(); } kick(); }
// scroll to film: a slow start while the first words are read, then the fall, then a rest at the end
const KEY = [[0, 0], [.12, .06], [.74, .9], [.86, 1], [1, 1]];
const at = p => { for (let i = 1; i < KEY.length; i++) if (p <= KEY[i][0]) { const [a, b] = KEY[i - 1], [c, d] = KEY[i]; return b + (d - b) * (p - a) / (c - a); } return 1; };
function draw() {
  raf = 0; const span = film.offsetHeight - innerHeight, p = calm ? 0 : clamp(scrollY / span); goal = at(p) * (COUNT - 1);
  cur += (goal - cur) * (calm ? 1 : .22); if (Math.abs(goal - cur) < .05) cur = goal;
  if (scrollY < film.offsetHeight) {
    const n = Math.round(cur); want(n); const k = near(n);
    if (k >= 0 && k !== shown) { shown = k; const m = pics.get(k), s = Math.max(W / m.width, H / m.height), w = m.width * s, h = m.height * s, f = k / (COUNT - 1); cx.drawImage(m, (W - w) / 2 + (tall ? 0 : Math.max(0, Math.min((w - W) / 2, .42 * W - (W - w) / 2 - .362 * w)) * ss(.45, .95, f)), (H - h) * (tall ? mixed(.75 * ss(1.15, 1.6, h / H), .62, ss(.35, .8, f)) : .5 * ss(0, .5, f)), w, h); }
    const q = cur / (COUNT - 1), o = [1 - ss(.07, .17, q), ss(.24, .34, q) * (1 - ss(.56, .66, q)), ss(.78, .9, q)];
    says.forEach((e, i) => { e.style.opacity = o[i]; e.style.visibility = o[i] > .01 ? 'visible' : 'hidden'; e.style.transform = `translateY(${((i ? 1 - o[i] : 0) * 18).toFixed(1)}px)`; });
  }
  for (const e of document.querySelectorAll('[data-p]')) { const t = e.getBoundingClientRect().top; e.style.setProperty('--p', calm ? 1 : clamp((innerHeight * .82 - t) / (innerHeight * .55)).toFixed(3)); }
  $('bar').classList.toggle('light', scrollY > film.offsetHeight - 90 && !endOn);
  if (cur !== goal) kick();
}
const kick = () => { raf ||= requestAnimationFrame(draw); };
let endOn = false;

// ---- menu: the dot beside our own links shows once the first section is here
const mark = () => { $('bar').here = $('jobs').getBoundingClientRect().top < innerHeight * .45 ? 'own' : ''; };
addEventListener('scroll', () => { kick(); mark(); }, {passive: true}); addEventListener('resize', size); size(); load(); mark();

// ---- match
const li = $('gap'), gap = ok => { $('gapsay').tabIndex = -1; $('gapsay').focus({preventScroll: true}); // the pressed button goes away, so the keyboard carries on from here
  $('gapdo').hidden = true; $('gapdo').style.display = 'none'; $('gapsay').textContent = ok ? 'Added to your profile. This one is partly covered now.' : "Noted. It won't ask again for this job."; if (ok) { li.style.background = '#e4f0e6'; $('gapsay').style.color = 'var(--ok)'; } };
$('ga').onclick = () => gap(true); $('gn').onclick = () => gap(false);

// ---- answers
const reply = (yes, b) => { $('qr').textContent = yes ? 'Saved. The draft is ready for you to check.' : 'It stays open. Nothing was sent.'; $('qy').classList.toggle('k', yes); $('qn').classList.toggle('k', !yes); };
$('qy').onclick = () => reply(true); $('qn').onclick = () => reply(false);

// ---- resume: the strongest lines slide to the top
const ul = $('lines'), rows = [...ul.children], start = [...rows]; let up = false;
const sort = list => { const was = rows.map(r => r.offsetTop); list.forEach(r => ul.append(r)); rows.forEach((r, i) => { const d = was[i] - r.offsetTop; r.style.transition = 'none'; r.style.transform = `translateY(${d}px)`; r.offsetWidth; r.style.transition = ''; r.style.transform = ''; }); };
$('mv').onclick = () => { up = !up; const best = start.filter(r => r.dataset.up); sort(up ? [...best, ...start.filter(r => !r.dataset.up)] : start); best.forEach(r => r.classList.toggle('up', up)); $('mv').textContent = up ? 'Put my order back' : 'Move the best lines up'; };
$('look').onchange = e => { $('sheet').dataset.look = e.target.value; };
$('doc').onchange = e => { for (const k of ['resume', 'letter', 'email']) $(k + 'Body').hidden = k !== e.target.value; const r = e.target.value === 'resume'; $('mv').classList.toggle('off', !r); $('mv').disabled = !r; };

// ---- tracking
const ST = [['Draft', 'Resume, letter and answers in one place, ready to check. It warns you if you applied there before.'], ['Sent', 'It records what it sends, and you mark the rest. If they go quiet, it tells you when to follow up.'], ['Screening', 'The posting and your notes stay with it, even after the job is taken down.'], ['Interview', 'Date, place, people and notes for every round.'], ['Offer', 'The pay they offer, next to the pay they posted.']];
const r = $('r'), stops = [...$('stops').children], stage = n => { r.value = n; r.style.setProperty('--at', n * 25 + '%'); r.setAttribute('aria-valuetext', ST[n][0]); $('nh').textContent = ST[n][0]; $('nt').textContent = ST[n][1]; stops.forEach((b, i) => i === n ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); };
r.oninput = () => stage(+r.value); stops.forEach((b, i) => { b.onclick = () => stage(i); }); stage(1);

// ---- AI, and what is on today
const row = (t, on) => { const e = document.createElement('li'), s = document.createElement('span'), w = document.createElement('i'); s.textContent = t; w.className = 'sw'; w.setAttribute('role', 'img'); w.setAttribute('aria-label', on ? 'On' : 'Off'); e.className = on ? 'yes' : 'no'; e.append(s, w); return e; };
const CAN = [['Find jobs and show the match', 7], ['Draft form answers', 7], ['Resume, letter and email in English', 7], ['Reword any part, or change it in a chat', 2], ['Interview checklist and follow-up drafts', 2], ['Letters in other languages', 2], ['Ask your own assistant about your list', 4]];
const SAY = ['AI is off until you turn it on. Online AI works too, with your own key.', 'A small model you download once. Your text stays on your PC.', 'An assistant such as Claude can read your list. It takes some setup and is still being tested.'];
const items = CAN.map(([t, m]) => { const e = row(t, m & 1); $('can').append(e); return [e, m]; });
$('mode').onchange = e => { const v = +e.target.value; items.forEach(([el, m]) => { const on = !!(m & 1 << v); el.className = on ? 'yes' : 'no'; el.lastChild.setAttribute('aria-label', on ? 'On' : 'Off'); }); $('ms').textContent = SAY[v]; };
['Finding jobs', 'Matching', 'Drafting answers', 'Resume, letter, email', 'Tracking', 'Backups'].forEach(t => $('on').append(row(t, true)));
['Applying by itself', 'Gmail and Calendar', 'Online AI'].forEach(t => $('offl').append(row(t, false)));

// ---- the end: the ball rolls into the ring by itself each time the section comes into view, scrolling down or up. It runs once, for 2.5 seconds, so it needs no pause button.
// It is drawn, like the film at the top, so there is no video that a phone in Low Power Mode could refuse. The camera stands still: each frame draws only the part around the ball.
// The finished picture lies under the canvas at all times. It shows once the ball has landed, and whenever anything here can't load.
const PARTS = { // from film-source/parts.py: frame, place in the picture, size, place on the sheet
  tall: [[11,302,1142,222,152,1008,2944],[12,302,1110,314,216,736,2672],[13,304,1088,328,232,1632,2384],[14,304,1108,314,216,1088,2672],[15,306,1076,336,250,1216,1808],[16,308,1090,330,236,1264,2384],[17,312,1076,330,250,1584,1808],[18,190,1084,464,242,768,2384],[19,318,1064,340,292,1696,816],[20,324,1074,338,306,992,448],[21,330,1072,338,252,448,1808],[22,190,1076,484,248,560,2096],[23,342,1060,340,290,16,1152],[24,350,1072,340,290,400,1152],[25,198,1070,504,324,1696,16],[26,366,1068,340,252,832,1808],[27,374,1064,346,282,1168,1152],[28,382,1064,342,308,608,448],[29,246,1062,494,354,1168,16],[30,396,1062,348,254,1152,1488],[31,416,1058,344,282,1552,1152],[32,282,1060,484,372,640,16],[33,438,1056,344,254,1536,1488],[34,228,1056,558,324,16,448],[35,454,1054,350,254,1920,1488],[36,204,1052,604,302,368,816],[37,472,1052,352,258,448,1488],[38,488,1040,340,290,784,1152],[39,500,1050,346,306,1376,448],[40,450,1048,400,254,16,1808],[41,432,1048,432,280,1936,1152],[42,404,1048,464,304,1760,448],[43,384,1048,498,250,16,2096],[44,302,1046,584,398,16,16],[45,568,1046,330,248,1088,2096],[46,552,1046,348,248,1456,2096],[47,576,1034,324,300,1008,816],[48,592,1044,308,304,16,816],[49,598,1044,302,248,1840,2096],[50,530,1046,370,244,16,2384],[51,610,1046,290,244,432,2384],[52,616,1032,284,258,832,1488],[53,512,1050,388,278,16,1488],[54,624,1058,276,230,2000,2384],[55,626,1042,274,300,1376,816],[56,484,1068,372,218,320,2672],[57,630,1054,270,228,16,2672],[58,632,1092,226,176,736,2944],[59,696,1076,110,206,1696,2672],[60,634,1112,224,138,1264,2944],[61,682,1094,148,180,304,2944],[62,634,1064,266,200,1840,2672],[63,634,1052,248,188,16,2944],[64,658,1168,176,116,1776,2944],[65,636,1102,224,126,1520,2944],[69,636,1114,224,114,1984,2944],[70,650,1092,194,180,496,2944],[71,634,1140,226,74,16,3168],[72,824,1214,22,22,288,3168],[73,634,1072,224,212,1440,2672]],
  wide: [[11,1162,422,242,204,768,3664],[12,1162,406,330,240,16,3664],[13,1164,390,360,254,1312,3360],[14,1164,408,344,238,384,3664],[15,1166,376,370,272,1744,2720],[16,1040,388,488,286,800,2720],[17,1172,374,370,274,1328,2720],[18,1176,386,364,260,16,3360],[19,1076,372,476,348,432,896],[20,1052,376,506,270,16,3056],[21,1036,376,528,298,1248,2384],[22,1038,374,534,328,1616,1280],[23,1044,362,534,354,16,496],[24,1048,372,538,270,560,3056],[25,1050,372,546,348,944,896],[26,1224,370,382,300,16,2384],[27,1054,360,560,336,1024,1280],[28,1006,362,620,350,592,496],[29,1254,360,384,308,816,1664],[30,1266,362,382,346,1952,896],[31,1040,362,620,302,400,2032],[32,1288,356,386,350,1248,496],[33,1144,360,538,302,1056,2032],[34,1078,358,618,446,16,16],[35,1324,354,384,306,1808,1664],[36,1336,352,384,348,1536,896],[37,1188,350,544,308,1232,1664],[38,1360,348,380,350,1680,496],[39,1372,346,382,312,400,1664],[40,1214,348,548,346,16,1280],[41,1394,350,382,300,432,2384],[42,1406,350,376,340,608,1280],[43,1250,348,546,298,1808,2384],[44,1164,348,638,428,1344,16],[45,1452,342,362,300,848,2384],[46,1188,348,630,442,672,16],[47,1472,346,358,266,1520,3056],[48,1452,346,380,302,1632,2032],[49,1488,346,350,324,16,1664],[50,1468,334,376,350,16,896],[51,1500,346,348,264,1920,3056],[52,1318,352,534,258,736,3360],[53,1510,354,340,290,416,2720],[54,1516,338,348,270,1136,3056],[55,1490,368,362,298,16,2720],[56,1522,354,316,250,1712,3360],[57,1524,374,340,306,16,2032],[58,1526,396,244,192,1344,3664],[59,1526,342,288,260,416,3360],[61,1806,466,22,22,1248,3936],[62,1526,390,330,184,1632,3664],[63,1528,360,300,242,2064,3360],[64,1504,480,148,118,928,3936],[65,1528,420,246,132,304,3936],[69,1528,414,246,148,16,3936],[70,1560,552,30,30,1120,3936],[71,1528,392,244,204,1056,3664],[72,1686,376,28,26,1184,3936],[73,1526,378,246,152,2000,3664],[74,1536,460,296,120,592,3936]]};
const v = $('v'), vx = v.getContext('2d'), LAST = 74; let here = false, on = false, run = 0, came = 0; // here: the section is in view. on: the film has had its go for this visit
let have = '', turn = 0, reel = null, lost = false;
const blank = () => vx.clearRect(0, 0, v.width, v.height), first = () => { if (reel) vx.drawImage(reel.a, 0, 0); };
// Daena's note waits until the ball has landed
const rest = () => { run = 0; delete v.dataset.daenaClear; blank(); dispatchEvent(new Event('scroll')); };
const pic = async u => { const r = await fetch(u); if (!r.ok) throw Error(u); return createImageBitmap(await r.blob()); };
function drop() { turn++; have = ''; lost = false; cancelAnimationFrame(run); run = 0; if (reel) { reel.a.close(); reel.b.close(); reel = null; blank(); } delete v.dataset.daenaClear; }
async function fill() { const s = dir(); if (have === s) return; drop(); have = s; const mine = turn; let a, b;
  try { a = await pic(`film/end-${s}.webp`); b = await pic(`film/end-${s}-parts.webp`); } catch { a && a.close(); if (mine === turn) lost = true; return; }
  if (mine !== turn) { a.close(); b.close(); return; } reel = {a, b, l: PARTS[s]}; v.width = a.width; v.height = a.height;
  if (!here) first(); else if (performance.now() - came < 4000) enter(); else on = true; } // too late for this visit: leave the finished picture
function enter() { if (calm || on || !here || !reel || document.hidden) return; on = true; if (run) return; first(); v.dataset.daenaClear = ''; let t = 0, last = 0, i = 0;
  const tick = now => { t += last ? Math.min(100, now - last) : 0; last = now; const n = Math.floor(t * .03 + .001); // by the clock, 30 a second, however fast the phone draws
    for (; i < reel.l.length && reel.l[i][0] <= n; i++) { const [, x, y, w, h, a, b] = reel.l[i]; vx.drawImage(reel.b, a, b, w, h, x, y, w, h); }
    if (n > LAST) rest(); else run = requestAnimationFrame(tick); };
  run = requestAnimationFrame(tick); }
function leave() { on = false; cancelAnimationFrame(run); run = 0; first(); delete v.dataset.daenaClear; if (lost) { lost = false; have = ''; } } // back to the start, ready for the next visit
// its two pictures come when the section is two screens away, and go when it is far off
const reach = () => { if (calm) return; const r = $('end').getBoundingClientRect(); if (r.top > innerHeight * 3 || r.bottom < -innerHeight * 2) { if (have) drop(); } else { if (have && have !== dir()) { on = false; came = performance.now(); } fill(); } };
addEventListener('scroll', reach, {passive: true}); addEventListener('resize', reach); reach();
// it starts once most of the section shows, or once it fills most of a low window (a phone on its side), may play again once less than half shows (the footer pushes it up on a phone), and goes back to its start out of sight
new IntersectionObserver(es => { const e = es[es.length - 1]; if (e.intersectionRatio > .6 || e.isIntersecting && e.intersectionRect.height > innerHeight * .6) { if (!here) came = performance.now(); here = true; enter(); } else if (e.intersectionRatio < .5) { here = on = false; if (e.intersectionRatio < .15) leave(); } }, {threshold: [0, .15, .3, .49, .62]}).observe($('end'));
// back from another tab or app: draw the opening film again, and let the closing one play again if it is in view
const back = () => { shown = -1; kick(); leave(); enter(); };
document.addEventListener('visibilitychange', () => document.hidden ? leave() : back()); addEventListener('pageshow', e => { if (e.persisted) back(); });
new IntersectionObserver(([e]) => { endOn = e.isIntersecting; kick(); }, {rootMargin: '0px 0px -88% 0px'}).observe($('end'));
