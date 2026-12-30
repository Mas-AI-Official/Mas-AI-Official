/* Section motion: each section loads once, from left to right, as it comes into view. No library, no css file.
   Mark the parts of a section in the page. What isn't marked never moves.
     data-enter="words"    text: a heading with its lines, a list, questions. It fades in and settles 16px from the left
     data-enter="show"     a picture, a screen, a card: something with edges of its own. It is uncovered from left to right
     data-enter="ground"   a whole section with a colour of its own, such as a dark one: its ground is uncovered the same way
   Everything is visible without this script, and it does nothing when reduced motion is on.
   For pages that draw or change themselves: sectionMotion.scan(part) after new content, sectionMotion.tick() from a frame
   loop of your own (set sectionMotion.own = true first), sectionMotion.finish() to show everything now. */
self.sectionMotion = (() => {
  const SETTLE = 600, UNCOVER = 700, STEP = 80, FROM = 16; // milliseconds; the last one is pixels
  const LOW = .82, HIGH = .94; // a part starts when its top is this far down the window: lower for a slow scroll, higher for a fast one
  const REST = .9; // when the scrolling stops, whatever shows above this line loads too
  const TOO_LATE = .5; // first seen above this line, it is simply there: nobody waits in front of an empty space
  const SPACE = 90; // room round a part for its shadow
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), seen = new WeakSet, now = () => performance.now();
  let list = [], raf = 0, rest = 0, jump = location.hash ? now() + 1500 : 0, y0 = scrollY, t0 = now(), speed = 0;

  const show = p => { if (p.off) { p.el.style.opacity = p.was; p.off = false; } };
  const hide = p => { if (!p.off) { p.was = p.el.style.opacity; p.el.style.opacity = 0; p.off = true; } };
  function play(p, n) {
    show(p); const el = p.el, runs = [], time = (ms, easing) => ({duration: speed > 3 ? ms * .6 : ms, easing, delay: n * STEP, fill: 'backwards'});
    if (p.kind === 'words') { runs.push(el.animate({opacity: [0, 1]}, time(SETTLE / 2, 'linear')), el.animate({translate: [`${-FROM}px 0`, '0 0']}, time(SETTLE, 'cubic-bezier(.22,1,.36,1)'))); }
    else runs.push(el.animate({clipPath: [`inset(${-SPACE}px ${el.offsetWidth}px ${-SPACE}px 0px)`, `inset(${-SPACE}px ${-SPACE}px ${-SPACE}px ${-SPACE}px)`]}, time(UNCOVER, 'cubic-bezier(.3,.2,.1,1)')));
    setTimeout(() => runs.forEach(a => { if (a && a.playState !== 'finished') a.cancel(); }), UNCOVER + n * STEP + 800); // a phone that never runs it still shows the part
  }
  function finish(root = document) { list = list.filter(p => { if (root !== document && !root.contains(p.el)) return true; show(p); return false; }); }

  function tick(still) {
    if (!list.length) return; if (calm.matches) return finish();
    const H = innerHeight, t = now(), end = scrollY + H >= document.documentElement.scrollHeight - 2; let n = 0;
    if (t > t0) { speed = Math.abs(scrollY - y0) / H / (t - t0) * 1000; y0 = scrollY; t0 = t; } // window heights a second
    const line = end ? 1 : still === true ? REST : LOW + (HIGH - LOW) * Math.min(1, Math.max(0, (speed - .5) / 1.5));
    const at = list.map(p => p.el.getBoundingClientRect()); // read everything first, then write
    list = list.filter((p, i) => {
      const r = at[i], top = r.top / H; if (!r.width && !r.height) return true; // not laid out yet
      if (top >= 1) { if (top < 2) hide(p); return true; }
      if (!p.off) return false; // already on screen when we got here: leave it alone
      if (r.bottom <= 0 || top < TOO_LATE || t < jump) { show(p); return false; }
      if (top > line) return true;
      play(p, n++); return false;
    });
  }
  const safe = still => { try { tick(still); } catch (e) { finish(); console.error(e); } };
  const ask = () => { // one frame for each scroll, and one more look when the scrolling rests
    if (now() < jump) jump = Math.max(jump, now() + 300);
    clearTimeout(rest); if (list.length) rest = setTimeout(safe, 120, true);
    if (!api.own) raf ||= requestAnimationFrame(() => { raf = 0; safe(); });
  };
  // a pinned box, or anything round one, must not be moved or clipped: the browser would unpin it
  const pinned = el => [el, ...el.querySelectorAll('*')].some(e => /sticky|fixed/.test(getComputedStyle(e).position));
  function scan(root = document) {
    list = list.filter(p => p.el.isConnected); if (calm.matches || !Element.prototype.animate) return;
    for (const el of [...(root.matches?.('[data-enter]') ? [root] : []), ...root.querySelectorAll('[data-enter]')]) {
      if (seen.has(el)) continue; seen.add(el);
      if (pinned(el)) console.warn('section-motion: left alone, because something in it is pinned', el);
      else list.push({el, kind: el.dataset.enter, off: false});
    }
    safe();
  }

  // a jump (menu, Daena, a link) lands on finished sections: after a click, what comes by is simply there until the visitor scrolls
  const jumps = () => { jump = now() + 1500; }, byHand = () => { jump = 0; };
  addEventListener('click', jumps, true); addEventListener('popstate', jumps);
  for (const e of ['wheel', 'touchmove', 'keydown']) addEventListener(e, byHand, {passive: true, capture: true});
  addEventListener('scroll', ask, {passive: true}); addEventListener('resize', ask); addEventListener('pageshow', ask);
  if (self.ResizeObserver) new ResizeObserver(ask).observe(document.documentElement); // something above opened or closed, and moved the rest without a scroll
  addEventListener('focusin', e => { list = list.filter(p => !p.el.contains(e.target) || void show(p)); }); // the keyboard got there first
  addEventListener('beforeprint', () => finish());
  const api = {scan, tick: safe, finish, own: false};
  return api;
})();
sectionMotion.scan();
