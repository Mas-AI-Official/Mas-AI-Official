import AnswerLayout from '@/components/answer/AnswerLayout'
import { Section } from '@/components/answer/Section'
import Faq from '@/components/answer/Faq'
import { COMPANY } from '@/content/facts'
import { answerGraph, type FaqItem } from '@/lib/answer-seo'
import { pageMetadata } from '@/lib/seo'
import { DAENA } from '@/content/facts'

const path = '/what-is-daena/'
const title = "What is Daena?"
const description = "Daena is a set of AI agents from MAS-AI that get office work done and ask before a step that can't be undone. In private preview."
const h1 = "What is Daena by MAS-AI?"
const tldr = "You give Daena a job and her agents work on it. She stops and asks before a step that can't be undone."

export const metadata = pageMetadata({ title, description, path })

const faq: FaqItem[] = [
  {
    q: "What can Daena connect to?",
    a: DAENA.connections.display,
  },
  {
    q: "Which AI models does she use?",
    a: DAENA.models.display,
  },
  {
    q: "Does she act without asking?",
    a: `${DAENA.stops.display} ${DAENA.approval.display}`,
  },
  {
    q: "Who builds Daena?",
    a: `MAS-AI Technologies Inc., a founder-led company in the ${COMPANY.area}, ${COMPANY.countryName}, founded by Masoud Masoori.`,
  },
  {
    q: "How do I try her?",
    a: "She is in private preview. Send us a short note through the start page and say what you want Daena to do.",
  },
]

export default function Page() {
  return (
    <AnswerLayout
      crumbs={[
        { name: "What is Daena", path },
      ]}
      h1={h1}
      tldr={tldr}
      proof={[`Status: ${DAENA.status.display}`, "Asks before it can't be undone", "Your keys, or your own computer"]}
      jsonLd={answerGraph(path, h1, description, faq)}
      related={[
        { href: '/products/daena/', label: "See Daena at work" },
        { href: '/ai-governance-platform/', label: "What is an AI governance platform?" },
        { href: '/use-cases/ai-agent-governance/', label: "How to govern AI agents in production" },
        { href: '/use-cases/multi-llm-routing/', label: "How to use more than one AI model" },
        { href: '/compare/daena-vs-langchain/', label: "How is Daena different from LangChain?" },
      ]}
    >
      <Section h2="What she does">
        <p>Say what you need. For an email, she writes the reply for you to read. {DAENA.departments.display} {DAENA.memory.display}</p>
      </Section>

      <Section h2="What keeps you in charge">
        <p>{DAENA.stops.display} {DAENA.approval.display}</p>
        <p>{DAENA.checks.display} {DAENA.screening.display}</p>
      </Section>

      <Section h2="Where she stands today">
        <p>Daena is in {DAENA.status.display}. A long job still needs you nearby. Her own site is{' '}<a href={DAENA.url} rel="noopener">daena.mas-ai.co</a>.</p>
      </Section>

      <Faq items={faq} />
    </AnswerLayout>
  )
}
