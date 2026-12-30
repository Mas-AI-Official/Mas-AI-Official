/* Film player: a short silent film that starts by itself on every phone, also in Low Power Mode. No library, no css file.
   It draws the film picture by picture on a canvas, so there is no play() for a phone to refuse, and nothing to press.
   In the page:
     <div data-film="clip.json" data-name="sample film"><img src="still.webp" alt="What the film shows"><canvas aria-hidden="true"></canvas></div>
   The still sits under the canvas and stays when the file is missing, when this script is, and for people who ask for less motion.
   The film starts when a good part of it is in view, plays round and round, and starts again each time it comes back, from above or below.
   A film longer than five seconds gets a small button with the class film-stop: style it in the site's own css, 44px or more to press.
   Make clip.json from a video with make-film.py. filmPlayer.scan(part) after new content. */
self.filmPlayer = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), seen = new WeakSet, files = {}, HOLD = 1200; // rest on the last picture, in milliseconds
  let list = [], raf = 0, last = 0;

  // one file, shared by every place that shows it; a failed one is asked for again after six seconds
  const load = url => files[url] ||= fetch(url).then(r => r.json()).then(async d => {
    d.f = d.f.map(p => p.map(([x, y, b]) => { const m = new Image(); m.src = 'data:image/webp;base64,' + b; return [x, y, m]; }));
    await Promise.all(d.f[0].map(p => p[2].decode())); return d;
  }).catch(() => { setTimeout(() => { delete files[url]; }, 6000); return null; });

  const back = p => { if (p.i >= 0) p.cx.clearRect(0, 0, p.cv.width, p.cv.height); p.i = -1; p.t = 0; p.ahead = 0; };
  function inView(p) {
    const r = p.el.getBoundingClientRect(), top = Math.max(0, r.top), end = Math.min(innerHeight, r.bottom);
    return r.height > 0 && end - top > Math.min(r.height, innerHeight) * .3 && getComputedStyle(p.el).visibility !== 'hidden';
  }
  function draw(p, dt) {
    const f = p.film.f, step = 1000 / p.film.fps; p.t += dt; if (p.t > f.length * step + HOLD) { p.i = -1; p.t = 0; p.ahead = 0; }
    const to = Math.min(f.length - 1, Math.floor(p.t / step));
    while (p.i < to) { // each picture only holds what changed, so none may be left out
      const next = f[p.i + 1]; if (!next.every(a => a[2].complete)) { p.t = Math.max(0, p.i) * step; break; }
      for (const [x, y, m] of next) if (m.naturalWidth) p.cx.drawImage(m, x, y); p.i++;
    }
    for (; p.ahead < Math.min(f.length, p.i + 8); p.ahead++) for (const a of f[p.ahead]) a[2].decode().catch(() => {});
  }
  function frame(now) {
    raf = 0; const dt = Math.min(100, now - last); last = now; let busy = false;
    for (const p of list) {
      if (!p.near) continue; busy = true;
      if (!inView(p)) { back(p); continue; }
      if (p.film) { if (p.on) draw(p, dt); } else if (!p.asked) { p.asked = true; load(p.url).then(d => { p.asked = false; if (d) ready(p, d); else { p.asked = true; setTimeout(() => { p.asked = false; }, 6100); } }); }
    }
    if (busy) raf = requestAnimationFrame(frame);
  }
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  function ready(p, d) {
    p.cv.width = d.w; p.cv.height = d.h; p.film = d; if (d.f.length / d.fps <= 5 && !calm.matches) return;
    const b = p.button = document.createElement('button'), name = p.el.dataset.name || 'film'; b.type = 'button'; b.className = 'film-stop';
    const say = () => { b.setAttribute('aria-label', (p.on ? 'Pause the ' : 'Play the ') + name); b.innerHTML = `<svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><path d="${p.on ? 'M2 1h3v10H2zM7 1h3v10H7z' : 'M2.5 .8 11 6l-8.5 5.2z'}"/></svg>`; };
    b.onclick = () => { p.on = !p.on; say(); wake(); }; say(); p.el.append(b);
  }

  const watch = self.IntersectionObserver ? new IntersectionObserver(all => {
    for (const e of all) { const p = list.find(q => q.el === e.target); if (!p) continue; p.near = e.isIntersecting; if (p.near) wake(); else back(p); }
  }, {rootMargin: '20% 0px'}) : null;
  function scan(root = document) {
    list = list.filter(p => p.el.isConnected || void (watch && watch.unobserve(p.el)));
    for (const el of root.querySelectorAll('[data-film]')) {
      if (seen.has(el)) continue; seen.add(el); const cv = el.querySelector('canvas'), cx = cv && cv.getContext('2d'); if (!cx) continue;
      const p = {el, cv, cx, url: el.dataset.film, on: !calm.matches, near: !watch, film: null, i: -1, t: 0, ahead: 0}; list.push(p); if (watch) watch.observe(el); else wake();
    }
  }
  // a phone may drop a drawing while the page is away: start again on the way back
  const again = () => { if (!document.hidden) { list.forEach(back); wake(); } };
  addEventListener('pageshow', again); document.addEventListener('visibilitychange', again);
  return {scan, list: () => list};
})();
filmPlayer.scan();
