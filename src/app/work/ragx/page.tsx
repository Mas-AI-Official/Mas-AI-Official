import { RedirectStub } from '@/components/site/RedirectStub'
import { pageMetadata } from '@/lib/seo'

// ragX is retired (owner). The page it had now points at the service that covers the same need.
export const metadata = pageMetadata({
  title: 'Knowledge systems and RAG',
  description: 'This page has moved to the knowledge systems page.',
  path: '/rag/',
  noindex: true,
})

export default function Page() {
  return <RedirectStub to="/rag/" label="Knowledge systems and RAG" />
}
