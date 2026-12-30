import { RedirectStub } from '@/components/site/RedirectStub'
import { pageMetadata } from '@/lib/seo'

// One page about the company and its founder: /about/. It is written by scripts/build-look.mjs.
export const metadata = pageMetadata({
  title: 'About MAS-AI',
  description: 'This page has moved to About.',
  path: '/about/',
  noindex: true,
})

export default function CompanyPage() {
  return <RedirectStub to="/about/" label="About MAS-AI" />
}
