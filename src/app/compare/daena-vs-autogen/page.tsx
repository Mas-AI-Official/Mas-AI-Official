import AnswerLayout from '@/components/answer/AnswerLayout'
import { Section, Sources } from '@/components/answer/Section'
import Faq from '@/components/answer/Faq'
import CompareTable from '@/components/answer/CompareTable'
import { answerGraph, type FaqItem } from '@/lib/answer-seo'
import { pageMetadata } from '@/lib/seo'
import { DAENA } from '@/content/facts'

const path = '/compare/daena-vs-autogen/'
const title = "Daena vs AutoGen: agents to use or a framework"
const description = "AutoGen is a Microsoft framework for multi-agent apps, now in maintenance mode. Daena is a set of agents you give work to. With dated sources."
const h1 = "How is Daena different from AutoGen?"
const tldr = "AutoGen is a framework for building multi-agent applications, and its README says it is in maintenance mode. Daena is a set of agents you give work to."

export const metadata = pageMetadata({ title, description, path })

const faq: FaqItem[] = [
  {
    q: "Is Daena an AutoGen alternative?",
    a: "Not really. Developers build with AutoGen. You use Daena as she is.",
  },
  {
    q: "What is the status of AutoGen?",
    a: "Its README, as of November 10, 2026, says it is in maintenance mode and community-managed. It tells new users to start with Microsoft Agent Framework. Check the README before you decide.",
  },
  {
    q: "Does Daena lock me into one model?",
    a: `No. ${DAENA.models.display}`,
  },
  {
    q: "Is Daena finished?",
    a: `No. She is in ${DAENA.status.display}.`,
  },
]

export default function Page() {
  return (
    <AnswerLayout
      crumbs={[
        { name: 'What is Daena', path: '/what-is-daena/' },
        { name: "Daena vs AutoGen", path },
      ]}
      h1={h1}
      tldr={tldr}
      proof={[`Status: ${DAENA.status.display}`, "AutoGen: maintenance mode"]}
      jsonLd={answerGraph(path, h1, description, faq)}
      related={[
        { href: '/products/daena/', label: "See Daena at work" },
        { href: '/compare/daena-vs-langchain/', label: "How is Daena different from LangChain?" },
        { href: '/ai-governance-platform/', label: "What is an AI governance platform?" },
        { href: '/use-cases/ai-agent-governance/', label: "How to govern AI agents in production" },
      ]}
    >
      <Section h2="Side by side">
        <CompareTable
          caption="Daena compared with AutoGen"
          head={['Question', 'Daena', 'AutoGen']}
          rows={[
            ["What is it?", "Agents you give work to", "A framework for creating multi-agent AI applications"],
            ["Who is it for?", "Founders and small teams", "Developers"],
            ["How ready is it?", `In ${DAENA.status.display}`, "In maintenance mode and community-managed"],
          ]}
        />
      </Section>

      <Section h2="If you use AutoGen today">
        <p>Its README points existing users to a guide for moving to Microsoft Agent Framework. Whichever framework you choose, decide where your agents run and who approves their actions. A Build Blueprint can help you plan that.</p>
      </Section>

      <Sources
        items={[
          { label: "AutoGen README on GitHub, as of November 10, 2026", href: 'https://github.com/microsoft/autogen' },
        ]}
      />

      <Faq items={faq} />
    </AnswerLayout>
  )
}
