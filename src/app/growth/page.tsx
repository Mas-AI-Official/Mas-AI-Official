import { RedirectStub } from '@/components/site/RedirectStub'
import { pageMetadata } from '@/lib/seo'

// The weekly service is part of MAS-AI Studio now. The sample files in public/growth/ stay, so old links to them open.
export const metadata = pageMetadata({
  title: 'MAS-AI Studio',
  description: 'This page has moved to MAS-AI Studio.',
  path: '/products/mas-ai-studio/',
  noindex: true,
})

export default function GrowthPage() {
  return <RedirectStub to="/products/mas-ai-studio/" label="MAS-AI Studio" />
}
