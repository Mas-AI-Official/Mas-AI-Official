import AnswerLayout from '@/components/answer/AnswerLayout'
import { Section } from '@/components/answer/Section'
import Faq from '@/components/answer/Faq'
import { answerGraph, type FaqItem } from '@/lib/answer-seo'
import { pageMetadata } from '@/lib/seo'
import { DAENA } from '@/content/facts'

const path = '/ai-governance-platform/'
const title = "AI governance platform for AI agents"
const description = "An AI governance platform decides what AI agents may do before they act, and keeps a record of what they did. How Daena handles it."
const h1 = "What is an AI governance platform?"
const tldr = "An AI governance platform decides what AI agents may do before they act, and keeps a record of what they did."

export const metadata = pageMetadata({ title, description, path })

const faq: FaqItem[] = [
  {
    q: "How is governance different from observability?",
    a: "Observability tells you what an agent did afterwards. Governance decides what it may do before it acts.",
  },
  {
    q: "How does Daena check a request?",
    a: `${DAENA.checks.display} ${DAENA.screening.display}`,
  },
  {
    q: "Does every step need a person?",
    a: `No. ${DAENA.stops.display} Other steps go ahead.`,
  },
  {
    q: "Is Daena tied to one AI company?",
    a: `No. ${DAENA.models.display}`,
  },
  {
    q: "Is Daena finished?",
    a: `Not yet. She is in ${DAENA.status.display}, and a long job still needs you nearby.`,
  },
]

export default function Page() {
  return (
    <AnswerLayout
      crumbs={[
        { name: 'What is Daena', path: '/what-is-daena/' },
        { name: "AI governance platform", path },
      ]}
      h1={h1}
      tldr={tldr}
      proof={[`Status: ${DAENA.status.display}`, "Checks before a model answers", "A record of each approval"]}
      jsonLd={answerGraph(path, h1, description, faq)}
      related={[
        { href: '/products/daena/', label: "See Daena at work" },
        { href: '/use-cases/ai-agent-governance/', label: "How to govern AI agents in production" },
        { href: '/ai-control-plane-for-business/', label: "What is an AI control plane?" },
        { href: '/security/', label: "Security, evaluation and governance for your own build" },
        { href: '/ai-act-readiness/', label: "EU AI Act readiness" },
      ]}
    >
      <Section h2="Why it matters">
        <p>One chatbot rarely needs this. Agents that call tools, spend money or change records do. Someone has to be able to say who allowed an action, and show it later.</p>
      </Section>

      <Section h2="How Daena does it">
        <p>{DAENA.checks.display} {DAENA.screening.display}</p>
        <p>{DAENA.stops.display} {DAENA.approval.display}</p>
      </Section>

      <Faq items={faq} />
    </AnswerLayout>
  )
}
