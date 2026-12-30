import AnswerLayout from '@/components/answer/AnswerLayout'
import { Section } from '@/components/answer/Section'
import Faq from '@/components/answer/Faq'
import { answerGraph, type FaqItem } from '@/lib/answer-seo'
import { pageMetadata } from '@/lib/seo'
import { DAENA } from '@/content/facts'

const path = '/multi-agent-ai-company-os/'
const title = "Multi-agent AI company OS"
const description = "A multi-agent AI company OS organizes AI agents the way a company organizes departments. What that means, and how Daena does it."
const h1 = "What is a multi-agent AI company OS?"
const tldr = "It organizes AI agents the way a company organizes departments: each has its own area of work, and the risky steps go to a person."

export const metadata = pageMetadata({ title, description, path })

const faq: FaqItem[] = [
  {
    q: "How is Daena organized?",
    a: DAENA.departments.display,
  },
  {
    q: "Does she always use one model?",
    a: DAENA.council.display,
  },
  {
    q: "What does she remember?",
    a: DAENA.memory.display,
  },
  {
    q: "Does it replace an agent framework?",
    a: "No. A framework helps developers build an agent. Something still has to run the agents and decide who approves what.",
  },
]

export default function Page() {
  return (
    <AnswerLayout
      crumbs={[
        { name: 'What is Daena', path: '/what-is-daena/' },
        { name: "Multi-agent AI company OS", path },
      ]}
      h1={h1}
      tldr={tldr}
      proof={[`Status: ${DAENA.status.display}`, "Ten departments"]}
      jsonLd={answerGraph(path, h1, description, faq)}
      related={[
        { href: '/products/daena/', label: "See Daena at work" },
        { href: '/what-is-daena/', label: "What is Daena?" },
        { href: '/ai-governance-platform/', label: "What is an AI governance platform?" },
        { href: '/compare/daena-vs-autogen/', label: "How is Daena different from AutoGen?" },
        { href: '/automation/', label: "Automate operations in your own business" },
      ]}
    >
      <Section h2="What the term means">
        <p>A company runs on departments, shared knowledge and approvals. A company OS for AI copies that. Work goes to the right department, and a person signs off where it counts.</p>
      </Section>

      <Section h2="How Daena does it">
        <p>{DAENA.departments.display} {DAENA.council.display}</p>
        <p>{DAENA.stops.display}</p>
      </Section>

      <Section h2="What we use ourselves">
        <p>We use Daena on our own work. For writing code we also built an internal system: several AI coding agents that share one memory, with fixed checks that decide when work is done.</p>
      </Section>

      <Faq items={faq} />
    </AnswerLayout>
  )
}
