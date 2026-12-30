import AnswerLayout from '@/components/answer/AnswerLayout'
import { Section } from '@/components/answer/Section'
import Faq from '@/components/answer/Faq'
import { answerGraph, type FaqItem } from '@/lib/answer-seo'
import { pageMetadata } from '@/lib/seo'
import { DAENA } from '@/content/facts'

const path = '/use-cases/multi-llm-routing/'
const title = "Using more than one AI model"
const description = "Keep the choice of AI model out of your agents, so you can change it later. How Daena uses cloud models, local models and a council."
const h1 = "How do you use more than one AI model without getting locked in?"
const tldr = "Keep the choice of model in one place, outside your agents. Then you can change it when prices or needs change."

export const metadata = pageMetadata({ title, description, path })

const faq: FaqItem[] = [
  {
    q: "Which models can Daena use?",
    a: DAENA.models.display,
  },
  {
    q: "Can several models work on one question?",
    a: DAENA.council.display,
  },
  {
    q: "Does changing the model skip the safety checks?",
    a: `No. ${DAENA.checks.display}`,
  },
  {
    q: "Does a local model keep everything private?",
    a: "The model part, yes. Connected apps, logs and backups can still send data out, so check those too.",
  },
]

export default function Page() {
  return (
    <AnswerLayout
      crumbs={[
        { name: 'What is Daena', path: '/what-is-daena/' },
        { name: "More than one AI model", path },
      ]}
      h1={h1}
      tldr={tldr}
      proof={[`Status: ${DAENA.status.display}`, "Cloud or your own computer"]}
      jsonLd={answerGraph(path, h1, description, faq)}
      related={[
        { href: '/products/daena/', label: "See Daena at work" },
        { href: '/ai-control-plane-for-business/', label: "What is an AI control plane?" },
        { href: '/ai-governance-platform/', label: "What is an AI governance platform?" },
        { href: '/private-ai/', label: "Private, local and cloud AI for your business" },
      ]}
    >
      <Section h2="Why use more than one">
        <p>Prices, limits and quality change. A business that can move a task to another model has a choice when that happens.</p>
      </Section>

      <Section h2="How Daena does it">
        <p>{DAENA.models.display}</p>
        <p>{DAENA.council.display}</p>
      </Section>

      <Faq items={faq} />
    </AnswerLayout>
  )
}
