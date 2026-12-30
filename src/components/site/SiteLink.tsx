import NextLink from 'next/link'
import type { AnchorHTMLAttributes } from 'react'

/** The pages scripts/build-look.mjs writes. They are not Next routes, so a link to one is an ordinary page load. */
const PLAIN = /^\/(?:(?:products\/[\w-]+|services|about|start|privacy)\/)?(?:[?#]|$)/

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & { href: string }

export default function SiteLink({ href, ...rest }: Props) {
  return PLAIN.test(href) ? <a href={href} {...rest} /> : <NextLink href={href} {...rest} />
}
