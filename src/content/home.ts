/** Copy shared by the services and company pages: the capability list and the company principles. */

export type CapabilityVariant = 'ai' | 'integration' | 'software' | 'agents' | 'websites' | 'private' | 'governance' | 'ongoing'

/** Capabilities: one method, different answers. Each shows the same operation transformed. */
export const CAPABILITIES = {
  title: 'What we build depends on the gap.',
  intro: 'One method, different answers. Scroll through them to see how the same operation changes.',
  items: [
    { id: 'ai', name: 'AI implementation', line: 'A model where it earns its place: answers from your own documents, drafts a person approves, decisions with a trail.', stack: 'OpenAI, Anthropic, Gemini, Grok or open-weight models · retrieval · document extraction and OCR · evaluation', href: '/services/', linkLabel: 'All services' },
    { id: 'integration', name: 'Automation and integration', line: 'The tools you already pay for, joined through one layer, so work moves between them without anyone re-typing it.', stack: 'APIs, webhooks and MCP · CRM, ERP, accounting and document systems · queues and scheduled jobs', href: '/automation/', linkLabel: 'Automation' },
    { id: 'software', name: 'Custom software', line: 'Internal tools, portals and products for when a spreadsheet or a subscription has run out of road.', stack: 'TypeScript and Python · React, Next.js and FastAPI · sign-on, roles and audit logs', href: '/software/', linkLabel: 'Custom software' },
    { id: 'agents', name: 'AI systems, agents and knowledge', line: 'Agents that act through your tools inside approval gates, with memory and cited knowledge wired in.', stack: 'LangGraph and LangChain · tools through MCP · approvals and durable runs · RAG and GraphRAG', href: '/rag/', linkLabel: 'Knowledge systems' },
    { id: 'websites', name: 'AI websites and digital products', line: 'A website that does work: qualifies, books, answers and starts the workflow, connected to the system behind it.', stack: 'Next.js · forms, booking and answers wired to your systems · readable by search and AI engines', href: '/websites/', linkLabel: 'Websites' },
    { id: 'private', name: 'Private and enterprise AI', line: 'The same system on your devices, your servers or a private cloud, when data cannot leave your control.', stack: 'vLLM, llama.cpp or Ollama on your hardware · AWS, Azure or Google Cloud private networking · hybrid rules', href: '/private-ai/', linkLabel: 'Private AI' },
    { id: 'governance', name: 'Evaluation and governance', line: 'Tests, approval steps and audit trails around the AI you already run, so you can see what it does before it matters.', stack: 'Test sets on your cases · approval steps · audit logs · monitoring and alerts', href: '/security/', linkLabel: 'Security and evaluation' },
    { id: 'ongoing', name: 'Ongoing engineering', line: 'We stay after launch: monitoring, fixes and the next improvement, measured against how the work actually runs.', stack: 'Monitoring and fixes · model, cost and quality reviews · documentation and training', href: '/start/', linkLabel: 'Start a conversation' },
  ] as { id: CapabilityVariant; name: string; line: string; stack: string; href: string; linkLabel: string }[],
}

export const COMPANY_SECTION = {
  title: 'Founder-led from diagnosis through delivery.',
  intro:
    'The person who maps your business is the person who designs and builds the system. No handoff to a team you have not met.',
  principles: [
    { name: 'You own it', line: 'The code, the data and the accounts are yours, as set out in the contract.' },
    { name: 'Scope first', line: 'A fixed scope and price before any build starts.' },
    { name: 'People approve', line: 'We build in a stop, so a person approves the steps you name before they run.' },
    { name: 'Handover', line: 'Documentation and a walkthrough your team can run with.' },
  ],
}
