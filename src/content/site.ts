/**
 * Site structure: navigation, the single contact CTA, service families and practices.
 * One label per intent across the whole site (taste 4.5): contact intent = CTA.label.
 */

/**
 * The six products, for the plain links and the footer of the pages Next builds. Their own pages, words and colours live in
 * public/look/products.js; scripts/build-look.mjs stops the build when a name or address here differs from that file.
 */
export const PRODUCTS = [
  { name: 'Daena', short: 'Daena', href: '/products/daena/', dot: '#705cff' },
  { name: 'MAS-AI Studio', short: 'Studio', href: '/products/mas-ai-studio/', dot: '#ff5428' },
  { name: 'Careerperch', short: 'Careerperch', href: '/products/careerperch/', dot: '#ffce2e' },
  { name: 'MeetingOPS', short: 'MeetingOPS', href: '/products/meetingops/', dot: '#20e8d6' },
  { name: 'Practice Platform', short: 'Practice', href: '/products/practice-platform/', dot: '#c892ff' },
  { name: 'Security testing', short: 'Security', href: '/products/security-testing/', dot: '#1cd684' },
] as const

export const CTA = {
  label: 'Get a quote',
  href: '/start/',
} as const

export const WORK_CTA = { label: 'See the work', href: '/work/' } as const

export type ServiceLink = {
  slug: string
  href: string
  name: string
  /** One line, plain business language. */
  line: string
}

/** Three families: what we build (homepage + nav). */
export const FAMILIES: ServiceLink[] = [
  {
    slug: 'automation',
    href: '/automation/',
    name: 'Automate operations',
    line: 'Workflow automation, AI agents and knowledge assistants that take repeated work off your team.',
  },
  {
    slug: 'software',
    href: '/software/',
    name: 'Build software',
    line: 'Custom web apps, internal tools, SaaS products and the APIs that connect them.',
  },
  {
    slug: 'websites',
    href: '/websites/',
    name: 'Web design',
    line: 'Websites that book, qualify, answer and connect to the rest of your business.',
  },
]

/** How we build: practices that run through every project. */
export const PRACTICES: ServiceLink[] = [
  {
    slug: 'private-ai',
    href: '/private-ai/',
    name: 'Private, local and cloud AI',
    line: 'Run AI on your devices, your servers, a private cloud or the public cloud, chosen per project.',
  },
  {
    slug: 'security',
    href: '/security/',
    name: 'Security, evaluation and governance',
    line: 'Security reviews, evaluation, audit trails and human approval where an action matters.',
  },
]

/** Depth pages that serve a specific search intent. */
export const DEPTH: ServiceLink[] = [
  {
    slug: 'rag',
    href: '/rag/',
    name: 'Knowledge systems and RAG',
    line: 'Answers grounded in your own documents, with citations and a refusal when the source is missing.',
  },
  {
    slug: 'ai-act-readiness',
    href: '/ai-act-readiness/',
    name: 'EU AI Act readiness',
    line: 'Classification, documentation, logging and human oversight for AI systems sold into the EU.',
  },
]

/** The eight services, for the footer. Names and prices follow the shared menu, and scripts/build-look.mjs checks that they do. */
export const OFFERS = [
  { need: 'website', name: 'Web design', price: '$100 a page' },
  { need: 'software', name: 'Web apps and software', price: 'From $15,000' },
  { need: 'ai-product', name: 'AI in your website', price: 'From $2,500' },
  { need: 'manual', name: 'Automation', price: 'From $2,500' },
  { need: 'private-ai', name: 'AI on your own hardware', price: 'Quoted after a plan' },
  { need: 'security', name: 'Security reviews', price: 'Quoted per job' },
  { need: 'growth-content', name: 'Videos and posts', price: 'From $750 a month' },
  { need: 'care', name: 'Care after launch', price: 'From $150 a month' },
] as const

type FooterColumn = { title: string; links: { label: string; href: string; note?: string }[] }

export const FOOTER: FooterColumn[] = [
  {
    title: 'Services',
    links: OFFERS.map((s) => ({ label: s.name, href: `/services/?s=${s.need}`, note: s.price })),
  },
  {
    title: 'Products',
    links: PRODUCTS.map((p) => ({ label: p.name, href: p.href })),
  },
  {
    title: 'More on Daena',
    links: [
      { label: 'What is Daena', href: '/what-is-daena/' },
      { label: 'AI governance platform', href: '/ai-governance-platform/' },
      { label: 'AI control plane', href: '/ai-control-plane-for-business/' },
      { label: 'Multi-agent company OS', href: '/multi-agent-ai-company-os/' },
      { label: 'Governing AI agents', href: '/use-cases/ai-agent-governance/' },
      { label: 'More than one AI model', href: '/use-cases/multi-llm-routing/' },
      { label: 'Daena vs LangChain', href: '/compare/daena-vs-langchain/' },
      { label: 'Daena vs AutoGen', href: '/compare/daena-vs-autogen/' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', href: '/about/' },
      { label: 'Our work', href: '/work/' },
      { label: 'How we deliver', href: '/how-we-deliver/' },
      { label: 'Build Blueprint', href: '/blueprint/' },
      ...DEPTH.map((s) => ({ label: s.name, href: s.href })),
      { label: CTA.label, href: CTA.href },
      { label: 'Privacy', href: '/privacy/' },
    ],
  },
]
