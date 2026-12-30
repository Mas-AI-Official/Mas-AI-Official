import AnswerLayout from '@/components/answer/AnswerLayout'
import { Section } from '@/components/answer/Section'
import Faq from '@/components/answer/Faq'
import { answerGraph, type FaqItem } from '@/lib/answer-seo'
import { pageMetadata } from '@/lib/seo'
import { DAENA } from '@/content/facts'

const path = '/use-cases/ai-agent-governance/'
const title = "How to govern AI agents in production"
const description = "Check an action before it runs, send the ones that can't be undone to a person, and keep a record. How Daena does each part."
const h1 = "How do you govern AI agents in production?"
const tldr = "Check an action before it runs. Send the ones that can't be undone to a person. Write down who answered, and when."

export const metadata = pageMetadata({ title, description, path })

const faq: FaqItem[] = [
  {
    q: "When should a person approve?",
    a: "When a step is hard to undo, spends money or touches live data. Asking about every step teaches people to click yes.",
  },
  {
    q: "What should the record hold?",
    a: "What was asked, who answered and when, and what happened next.",
  },
  {
    q: "How does Daena handle approval?",
    a: `${DAENA.stops.display} ${DAENA.approval.display}`,
  },
  {
    q: "Which businesses need this most?",
    a: "Any business that has to show who authorized an action, such as in finance, healthcare, legal and security work. If you sell into the EU, see our EU AI Act page.",
  },
]

export default function Page() {
  return (
    <AnswerLayout
      crumbs={[
        { name: 'What is Daena', path: '/what-is-daena/' },
        { name: "Governing AI agents", path },
      ]}
      h1={h1}
      tldr={tldr}
      proof={[`Status: ${DAENA.status.display}`, "A person decides the risky steps"]}
      jsonLd={answerGraph(path, h1, description, faq)}
      related={[
        { href: '/ai-governance-platform/', label: "What is an AI governance platform?" },
        { href: '/products/daena/', label: "See Daena at work" },
        { href: '/use-cases/multi-llm-routing/', label: "How to use more than one AI model" },
        { href: '/security/', label: "Security, evaluation and governance for your own build" },
        { href: '/ai-act-readiness/', label: "EU AI Act readiness" },
      ]}
    >
      <Section h2="Three questions to answer first">
        <p>Who may allow this action? What was the agent allowed to do? Can you rebuild the decision a month later?</p>
      </Section>

      <Section h2="How Daena does it">
        <p>{DAENA.checks.display} {DAENA.screening.display}</p>
        <p>{DAENA.stops.display} {DAENA.approval.display}</p>
      </Section>

      <Section h2="What comes next">
        <p>KYA Mission Control is our research into proving which agent acted, and on whose authority. It is an early experiment. Read more on <a href="/work/kya-mission-control/">its page</a>.</p>
      </Section>

      <Faq items={faq} />
    </AnswerLayout>
  )
}
