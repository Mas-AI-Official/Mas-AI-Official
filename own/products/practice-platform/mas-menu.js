/* The MAS-AI menu. One file for mas-ai.co and the six product sites: <mas-menu site="..."></mas-menu>.
   It keeps its own styles inside, loads nothing from another address, sets no cookie and stores nothing.
   How to use it: README.md beside this file. Names, prices and links live here, once. */
(() => {
if (self.masMenu) return;
const DIR = new URL('.', document.currentScript?.src || location.href).href;

/* need: the answer the start form ticks. pic: a still from the services film. */
const SERVICES = [
  {need: 'website', name: 'Web design', line: 'Every page designed for you and written with you.', price: '$100 a page'},
  {need: 'software', name: 'Web apps and software', line: 'The tool your team needs, made for how you work.', price: 'From $15,000'},
  {need: 'ai-product', name: 'AI in your website', line: 'It answers visitors from your own approved pages.', price: 'From $2,500'},
  {need: 'manual', name: 'Automation', line: 'One repeated job, done from start to finish.', price: 'From $2,500'},
  {need: 'private-ai', name: 'AI on your own hardware', line: 'You decide where it runs and who sees your data.', price: 'Quoted after a plan'},
  {need: 'security', name: 'Security reviews', line: 'We check a site or app you own and report what to fix.', price: 'Quoted per job'},
  {need: 'growth-content', name: 'Videos and posts', line: 'Four short videos a month. Written posts are extra.', price: 'From $750 a month'},
  {need: 'care', name: 'Care after launch', line: 'Updates, backups and small changes.', price: 'From $150 a month'}];
const GROUPS = [['Websites and software', ['website', 'software', 'ai-product', 'security']], ['AI, videos and care', ['manual', 'private-ai', 'growth-content', 'care']]];
const PRODUCTS = [
  {id: 'daena', name: 'Daena', job: 'Office work and automation', to: '/products/daena/', dot: '#6a4dff', logo: 1},
  {id: 'studio', name: 'MAS-AI Studio', job: 'Videos and posts', to: '/products/mas-ai-studio/', dot: '#f0502c', logo: 1},
  {id: 'career', name: 'Careerperch', job: 'Job applications, for job seekers', to: '/products/careerperch/', dot: '#c98f00', logo: 1},
  {id: 'meeting', name: 'MeetingOPS', job: 'Meeting notes and tasks', to: '/products/meetingops/', dot: '#0d9c8c', logo: 1},
  {id: 'practice', name: 'Practice Platform', job: 'Booking across several places', to: '/products/practice-platform/', dot: '#9a63e8', logo: 1},
  {id: 'security', name: 'Security testing', job: 'Security tests of systems you own', to: '/products/security-testing/', dot: '#0f9f6b'}];
/* On a product's own site: the label its links carry, and the services that fit its visitors. */
const SITES = {
  daena: {from: 'daena', fit: ['manual', 'private-ai', 'ai-product']},
  studio: {from: 'mas-ai-studio', fit: ['growth-content', 'website', 'ai-product']},
  career: {from: 'careerperch', fit: ['website', 'software']},
  meeting: {from: 'meetingops', fit: ['manual', 'software', 'private-ai']},
  practice: {from: 'practice-platform', fit: ['website', 'ai-product', 'care']},
  security: {from: 'security-testing', fit: ['security', 'care', 'software']}};
const NOTE = 'Canadian dollars. You get the exact price in writing before you agree.';

const STATE = 'MAS-AI Studio\'s videos and posts work today. Daena is in private preview, and the other four are still being built.';

const M = self.masMenu = {SERVICES, PRODUCTS, SITES, file: self.masMenuFile || (n => DIR + n), url: self.masMenuUrl};
for (const p of PRODUCTS) p.name = self.masMenuNames?.[p.id] || p.name;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const CSS = `
:host{--fg:var(--mm-fg,#fff);--bg:var(--mm-bg,transparent);--deep:var(--mm-deep,#0b1030);--gold:#e0a63a;--m:var(--mm-gutter,max(24px,calc((100vw - 1306px)/2)));--h:76px;
 position:fixed;inset:0 0 auto;z-index:var(--mm-z,40);display:block;color:var(--fg);font-size:17px;font-weight:400;line-height:1.35;letter-spacing:0;text-align:left;-webkit-font-smoothing:antialiased}
/* the page may have its own styles named open, light or sc: these keep them off the bar */
:host{position:fixed!important;inset:0 0 auto!important;display:block!important;visibility:visible!important;opacity:1!important;width:auto!important;height:auto!important;min-width:0!important;max-width:none!important;min-height:0!important;max-height:none!important;margin:0!important;padding:0!important;border:0!important;overflow:visible!important;background:none!important;color:var(--fg)!important;transform:none!important;filter:none!important;clip-path:none!important}
:host([sticky]){position:sticky!important}
:host(.sc){--bg:var(--mm-bg-dark,#10163f)}:host(.light){--bg:var(--mm-bg-light,#f1f0ec);--fg:var(--mm-fg-light,#14162b)}
:host(.open){z-index:2147483000}:host(.open[site=mas-ai]){--bg:var(--deep);--fg:#fff}
*{box-sizing:border-box;margin:0;min-width:0}ul{list-style:none;padding:0}a{color:inherit;text-decoration:none}button{font:inherit;color:inherit;border:0;background:none;padding:0;cursor:pointer}[hidden]{display:none!important}
:focus-visible{outline:3px solid currentColor;outline-offset:3px;border-radius:8px}
.bar{display:flex;align-items:center;gap:6px;height:calc(var(--h) + env(safe-area-inset-top));padding:env(safe-area-inset-top) var(--m) 0;background:var(--bg);transition:background .25s,color .25s}
.brand{display:flex;align-items:center;gap:14px;margin-right:auto;white-space:nowrap}
.by{display:flex;align-items:center;min-height:44px;font-size:15px;opacity:.82}.by:hover{opacity:1;text-decoration:underline;text-underline-offset:4px}
nav{display:flex;align-items:center;gap:2px}
.top{display:flex;align-items:center;min-height:44px;padding:0 13px;border-radius:99px;font-weight:540;white-space:nowrap}
.top::before{content:"";width:9px;height:9px;border-radius:9px;background:var(--mm-accent,var(--gold));margin:0 8px 0 -17px;transform:scale(0);transition:transform .22s,margin .22s}
.top.on::before,.top[aria-current]::before{transform:none;margin-left:0}
button.top::after,.fold::after{content:"";width:7px;height:7px;margin:-4px 2px 0 10px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg);transition:transform .2s}
button[aria-expanded=true].top::after{transform:translateY(4px) rotate(225deg)}
@media(hover:hover){.top:hover{background:color-mix(in srgb,currentColor 11%,transparent)}}
.top[aria-expanded=true]{background:color-mix(in srgb,currentColor 11%,transparent)}
.go{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:0 21px;border-radius:99px;background:var(--fg);color:var(--mm-go,#0b1030);font-weight:620;white-space:nowrap;margin-left:8px}
:host(.light:not(.open)) .go{color:var(--mm-go-light,#fff)}.go:active{transform:scale(.97)}
.mb{display:none;min-height:46px;padding:0 19px;border-radius:99px;border:2px solid currentColor;font-weight:620;margin-left:8px}
/* the drop-down: one sheet of paper under the bar */
.pan{position:absolute;top:calc(var(--h) + env(safe-area-inset-top) - 6px);left:0;padding-top:12px}
.sh{background:#fff;color:#14162b;border-radius:24px;box-shadow:0 34px 80px -24px rgba(11,16,48,.5),0 3px 14px rgba(11,16,48,.14);max-height:calc(100vh - var(--h) - 26px);overflow:auto;overscroll-behavior:contain;border:1px solid rgba(20,22,43,.08)}
.pan.in .sh{animation:mm .2s cubic-bezier(.2,.8,.2,1)}@keyframes mm{from{opacity:0;transform:translateY(-10px)}}
.sv{width:min(1124px,calc(100vw - 40px))}.sv .g{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) 252px;gap:0 14px;padding:22px 22px 16px}
.h{padding:0 14px 8px;font-size:15px;font-weight:600;color:#5b5d70}
.r{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 14px;align-items:baseline;padding:11px 14px;border-radius:14px}.r b{font-size:18px;font-weight:640;letter-spacing:-.01em;line-height:1.25}.r em{font-style:normal;font-weight:600;font-size:15.5px;font-variant-numeric:tabular-nums}.r span{grid-column:1/-1;color:#4d4f63;font-size:15.5px;line-height:1.4;text-wrap:pretty}
.r:hover,.r:focus-visible,.pr a:hover,.pr a:focus-visible,.own a:hover,.own a:focus-visible{background:#f1f0ec}.r:focus-visible,.pr a:focus-visible,.own a:focus-visible{outline-offset:-3px}
.see{align-self:stretch;position:relative;border-radius:18px;background:#f1f0ea;overflow:hidden;min-height:228px}.see img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:0;transition:opacity .2s}.see img.on{opacity:1}
.f{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 24px;padding:12px 36px;border-top:1px solid #e3e1da;color:#4d4f63;font-size:15.5px}.f a{display:flex;align-items:center;min-height:44px;color:#14162b;font-weight:620;text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:1.5px}
.pw{width:min(720px,calc(100vw - 40px))}.pr{display:grid;grid-template-columns:1fr 1fr;gap:2px 8px;padding:16px}.pr a{display:flex;align-items:center;gap:15px;min-height:66px;padding:9px 12px;border-radius:14px}.pr b{display:block;font-size:17.5px;font-weight:640;line-height:1.25}.pr i{display:block;font-style:normal;color:#4d4f63;font-size:15px;line-height:1.35}.pr img,.dot{flex:none;width:44px;height:44px}.dot{display:grid;place-items:center}.dot::before{content:"";width:22px;height:22px;border-radius:22px;background:var(--c)}
.sf{width:min(430px,calc(100vw - 40px))}.sf .g{padding:20px 12px 10px}.sf .f{padding:12px 26px 10px}
.own{width:290px;padding:12px}.own a{display:flex;align-items:center;min-height:46px;padding:0 14px;border-radius:12px;font-weight:560}
[aria-current=page] b{text-decoration:underline;text-decoration-color:var(--c,var(--gold));text-decoration-thickness:3px;text-underline-offset:5px}
/* the phone: a full page of large rows that open in place */
.ph{display:none}
@media(max-width:1020px){:host{--m:var(--mm-gutter,22px)}nav{display:none}.mb{display:block}
:host(.open) .ph{display:flex;flex-direction:column;position:fixed;inset:calc(var(--h) + env(safe-area-inset-top)) 0 0;background:var(--deep);color:#fff;animation:mm .22s cubic-bezier(.2,.8,.2,1)}
.sl{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:6px var(--m) 28px}.sl>ul>li{border-top:1px solid rgba(255,255,255,.17)}.sl>ul>li:first-child{border-top:0}
.t1{display:flex;align-items:center;width:100%;min-height:68px;font-size:26px;font-weight:600;letter-spacing:-.02em;text-align:left}.fold::after{width:11px;height:11px;border-width:0 2.5px 2.5px 0;margin:-7px 5px 0 auto}.fold[aria-expanded=true]::after{transform:translateY(5px) rotate(225deg)}
.in{padding:0 0 16px}.in .h{padding:12px 0 4px;color:#c9d0ff}.in .r{padding:12px 0;min-height:64px}.in .r b{font-size:19px}.in .r span{color:#d3d8f7;font-size:16px}.in .r em{font-size:16px;color:#ffd98a}.in .r:hover,.in .r:focus-visible,.in .pr a:hover,.in .own a:hover{background:none}.in .pr{grid-template-columns:1fr;padding:0;gap:0}.in .pr a{padding:8px 0;min-height:66px}.in .pr b{font-size:19px}.in .pr i{color:#d3d8f7;font-size:16px}.in .own{width:auto;padding:0}.in .own a{padding:0;min-height:52px;font-size:19px}.in .n{color:#c9d0ff;font-size:15.5px;padding-top:12px}.in .al{display:inline-flex;align-items:center;min-height:48px;font-weight:620;text-decoration:underline;text-underline-offset:4px}
.ft{padding:12px var(--m) calc(14px + env(safe-area-inset-bottom));border-top:1px solid rgba(255,255,255,.17)}.ft .go{display:flex;width:100%;min-height:54px;margin:0;background:#fff;color:#0b1030;font-size:18px}
:host(.open) .bar .go{visibility:hidden}}
@media(max-width:860px){:host{--h:68px}.by{display:none}.go,.mb{min-height:44px}.bar{gap:0}.brand{gap:9px}.bar .go{padding:0 13px}.mb{padding:0 13px}}
@media(max-width:560px){:host(:not([site=mas-ai])) .bar .go{display:none}}
@media(max-width:350px){.bar .go{display:none}}
@media(min-width:1021px) and (max-width:1180px){.sv .g{grid-template-columns:1fr 1fr}.see{display:none}.top{padding:0 10px}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
@media(forced-colors:active){.sh{border:2px solid}.go{border:2px solid}}`;

class Menu extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;
    const site = this.getAttribute('site') || 'mas-ai', S = SITES[site], home = !S;
    const base = this.getAttribute('base') ?? (home || /^(www\.)?mas-ai\.co$/.test(location.hostname) ? '' : 'https://mas-ai.co');
    // where a link goes. From a product's site it says which site it came from, so an inquiry can say so too
    const to = p => { if (M.url) return M.url(p); if (!S) return base + p; const [a, h] = p.split('#'); return base + a + (a.includes('?') ? '&' : '?') + `utm_source=${S.from}&utm_medium=menu` + (h ? '#' + h : '') };
    const by = Object.fromEntries(SERVICES.map(s => [s.need, s]));
    const row = n => { const s = by[n]; return `<li><a class="r" data-n="${n}" href="${esc(to('/services/?s=' + n))}"><b>${s.name}</b><em>${s.price}</em><span>${s.line}</span></a></li>` };
    // a product's own site stays short: the services that fit it, and one link to all of them. mas-ai.co has the whole list
    const mine = S && PRODUCTS.find(p => p.id == site), groups = S ? [['Goes well with ' + mine.name, S.fit]] : GROUPS;
    const list = k => groups.map(([h, l], i) => `<div><p class="h" id="${k}${i}">${h}</p><ul aria-labelledby="${k}${i}">${l.map(row).join('')}</ul></div>`).join('');
    const six = d => `<ul class="pr">${PRODUCTS.map(p => `<li><a href="${esc(to(p.to))}" style="--c:${p.dot}">${p.logo ? `<img src="${M.file(`logo-${p.id}${d}.svg`)}" width="44" height="44" alt="" loading="lazy">` : '<u class="dot"></u>'}<span><b>${p.name}</b><i>${p.job}</i></span></a></li>`).join('')}</ul>`;
    const own = [...this.querySelectorAll('[slot=own]')].map(a => `<li><a href="${esc(a.getAttribute('href'))}">${esc(a.textContent.trim())}</a></li>`).join('');
    const flat = [...(home ? [['built', 'Our work', '/#built'], ['prices', 'Prices', '/#prices']] : []), ['about', 'About', '/about/']];
    const drops = [...(own ? [['own', 'This site', `<div class="sh"><ul class="own">${own}</ul></div>`, `<ul class="own">${own}</ul>`]] : []),
      ['services', 'Services', `<div class="sh ${home ? 'sv' : 'sf'}"><div class="g">${list('g')}${home ? `<div class="see" aria-hidden="true">${SERVICES.map((s, i) => `<img data-n="${s.need}" data-src="${M.file(s.need + '.webp')}" alt=""${i ? '' : ' class="on"'}>`).join('')}</div>` : ''}</div><div class="f"><span>${NOTE}</span><a href="${esc(to('/services/'))}">See all services</a></div></div>`,
        `${list('q')}<p class="n">${NOTE}</p><a class="al" href="${esc(to('/services/'))}">See all services</a>`],
      ...(home ? [['products', 'Products', `<div class="sh pw">${six('')}<div class="f"><span>${STATE}</span></div></div>`, six('-d') + `<p class="n">${STATE}</p>`]] : [])];
    const quote = `<a class="go" href="${esc(to('/start/'))}">Get a quote</a>`, go = this.querySelector('[slot=go]');
    const r = this.attachShadow({mode: 'open'});
    r.innerHTML = `<style>${CSS}</style><div class="bar"><div class="brand"><slot name="brand"></slot>${home ? '' : `<a class="by" href="${esc(to('/'))}">by MAS-AI</a>`}</div>
<nav aria-label="Main">${drops.map(([id, name, html]) => `<div class="d"><button class="top" type="button" data-k="${id}" aria-expanded="false" aria-controls="p-${id}">${name}</button><div class="pan" id="p-${id}" hidden>${html}</div></div>`).join('')}${flat.map(([id, n, h]) => `<a class="top" data-k="${id}" href="${esc(to(h))}">${n}</a>`).join('')}</nav>
${go ? `<a class="go" href="${esc(go.getAttribute('href'))}">${esc(go.textContent.trim())}</a>` : quote}<button class="mb" type="button" aria-expanded="false" aria-controls="ph">Menu</button></div>
<div class="ph" id="ph"><div class="sl"><ul>${drops.map(([id, name, , html]) => `<li><button class="t1 fold" type="button" aria-expanded="false" aria-controls="f-${id}">${name}</button><div class="in" id="f-${id}" hidden>${html}</div></li>`).join('')}${flat.map(([, n, h]) => `<li><a class="t1" href="${esc(to(h))}">${n}</a></li>`).join('')}</ul></div><div class="ft">${go ? `<a class="go" href="${esc(go.getAttribute('href'))}">${esc(go.textContent.trim())}</a>` : quote}</div></div>`;
    if (/^\/about\/?$/.test(location.pathname) && home) r.querySelector('nav [data-k=about]').setAttribute('aria-current', 'page');
    this.wire(r);
  }
  /* the top word that belongs to the part on screen gets the gold dot */
  set here(k) { this.shadowRoot?.querySelectorAll('nav .top').forEach(e => e.classList.toggle('on', e.dataset.k == k)) }
  wire(r) {
    const $ = s => r.querySelector(s), $$ = s => [...r.querySelectorAll(s)], tops = $$('nav button.top'), pan = b => $('#' + b.getAttribute('aria-controls'));
    let cur = null, pin = false, t = 0;
    const show = (b, k) => {
      clearTimeout(t); if (cur == b) { if (k) pin = true; return } const was = cur; shut(); cur = b; pin = !!k; const p = pan(b);
      b.setAttribute('aria-expanded', 'true'); p.hidden = false; p.classList.toggle('in', !was);
      const q = b.getBoundingClientRect(), w = p.offsetWidth, x = Math.max(20, Math.min(q.left + q.width / 2 - w / 2, document.documentElement.clientWidth - w - 20)); p.style.left = x - this.getBoundingClientRect().left + 'px';
      p.querySelectorAll('img[data-src]').forEach(i => { i.src = i.dataset.src; i.removeAttribute('data-src') })
    };
    const shut = back => { clearTimeout(t); if (!cur) return; const b = cur; cur = null; pin = false; b.setAttribute('aria-expanded', 'false'); pan(b).hidden = true; if (back) b.focus() };
    // a mouse that rests on a word opens it. One that only passes does not. It stays open while the mouse is on the word or the sheet, and a moment longer
    tops.forEach(b => {
      const box = b.parentElement, m = e => e.pointerType == 'mouse';
      box.addEventListener('pointerenter', e => { if (!m(e)) return; clearTimeout(t); if (cur != b) t = setTimeout(() => show(b), cur ? 160 : 300) });
      box.addEventListener('pointerleave', e => { if (!m(e)) return; clearTimeout(t); if (cur && !pin) t = setTimeout(() => shut(), 420) });
      b.addEventListener('click', () => { cur == b && pin ? shut() : show(b, 1) });
      b.addEventListener('keydown', e => { if (e.key == 'ArrowDown') { e.preventDefault(); show(b, 1); pan(b).querySelector('a')?.focus() } });
    });
    $$('.pan .r').forEach(a => { const f = () => $$('.see img').forEach(i => i.classList.toggle('on', i.dataset.n == a.dataset.n)); a.addEventListener('pointerenter', f); a.addEventListener('focus', f) });
    $('nav').addEventListener('focusout', e => { if (cur && e.relatedTarget && !cur.parentElement.contains(e.relatedTarget)) shut() });
    document.addEventListener('pointerdown', e => { if (cur && !e.composedPath().includes(cur.parentElement)) shut() });
    // the phone page. The rest of the page can't be reached until it closes
    const mb = $('.mb'), wide = matchMedia('(min-width:1021px)'); let off = [];
    const phone = (o, back) => {
      if (o == this.classList.contains('open')) return; this.classList.toggle('open', o); mb.setAttribute('aria-expanded', o); mb.textContent = o ? 'Close' : 'Menu'; document.documentElement.style.overflow = o ? 'hidden' : '';
      if (o) { let n = this; off = []; while (n && n != document.body) { for (const s of n.parentElement?.children || []) if (s != n && !s.inert && !/^(SCRIPT|STYLE|TEMPLATE)$/.test(s.tagName)) { s.inert = true; off.push(s) } n = n.parentElement } $('.sl').scrollTop = 0 } else { off.forEach(s => s.inert = false); off = []; if (back) mb.focus() }
    };
    mb.addEventListener('click', () => phone(!this.classList.contains('open')));
    $$('.fold').forEach(b => b.addEventListener('click', () => { const o = b.getAttribute('aria-expanded') != 'true'; $$('.fold').forEach(x => { const y = x == b && o; x.setAttribute('aria-expanded', y); $('#' + x.getAttribute('aria-controls')).hidden = !y }); if (o) { const s = $('.sl'), d = b.getBoundingClientRect().top - s.getBoundingClientRect().top; if (d < 0 || d > s.clientHeight * .5) s.scrollTop += d } }));
    wide.addEventListener('change', () => phone(false));
    r.addEventListener('click', e => { if (e.target.closest('a')) setTimeout(() => { shut(); phone(false) }) });
    document.addEventListener('keydown', e => { if (e.key != 'Escape') return; if (cur) { const inside = r.activeElement; shut(!!inside || pin) } else phone(false, true) });
    addEventListener('pageshow', e => { if (e.persisted) { shut(); phone(false) } });
    M.close = () => { shut(); phone(false) };
  }
}
customElements.define('mas-menu', Menu);
})();
