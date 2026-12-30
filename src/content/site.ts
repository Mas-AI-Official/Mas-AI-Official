/**
 * Site structure: navigation, the single contact CTA, service families and practices.
 * One label per intent across the whole site (taste 4.5): contact intent = CTA.label.
 */

/**
 * The six products, for the menu and the footer of the pages Next builds. Their own pages, words and colours live in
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

/** Each product's own logo, by page address: the start of the file name in public/look/a/. A product without one shows its coloured dot. */
export const PRODUCT_LOGOS: Record<string, string> = {
  '/products/daena/': 'logo-daena',
  '/products/mas-ai-studio/': 'logo-studio',
  '/products/careerperch/': 'logo-career',
  '/products/meetingops/': 'logo-meeting',
  '/products/practice-platform/': 'logo-practice',
}

/** The menu, services first. The six products sit behind one word. `products` marks their place. */
export const MENU = [
  { name: 'Services', href: '/services/' },
  { name: 'Web design', href: '/#websites' },
  { name: 'Our work', href: '/#built' },
  { name: 'Products', href: null },
  { name: 'Prices', href: '/#prices' },
] as const

export const CTA = {
  label: 'Start a project',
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

export const FOOTER = [
  {
    title: 'Services',
    links: [
      { label: 'All services', href: '/services/' },
      { label: 'How we deliver', href: '/how-we-deliver/' },
      ...[...FAMILIES, ...PRACTICES, ...DEPTH].map((s) => ({ label: s.name, href: s.href })),
    ],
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
      { label: 'Company details', href: '/company/' },
      { label: 'Our work', href: '/work/' },
      { label: 'Build Blueprint', href: '/blueprint/' },
      { label: CTA.label, href: CTA.href },
      { label: 'Privacy', href: '/privacy/' },
    ],
  },
]
