import { CTA, PRODUCTS } from '@/content/site'

/**
 * The menu of every page is one shared file, public/look/menu/mas-menu.js, on our product sites too. It draws itself
 * where <mas-menu> stands. The plain links inside are what a visitor without scripts, or a search engine, gets.
 */
const LINKS = [{ name: 'Services', href: '/services/' }, ...PRODUCTS, { name: 'About', href: '/about/' }, { name: CTA.label, href: CTA.href }]

const HTML = `<mas-menu id="bar" class="sc" site="mas-ai"><a class="wordmark" slot="brand" href="/" aria-label="MAS-AI, home"><img src="/look/mas-ai-logo.webp" alt="" width="41" height="48"><span>MAS-AI</span></a><nav class="plain" aria-label="Main">${LINKS.map((l) => `<a href="${l.href}">${l.name}</a>`).join('')}</nav></mas-menu><script src="/look/menu/mas-menu.js" defer></script>`

export function Header() {
  return <header className="site-header" dangerouslySetInnerHTML={{ __html: HTML }} />
}
