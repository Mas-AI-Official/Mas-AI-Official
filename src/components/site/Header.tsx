'use client'

import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import Link from './SiteLink'
import { CTA, MENU, PRODUCTS, PRODUCT_LOGOS } from '@/content/site'

const MORE = [
  { name: 'About', href: '/about/' },
]

function Mark() {
  return (
    <>
      <Image src="/look/mas-ai-logo.webp" alt="" width={41} height={48} priority />
      <span>MAS-AI</span>
    </>
  )
}

/** One word that opens the six products, each with its own logo. */
function Products({ id }: { id: string }) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const pathname = usePathname()
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return
    const away = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      box.current?.querySelector('button')?.focus()
    }
    document.addEventListener('click', away)
    document.addEventListener('keydown', key)
    return () => { document.removeEventListener('click', away); document.removeEventListener('keydown', key) }
  }, [open])
  return (
    <div ref={box} className="site-products">
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        Products
      </button>
      <ul id={id} hidden={!open}>
        {PRODUCTS.map((p) => (
          <li key={p.href}>
            <Link href={p.href}>
              {PRODUCT_LOGOS[p.href] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`/look/a/${PRODUCT_LOGOS[p.href]}.svg`} alt="" width={44} height={44} />
              ) : (
                <i style={{ background: p.dot }} />
              )}
              {p.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** The same menu as the product pages: the gold M, services first, the six products behind one word, one button. Phones get a full-screen list. */
export function Header() {
  const pathname = usePathname()
  const menu = useRef<HTMLDialogElement>(null)
  const close = () => menu.current?.close()
  useEffect(close, [pathname])

  return (
    <>
      <header className="site-header">
        <div className="wrap site-header__row">
          <Link href="/" className="wordmark" aria-label="MAS-AI, home">
            <Mark />
          </Link>
          <nav aria-label="Main" className="site-nav">
            {MENU.map((m) => (m.href ? <Link key={m.name} href={m.href}>{m.name}</Link> : <Products key={m.name} id="products-bar" />))}
          </nav>
          <Link href={CTA.href} className="btn btn-primary site-header__cta">
            {CTA.label}
          </Link>
          <button type="button" className="site-header__toggle" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>
            Menu
          </button>
        </div>
      </header>

      <dialog ref={menu} className="site-sheet" aria-label="Menu">
        <div className="wrap site-header__row">
          <span className="wordmark">
            <Mark />
          </span>
          <button type="button" className="site-header__toggle" onClick={close}>
            Close
          </button>
        </div>
        <ul className="wrap">
          {MENU.map((m) => (
            <li key={m.name}>{m.href ? <Link href={m.href} onClick={close}>{m.name}</Link> : <Products id="products-sheet" />}</li>
          ))}
          {MORE.map((m) => (
            <li key={m.href} className="site-sheet__more">
              <Link href={m.href}>{m.name}</Link>
            </li>
          ))}
        </ul>
        <div className="wrap site-sheet__foot">
          <Link href={CTA.href} className="btn btn-primary">
            {CTA.label}
          </Link>
        </div>
      </dialog>
    </>
  )
}
