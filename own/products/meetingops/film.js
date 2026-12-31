/* Films that start by themselves, also on a phone that refuses to play video, as an iPhone does in Low Power Mode.
   A normal video is used wherever it may play. If play() is refused, the same mp4 file is decoded and drawn on a canvas.
   If the browser can't do that either, still frames from a small json file are drawn: [[seconds, base64 webp], ...].
     const f = new Film(video, 'x.mp4', {frames: 'x.json', loop: false});
     f.load()   just before it comes into view        f.play()   true once it moves, false if nothing on this browser can move it
     f.pause()  f.currentTime  f.paused  f.ended      f.drop()   far away: give the memory back
     f.shown = false hides it, so a picture you keep underneath shows. Events: play, ended.
   Put video and canvas on top of each other in css: both get the same place in the same box. The films have no sound.
   Yours to do: play when it comes into view, a pause button on anything that moves for more than five seconds,
   and no play() for people who ask for less motion. */
self.Film = (() => {
  // the few parts of an mp4 file needed to hand its pictures to the decoder, one by one
  function open(buf) {
    const d = new DataView(buf), u = o => d.getUint32(o), name = o => String.fromCharCode(d.getUint8(o), d.getUint8(o + 1), d.getUint8(o + 2), d.getUint8(o + 3));
    const kids = (a, z) => { const out = []; while (a + 8 <= z) { let n = u(a), h = 8; if (n === 1) { n = u(a + 8) * 2 ** 32 + u(a + 12); h = 16 } if (!n) n = z - a; if (n < h) break; out.push({t: name(a + 4), a: a + h, z: a + n}); a += n } return out };
    const down = (b, ...path) => path.reduce((x, t) => x && kids(x.a, x.z).find(k => k.t === t), b);
    const trak = kids(down({a: 0, z: buf.byteLength}, 'moov').a, down({a: 0, z: buf.byteLength}, 'moov').z).filter(k => k.t === 'trak').find(k => name(down(k, 'mdia', 'hdlr').a + 8) === 'vide');
    const mdhd = down(trak, 'mdia', 'mdhd').a, scale = u(mdhd + (d.getUint8(mdhd) ? 20 : 12)), stbl = down(trak, 'mdia', 'minf', 'stbl'), box = t => down(stbl, t);
    const entry = box('stsd').a + 8, avcC = kids(entry + 86, entry + u(entry)).find(k => k.t === 'avcC'), cc = new Uint8Array(buf, avcC.a, avcC.z - avcC.a);
    const runs = (t, f) => { const b = box(t), out = []; if (b) for (let i = 0, n = u(b.a + 4); i < n; i++) f(b.a + 8 + i * 8, out); return out };
    const step = runs('stts', (o, out) => { for (let k = u(o); k--;) out.push(u(o + 4)) }), late = runs('ctts', (o, out) => { for (let k = u(o); k--;) out.push(d.getInt32(o + 4)) });
    const sz = box('stsz').a, same = u(sz + 4), count = u(sz + 8), size = i => same || u(sz + 12 + i * 4), far = box('co64'), co = (far || box('stco')).a, chunk = i => far ? u(co + 8 + i * 8) * 2 ** 32 + u(co + 12 + i * 8) : u(co + 8 + i * 4);
    const sc = box('stsc').a, group = [...Array(u(sc + 4))].map((_, i) => [u(sc + 8 + i * 12) - 1, u(sc + 12 + i * 12)]), ss = box('stss'), keys = ss && new Set([...Array(u(ss.a + 4))].map((_, i) => u(ss.a + 8 + i * 4) - 1));
    const all = []; let i = 0, time = 0;
    for (let c = 0, g = 0; i < count; c++) { while (group[g + 1] && group[g + 1][0] <= c) g++; let at = chunk(c); for (let k = group[g][1]; k-- && i < count; i++) { all.push({at, n: size(i), t: time + (late[i] || 0), key: !keys || keys.has(i)}); at += size(i); time += step[i] } }
    const first = all.reduce((m, s) => Math.min(m, s.t), Infinity); all.forEach(s => s.t = (s.t - first) / scale);
    return {all, length: time / scale, bytes: s => new Uint8Array(buf, s.at, s.n), config: {codec: 'avc1.' + [...cc.slice(1, 4)].map(b => b.toString(16).padStart(2, '0')).join(''), codedWidth: d.getUint16(entry + 32), codedHeight: d.getUint16(entry + 34), description: cc, optimizeForLatency: false}};
  }
  const get = async (url, how) => { const r = await fetch(url); if (!r.ok) throw Error(r.status + ' ' + url); return r[how]() };

  // the same mp4, decoded picture by picture
  class Decoded {
    async open(url) { if (!self.VideoDecoder) throw Error('no decoder'); this.m = open(await get(url, 'arrayBuffer')); this.length = this.m.length; if (!(await VideoDecoder.isConfigSupported(this.m.config)).supported) throw Error('not this film'); this.seek(0); return this }
    seek(t) { this.stop(); const all = this.m.all; this.q = []; this.i = 0; this.out = 0; this.given = 0; this.done = false; all.forEach((s, i) => { if (s.key && s.t <= t + .001) this.i = i });
      const dec = this.dec = new VideoDecoder({output: f => { if (this.dec !== dec) return f.close(); this.out++; if (f.timestamp / 1e6 < t - .034) f.close(); else this.q.push(f); this.feed() }, error: e => { if (this.dec === dec) this.bad = e }}); dec.configure(this.m.config); this.feed() }
    feed() { const all = this.m.all, dec = this.dec; while (this.i < all.length && this.given - this.out < 12 && this.q.length < 5) { const s = all[this.i++]; this.given++; dec.decode(new EncodedVideoChunk({type: s.key ? 'key' : 'delta', timestamp: Math.round(s.t * 1e6), data: this.m.bytes(s)})) }
      if (this.i >= all.length && !this.done) { this.done = true; dec.flush().catch(() => {}) } }
    at(t) { if (this.bad) throw this.bad; while (this.q.length > 1 && this.q[1].timestamp / 1e6 <= t + .002) this.q.shift().close(); this.feed(); const f = this.q[0]; // nothing newer yet, and more to come: wait for it
      return f && {pic: f, w: f.displayWidth, h: f.displayHeight, id: f.timestamp, wait: this.q.length < 2 && this.out < this.m.all.length && t > f.timestamp / 1e6 + .1} }
    stop() { const d = this.dec; this.dec = null; (this.q || []).forEach(f => f.close()); this.q = []; if (d && d.state !== 'closed') d.close() }
    close() { this.stop(); this.m = null }
  }
  // still frames, for a browser without a decoder
  class Stills {
    async open(url) { if (!url) throw Error('no stills'); const l = await get(url, 'json'); this.l = l.map(([t, b]) => { const m = new Image; m.src = 'data:image/webp;base64,' + b; return {t, m} }); this.length = l.at(-1)[0] + .1; await this.l[0].m.decode(); return this }
    seek() {}
    at(t) { let k = 0; while (k < this.l.length - 1 && this.l[k + 1].t <= t + .002) k++; const m = this.l[k].m; return m.complete && m.naturalWidth ? {pic: m, w: m.naturalWidth, h: m.naturalHeight, id: k} : this.last && {...this.last, wait: true} }
    close() { this.l = [] }
  }

  const films = new Set;
  document.addEventListener('visibilitychange', () => { if (!document.hidden) films.forEach(f => f.back()) }); addEventListener('pageshow', e => { if (e.persisted) films.forEach(f => f.back()) });

  return class Film extends EventTarget {
    static refused = false; static asked = false; static plain = false; // plain: the decoder didn't work here, so go straight to the stills
    constructor(v, src, {frames, loop = false} = {}) {
      super(); Object.assign(this, {v, src, frames, loop, wants: false, t: 0, ended: false}); v.muted = v.defaultMuted = v.playsInline = true; for (const a of ['muted', 'playsinline']) v.setAttribute(a, ''); v.removeAttribute('controls'); v.loop = loop; v.style.opacity = 0;
      const c = this.c = document.createElement('canvas'); c.className = v.className; c.setAttribute('aria-hidden', true); c.width = c.height = 1; Object.assign(c.style, {position: 'absolute', inset: 0, opacity: 0, pointerEvents: 'none'}); v.after(c); films.add(this);
      v.addEventListener('playing', () => { if (this.wants && !this.drawn) { this.shown = true; this.say('play') } });
      v.addEventListener('ended', () => { if (this.drawn) return; this.wants = false; this.ended = true; this.say('ended') });
    }
    say(e) { this.dispatchEvent(new Event(e)) }
    set shown(on) { this.v.style.opacity = on && !this.drawn ? 1 : 0; this.c.style.opacity = on && this.drawn ? 1 : 0 }
    get paused() { return this.drawn ? !this.raf : this.v.paused }
    get currentTime() { return this.drawn ? this.t : this.v.currentTime }
    set currentTime(t) { this.ended = false; this.t = t; if (this.drawn) { this.id = null; this.r && this.r.seek(t) } else if (this.v.src) this.v.currentTime = t }
    load() {
      if (Film.refused) this.drawn = true; if (this.drawn) return void this.ready();
      const v = this.v; if (!v.src || v.error) { v.src = this.src; v.preload = 'auto'; v.load() }
      if (!Film.asked) { Film.asked = true; v.play().then(() => { if (!this.wants) { v.pause(); v.currentTime = 0 } }, e => { if (e.name === 'NotAllowedError') { Film.refused = true; if (!this.wants) this.load() } }) } // ask once, early, so the first film doesn't start late
    }
    ready() { return this.opening ||= (async () => { const mine = this.turn = {}; for (const K of Film.plain ? [Stills] : [Decoded, Stills]) { const r = new K; try { await r.open(K === Stills ? this.frames : this.src); if (this.turn !== mine) { r.close(); return false } if (this.t) r.seek(this.t); this.r = r; return true } catch (e) { r.close(); if (K === Decoded && /decoder/.test(e.message)) Film.plain = true } } this.opening = null; return false })() }
    async play() {
      this.wants = true; if (this.ended) this.currentTime = 0; this.load(); if (this.drawn) return this.draw();
      clearTimeout(this.slow); this.slow = setTimeout(() => { if (this.wants && !this.drawn && this.v.readyState < 3) this.change() }, 5000); // neither playing nor refused
      try { await this.v.play(); return true } catch (e) { if (e.name === 'AbortError' || !this.wants) return this.drawn ? this.draw() : true; if (e.name === 'NotAllowedError') Film.refused = true; return this.change() }
    }
    change() { this.t = this.v.currentTime || this.t; this.drawn = true; this.v.pause(); this.v.style.opacity = 0; return this.wants ? this.draw() : true }
    async draw() {
      if (!await this.ready()) return !this.wants; if (!this.wants || this.raf) return true; const x = this.c.getContext('2d'); let last = performance.now(), idle = 0, moving;
      const done = new Promise(ok => moving = ok);
      const tick = now => { this.raf = 0; if (!this.wants || !this.r) return moving(true); const dt = Math.min(.1, Math.max(0, now - last) / 1000); last = now; let f;
        try { f = this.r.at(this.t) } catch (e) { idle = 9 }
        if (f && f.id !== this.id) { if (this.c.width !== f.w || this.c.height !== f.h) { this.c.width = f.w; this.c.height = f.h } x.drawImage(f.pic, 0, 0, f.w, f.h); if (this.id == null) { this.shown = true; this.say('play') } this.id = f.id; moving(true) }
        if (f && !f.wait) { this.t += dt; idle = 0 } else idle += dt;
        if (idle > 3) { if (this.r instanceof Decoded) { Film.plain = true; this.r.close(); this.r = this.opening = null; return moving(this.draw()) } this.wants = false; return moving(false) } // it doesn't work here after all
        if (this.t >= this.r.length) { if (this.loop) { this.t = 0; this.r.seek(0) } else { this.wants = false; this.ended = true; this.say('ended'); return } }
        this.raf = requestAnimationFrame(tick) };
      this.id = null; this.raf = requestAnimationFrame(tick); return done;
    }
    pause() { this.wants = false; clearTimeout(this.slow); if (this.raf) cancelAnimationFrame(this.raf); this.raf = 0; this.v.pause() }
    back() { if (this.wants && this.paused) this.play() } // the page was in the background
    drop() { this.pause(); this.shown = false; this.turn = null; this.opening = null; this.r && this.r.close(); this.r = null; this.id = null; this.t = 0; this.ended = false; this.c.width = this.c.height = 1; if (this.v.src) { this.v.removeAttribute('src'); this.v.load() } }
  };
})();
