import AnswerLayout from '@/components/answer/AnswerLayout'
import { Section } from '@/components/answer/Section'
import Faq from '@/components/answer/Faq'
import { answerGraph, type FaqItem } from '@/lib/answer-seo'
import { pageMetadata } from '@/lib/seo'
import { DAENA } from '@/content/facts'

const path = '/ai-control-plane-for-business/'
const title = "AI control plane for business"
const description = "An AI control plane is one place that decides which model runs a task and which actions need a person. What it is, and where Daena fits."
const h1 = "What is an AI control plane for business?"
const tldr = "It is one place that decides which model runs a task, which actions need a person, and what goes on the record."

export const metadata = pageMetadata({ title, description, path })

const faq: FaqItem[] = [
  {
    q: "Where does the term come from?",
    a: "From networking. There the control plane decides the rules, and the rest of the network moves the traffic.",
  },
  {
    q: "Why would a business need one?",
    a: "Once several teams use AI agents, each team makes its own rules and keeps its own logs. One place for both is easier to check.",
  },
  {
    q: "Does Daena lock me into one model?",
    a: `No. ${DAENA.models.display}`,
  },
  {
    q: "Is Daena ready for production?",
    a: `Treat her as an early version. She is in ${DAENA.status.display}, and a long job still needs you nearby.`,
  },
]

export default function Page() {
  return (
    <AnswerLayout
      crumbs={[
        { name: 'What is Daena', path: '/what-is-daena/' },
        { name: "AI control plane for business", path },
      ]}
      h1={h1}
      tldr={tldr}
      proof={[`Status: ${DAENA.status.display}`, "Your keys, or your own computer"]}
      jsonLd={answerGraph(path, h1, description, faq)}
      related={[
        { href: '/products/daena/', label: "See Daena at work" },
        { href: '/ai-governance-platform/', label: "What is an AI governance platform?" },
        { href: '/use-cases/multi-llm-routing/', label: "How to use more than one AI model" },
        { href: '/use-cases/ai-agent-governance/', label: "How to govern AI agents in production" },
        { href: '/private-ai/', label: "Private, local and cloud AI for your business" },
      ]}
    >
      <Section h2="What it covers">
        <p>Which model does the work. Which actions wait for a person. What the agent may read. What is written down afterwards.</p>
      </Section>

      <Section h2="Where Daena fits">
        <p>{DAENA.checks.display} {DAENA.models.display}</p>
        <p>{DAENA.connections.display} {DAENA.stops.display}</p>
      </Section>

      <Faq items={faq} />
    </AnswerLayout>
  )
}
