#!/usr/bin/env node
// Writes the home, product, services, about, start and privacy pages into out/, after `next build`.
// These pages are plain HTML, CSS and JS: the files in public/look/ plus the template look/index.html.
// Each page is written out in full, so it reads without scripts and search engines see its text.
// A product can bring its own finished page: plain files in own/<its address>/, such as own/products/practice-platform/.
// They are then served at that address as they are, in place of the short page written here.
// Usage: node scripts/build-look.mjs [--out <dir>] [--own <dir>]   (default out/ and own/, and it runs from `npm run build`)
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join, posix } from 'node:path'
import * as nodeModule from 'node:module'
import vm from 'node:vm'

const ROOT = join(import.meta.dirname, '..')
const at = process.argv.indexOf('--out')
const OUT = at > 0 ? process.argv[at + 1] : join(ROOT, 'out')
const own = process.argv.indexOf('--own')
const OWN = own > 0 ? process.argv[own + 1] : join(ROOT, 'own')
const SITE = 'https://mas-ai.co'
const read = (p) => readFileSync(join(ROOT, p), 'utf8')
const fail = (why) => { console.error(`build-look: ${why}`); process.exit(1) }
if (!existsSync(OUT)) fail(`${OUT} not found: run next build first`)

// TypeScript to plain JS: Node's own stripper where it exists, the typescript package otherwise (CI runs Node 20).
async function strip(code) {
  if (nodeModule.stripTypeScriptTypes) return nodeModule.stripTypeScriptTypes(code, { mode: 'transform' })
  const ts = (await import('typescript')).default
  return ts.transpileModule(code, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText
}

// The company email is written once, in src/content/facts.ts. Nothing else from that file is shipped.
const facts = read('src/content/facts.ts')
const mail = facts.match(/COMPANY = \{[\s\S]*?\bemail: '([^']+)'/)?.[1]
if (!mail) fail('no company email in src/content/facts.ts')

// The start form's sending code, built from the same tested file.
const lib = join(OUT, 'look', 'lib')
mkdirSync(lib, { recursive: true })
writeFileSync(join(lib, 'inquiry.js'), (await strip(read('src/lib/inquiry.ts'))).replace("'../content/facts.ts'", "'./company.js'"))
writeFileSync(join(lib, 'attribution.js'), await strip(read('src/lib/attribution.ts')))
writeFileSync(join(lib, 'company.js'), `export const COMPANY = ${JSON.stringify({ email: mail })}\n`)

// Run the page code that holds the words, with real addresses switched on.
const LIVE = { mail, own: [] }
const ctx = vm.createContext({ LIVE, URLSearchParams })
ctx.self = ctx
const code = ['pages', 'products', 'templates'].map((f) => read(`public/look/${f}.js`)).join('\n')
const T = vm.runInContext(`${code}\n;({ALL,PRODUCTS,MARKS,EXTRA,PAGES,NEED,NEED_WORDS,ASK_FOR,needOf,TOOLS,WHERE,HARD,TIME,HEARD,ROUTES,HOME_TITLE,fix,titleOf,SERVICES,servicesHTML,plainHTML,PRICES,JOBS,lampsHTML,sections,pageHTML,offersHTML})`, ctx)

// The form's choices must be the ones the sending code knows.
const inquiry = await import(`data:text/javascript,${encodeURIComponent((await strip(read('src/lib/inquiry.ts'))).replace(/import .*facts\.ts'/, "const COMPANY = {email: ''}"))}`)
const same = (a, b, what) => { if (JSON.stringify(a) !== JSON.stringify(b.map((o) => [o.id, o.label]))) fail(`the start form's ${what} differ from src/lib/inquiry.ts`) }
same(T.TOOLS, inquiry.TOOL_OPTIONS, 'tools')
same(T.WHERE, inquiry.DATA_OPTIONS, 'data choices')
same(T.HARD, inquiry.HARDWARE_OPTIONS, 'hardware choices')
same(T.TIME, inquiry.TIMELINE_OPTIONS, 'timeline choices')
same(T.HEARD, inquiry.HEARD_OPTIONS, 'sources')
// The choices with their own short question must be the ones the message leaves rows out for.
if (JSON.stringify(Object.keys(T.ASK_FOR).sort()) !== JSON.stringify(Object.keys(inquiry.NOT_ASKED).sort())) fail('ASK_FOR in public/look/pages.js and NOT_ASKED in src/lib/inquiry.ts name different choices')
// A link can choose an answer, as in /start/?need=website. Other words choose nothing, and so do the offers we no longer make.
for (const w of [...Object.keys(T.NEED_WORDS), ...T.NEED.map((n) => n[0])]) if (!T.needOf(w)) fail(`/start/?need=${w} chooses nothing`)
for (const w of ['', 'ads', 'response', 'growth-audit', 'constructor', '__proto__']) if (T.needOf(w)) fail(`/start/?need=${w} should choose nothing`)

// The menu on the pages Next builds must name the same products and addresses.
const site = read('src/content/site.ts')
const menu = [...site.matchAll(/\{ name: '([^']+)', short: '([^']+)', href: '([^']+)', dot: '#(\w{6})' \}/g)].map((m) => m.slice(1))
const mine = T.PRODUCTS.map((p) => [p.name, p.short || p.name, T.ROUTES[p.id], p.glow.split(',').map((n) => (+n).toString(16).padStart(2, '0')).join('')])
if (JSON.stringify(menu) !== JSON.stringify(mine)) fail(`src/content/site.ts lists other products than public/look/products.js: ${JSON.stringify(menu)} and ${JSON.stringify(mine)}`)

// So must the services in the footer of those pages.
const offers = [...site.matchAll(/\{ need: '([^']+)', name: '([^']+)', price: '([^']+)' \}/g)].map((m) => m.slice(1))

// The shared menu is one file for all our sites, so it holds its own list. It must agree with the pages it opens.
const mm = vm.createContext({ URL, location: { href: SITE + '/' }, document: {}, HTMLElement: class {}, customElements: { define() {} } })
mm.self = mm
vm.runInContext(read('public/look/menu/mas-menu.js'), mm)
const { SERVICES: MS, PRODUCTS: MP, SITES: MF } = mm.masMenu
for (const m of MS) {
  const k = T.SERVICES.findIndex((s) => s.need === m.need)
  if (k < 0 || T.SERVICES[k].name !== m.name) fail(`the menu's ${m.name} is not a service in public/look/products.js`)
  // the figure is the same; a video plan is worded shorter in the menu
  const figure = (t) => t.match(/\$[\d,]+/)?.[0] || t
  if (figure(T.PRICES[k][0]) !== figure(m.price)) fail(`the menu says ${m.price} for ${m.name}, the site says ${T.PRICES[k][0]}`)
  if (T.needOf(m.need) !== m.need) fail(`the menu sends ${m.need} to the quote form, which doesn't know it`)
  if (!existsSync(join(ROOT, 'public/look/menu', `${m.need}.webp`))) fail(`the menu has no picture for ${m.name}`)
}
if (JSON.stringify(offers) !== JSON.stringify(T.SERVICES.map((s) => { const m = MS.find((x) => x.need === s.need); return [m?.need, m?.name, m?.price] }))) fail('src/content/site.ts lists other services or prices than the menu')
if (JSON.stringify(MP.map((p) => [p.id, p.name, p.to])) !== JSON.stringify(T.PRODUCTS.map((p) => [p.id, p.name, T.ROUTES[p.id]]))) fail('the menu lists other products than public/look/products.js')
for (const p of MP) if (p.logo) for (const d of ['', '-d']) if (!existsSync(join(ROOT, 'public/look/menu', `logo-${p.id}${d}.svg`))) fail(`the menu has no logo for ${p.name}`)
for (const s of Object.values(MF)) for (const n of s.fit) if (!MS.some((m) => m.need === n)) fail(`the menu offers ${n} on ${s.from}, which is not a service`)

// Every service must open a page that exists.
for (const v of T.SERVICES) if (!existsSync(join(OUT, v.to, 'index.html')) && !Object.values(T.ROUTES).includes(v.to)) fail(`the service ${v.name} opens ${v.to}, which is not built`)

// The font comes from our own site, because the privacy notice names every service a visit reaches.
// Next has already downloaded it for the other pages, so its rules are reused here.
function fontRules() {
  const found = []
  const walk = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = posix.join(dir, e.name)
      if (e.isDirectory()) walk(p)
      else if (e.name.endsWith('.css')) {
        const base = '/' + posix.relative(OUT, dir) + '/'
        for (const rule of readFileSync(p, 'utf8').match(/@font-face\s*\{[^}]*\}/g) || []) {
          if (/font-family:\s*["']?Archivo["']?\s*;/.test(rule) && rule.includes('url(')) {
            found.push(rule.replace(/url\(["']?([^"')]+)["']?\)/g, (_, u) => `url(${u.startsWith('/') ? u : posix.join(base, u)})`))
          }
        }
      }
    }
  }
  if (existsSync(join(OUT, '_next'))) walk(join(OUT, '_next'))
  return [...new Set(found)]
}
const fonts = fontRules()
if (!fonts.length) fail('no Archivo font rule in the Next build: the new pages would fall back to a system font')

// Company data for search engines, the same block every other page carries.
const other = join(OUT, 'company', 'index.html')
const graph = existsSync(other) ? readFileSync(other, 'utf8').match(/<script type="application\/ld\+json">[\s\S]*?<\/script>/)?.[0] || '' : ''

// The products that bring their own page. Our links then open it like any other address, instead of drawing the short one.
const hasOwn = (path) => existsSync(join(OWN, path, 'index.html'))
LIVE.own = T.PRODUCTS.filter((p) => hasOwn(T.ROUTES[p.id])).map((p) => p.id)

function ownPage(p) {
  const path = T.ROUTES[p.id], from = join(OWN, path), to = join(OUT, path), left = [], files = []
  const stop = (why) => fail(`${p.name}'s own page in own${path} ${why}`)
  const copy = (dir) => {
    mkdirSync(join(to, dir), { recursive: true })
    for (const e of readdirSync(join(from, dir), { withFileTypes: true })) {
      const f = posix.join(dir, e.name)
      if (e.name.startsWith('.') || /\.(md|py|src\.html)$/.test(e.name)) left.push(f) // notes and tools, not the page
      else if (e.isDirectory()) copy(f)
      else { copyFileSync(join(from, f), join(to, f)); files.push(f) }
    }
  }
  copy('')
  const h = readFileSync(join(from, 'index.html'), 'utf8'), tag = (re) => h.match(re)?.[0] || ''
  if (/noindex/i.test(tag(/<meta[^>]*name="robots"[^>]*>/i))) stop('still asks search engines to stay away (noindex)')
  if (/\bdraft\b/i.test(tag(/<title>[^<]*/i))) stop('still says draft in its title')
  if (!tag(/<link[^>]*rel="canonical"[^>]*>/i).includes(`"${SITE}${path}"`)) stop(`needs <link rel="canonical" href="${SITE}${path}">`)
  if (!/<a\b[^>]*href="(\/|https:\/\/mas-ai\.co\/?)"/.test(h)) stop('has no link back to the MAS-AI home page')
  // Everything it loads comes from our own site, as the privacy notice says, and is there.
  const loads = [...h.matchAll(/<(?:script|img|source|video|audio|iframe)\b[^>]*?\s(?:src|poster)="([^"]+)"/gi), ...h.matchAll(/<link\b(?=[^>]*rel="(?:stylesheet|icon|preload|apple-touch-icon|manifest)")[^>]*?\shref="([^"]+)"/gi)].map((m) => m[1])
  for (const f of files.filter((f) => f.endsWith('.css'))) for (const m of readFileSync(join(from, f), 'utf8').matchAll(/(?:url\(\s*|@import\s+)["']?([^"')\s;]+)/g)) loads.push(/^(data:|#|\/|https?:)/.test(m[1]) ? m[1] : posix.join(posix.dirname(f), m[1]))
  for (const u of loads) {
    if (/^(data:|#)/.test(u)) continue
    if (/^(https?:)?\/\//.test(u)) stop(`loads ${u} from another site`)
    const file = u.split(/[?#]/)[0]
    if (!existsSync(file.startsWith('/') ? join(OUT, file) : join(to, file))) stop(`loads ${u}, which isn't there`)
  }
  console.log(`build-look: ${path} is its own page, ${files.length} files${left.length ? `, left out: ${left.join(', ')}` : ''}`)
  return path
}

const shell = read('look/index.html')
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const need = (text, a, b) => { if (!text.includes(a)) fail(`look/index.html no longer has: ${a.slice(0, 70)}`); return text.split(a).join(b) }
const DESC = {
  home: 'MAS-AI builds websites, web apps, software and AI for companies: booking, answers from your own content, automation, security reviews and care after launch. It also makes six products of its own.',
  services: 'Websites, web apps, software, AI in your website, automation, AI on your own hardware, security reviews, videos and posts. You get the scope and the price in writing before we start.',
  about: 'Masoud Masoori, the founder of MAS-AI, plans, builds and tests every project himself. What that means for you, his path, and work you can check.',
  start: 'Tell us what you need and how to reach you. Four short steps, and we reply by email. Or book a 30-minute fit call.',
  privacy: 'What the inquiry form on mas-ai.co collects, who delivers the message to us, and how to ask MAS-AI Technologies Inc. to delete what you sent.',
}

function page(p) {
  const id = p ? p.id : 'home', path = T.ROUTES[p ? p.id : ''], title = p ? T.titleOf(p) : T.HOME_TITLE
  const desc = DESC[id] || `${p.name}. ${p.p}`
  let h = T.fix(shell)
  h = h.replace(/<style id="font">[^<]*<\/style>/, () => `<style>${fonts.join('')}</style>`)
  h = h.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`).replace(/<meta name="claude:search"[^>]*>\n?/, '')
  h = need(h, '<meta name="robots" content="noindex">', '')
  h = h.replace(/<meta name="description"[^>]*>/, [
    `<meta name="description" content="${esc(desc)}">`,
    `<link rel="canonical" href="${SITE}${path}">`,
    `<meta property="og:type" content="website"><meta property="og:site_name" content="MAS-AI Technologies"><meta property="og:locale" content="en_CA">`,
    `<meta property="og:url" content="${SITE}${path}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${SITE}/og-image.png">`,
    `<meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#141c5c">`,
    graph,
  ].join('\n'))
  h = need(h, '<span>Draft, not a public page</span>', '')
  h = h.replace(/(<(?:script|img)[^>]*\ssrc=")(?!https?:|\/)/g, '$1/look/').replace(/(<link[^>]*\shref=")(?!https?:|\/)/g, '$1/look/')
  h = need(h, '<script src="/look/menu/mas-menu.js"></script>', `<script>self.LIVE=${JSON.stringify(LIVE)}</script><script src="/look/menu/mas-menu.js"></script>`)
  h = need(h, '<nav class="plain" aria-label="Main"></nav>', `<nav class="plain" aria-label="Main">${T.plainHTML()}</nav>`)
  h = need(h, '<nav class="offers" aria-label="All our services and products"></nav>', `<nav class="offers" aria-label="All our services and products">${T.offersHTML()}</nav>`)
  const foot = h.match(/<footer[\s\S]*?<\/footer>/)[0]
  if (!p) {
    h = need(h, '<div id="lamps"></div>', `<div id="lamps">${T.lampsHTML()}</div>`)
    h = need(h, '<div id="services-part"></div>', `<div id="services-part">${T.servicesHTML()}</div>`)
    h = need(h, '<div id="products"></div>', `<div id="products">${T.sections()}</div>`)
  } else {
    h = need(h, '<div id="home">', '<div id="home" hidden>')
    h = h.replace(/<h1( data-daena-clear)>([^<]*)<\/h1>/, '<p class="h1"$1>$2</p>') // the hidden home page's heading. site.js turns it back when the visitor goes home
    h = need(h, '<div id="pp" hidden></div>', `<div id="pp" style="--c:${p.ink};--g:${p.glow}">${T.pageHTML(p, foot)}</div>`)
    h = h.replace('class="lock" slot="brand" href="#top"', 'class="lock" slot="brand" href="/"').replace('id="see" href="#services"', 'id="see" href="/#services"').replace(/<a class="skip" href="#[^"]*">[^<]*<\/a>/, '<a class="skip" href="#pp">Skip to the page</a>')
  }
  if (/href="#\//.test(h)) fail(`a draft address is left on ${path}`)
  const dir = join(OUT, path)
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'index.html'), h)
  return path
}

const made = [page(null), ...T.ALL.map((p) => (LIVE.own.includes(p.id) ? ownPage(p) : page(p)))]

// The Next sitemap lists the other pages. Add the ones written here that it doesn't have.
const map = join(OUT, 'sitemap.xml')
if (existsSync(map)) {
  const xml = readFileSync(map, 'utf8')
  const add = made.filter((p) => !xml.includes(`<loc>${SITE}${p}</loc>`)).map((p) => `<url>\n<loc>${SITE}${p}</loc>\n</url>\n`).join('')
  if (add) writeFileSync(map, xml.replace('</urlset>', `${add}</urlset>`))
}
console.log(`build-look: wrote ${made.length} pages (${made.join(' ')})`)
