import AnswerLayout from '@/components/answer/AnswerLayout'
import { Section, Sources } from '@/components/answer/Section'
import Faq from '@/components/answer/Faq'
import CompareTable from '@/components/answer/CompareTable'
import { answerGraph, type FaqItem } from '@/lib/answer-seo'
import { pageMetadata } from '@/lib/seo'
import { DAENA } from '@/content/facts'

const path = '/compare/daena-vs-langchain/'
const title = "Daena vs LangChain: agents to use or a framework"
const description = "LangChain is a framework for building agents. Daena is a set of agents you give work to. A short comparison, with a dated source for each LangChain claim."
const h1 = "How is Daena different from LangChain?"
const tldr = "LangChain is a framework developers use to build agents. Daena is a set of agents you give work to, and she asks before a step that can't be undone."

export const metadata = pageMetadata({ title, description, path })

const faq: FaqItem[] = [
  {
    q: "Is Daena a LangChain alternative?",
    a: "Not really. Developers build with LangChain. You use Daena as she is.",
  },
  {
    q: "What does LangChain offer?",
    a: "Its README, as of November 16, 2026, calls it a framework for building agents and LLM-powered applications. It points to LangGraph for agent workflows and to LangSmith for evals and observability.",
  },
  {
    q: "How does each one ask a person?",
    a: `${DAENA.stops.display} With LangGraph, a developer adds an interrupt, which pauses the run until someone answers.`,
  },
  {
    q: "Can I use both?",
    a: "We have no ready-made connection between them.",
  },
]

export default function Page() {
  return (
    <AnswerLayout
      crumbs={[
        { name: 'What is Daena', path: '/what-is-daena/' },
        { name: "Daena vs LangChain", path },
      ]}
      h1={h1}
      tldr={tldr}
      proof={[`Status: ${DAENA.status.display}`, "LangChain: MIT license"]}
      jsonLd={answerGraph(path, h1, description, faq)}
      related={[
        { href: '/products/daena/', label: "See Daena at work" },
        { href: '/compare/daena-vs-autogen/', label: "How is Daena different from AutoGen?" },
        { href: '/ai-governance-platform/', label: "What is an AI governance platform?" },
        { href: '/what-is-daena/', label: "What is Daena?" },
      ]}
    >
      <Section h2="Side by side">
        <CompareTable
          caption="Daena compared with LangChain"
          head={['Question', 'Daena', 'LangChain']}
          rows={[
            ["What is it?", "Agents you give work to", "A framework for building agents"],
            ["Who is it for?", "Founders and small teams", "Developers"],
            ["When does a person step in?", DAENA.stops.display, "Where the developer puts a LangGraph interrupt"],
            ["Which models?", DAENA.models.display, "Integrations for chat and embedding models"],
            ["How ready is it?", `In ${DAENA.status.display}`, "Released, under the MIT license"],
          ]}
        />
      </Section>

      <Section h2="Which one fits">
        <p>Choose LangChain if you have developers and want to build your own agents. Ask about Daena if you want agents that already do office work, and you accept an early version.</p>
      </Section>

      <Sources
        items={[
          { label: "LangChain README on GitHub, as of November 16, 2026", href: 'https://github.com/langchain-ai/langchain' },
          { label: "LangGraph documentation on interrupts, read December 29, 2026", href: 'https://docs.langchain.com/oss/python/langgraph/interrupts' },
        ]}
      />

      <Faq items={faq} />
    </AnswerLayout>
  )
}
