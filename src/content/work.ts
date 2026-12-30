/**
 * Proof. Every statement traces to the 2026-09-30 audit dossiers
 * (D:/agents/AI_COMPANY_OS/state/checkpoints/mas-ai-site-rebuild/audit/04, 05, 06).
 * Rules (PLAN-v1): no client work without written consent, no test or adoption numbers,
 * no numbers outside src/content/facts.ts, honest current state on every entry.
 */
import { DAENA, REPOS } from './facts'

export type WorkLabel = 'Our product' | 'System we operate' | 'Open source' | 'R&D' | 'Website we shipped' | 'Client website'

/**
 * A = featured systems (full case study, problem first), B = index of what MAS-AI built, C = lab (experiments).
 * Tier is a presentation decision, not a quality score. Justifications: audit 04 (case-study score, status,
 * adoption evidence) and the label. The WORK array is ordered by tier, then by the order shown on the page.
 */
export type WorkTier = 'A' | 'B' | 'C'

export type WorkItem = {
  slug: string
  name: string
  label: WorkLabel
  tier: WorkTier
  /** One line: what it is, in plain language. */
  line: string
  /** Families and practices this proves (service slugs). */
  proves: string[]
  /**
   * Case pages render five sections in this order:
   * problem -> "The problem"; insight + built (+ image) -> "What we engineered"; connected -> "How it connected";
   * engineering -> "What technology was appropriate"; state -> "Where it stands" (current state, stated as it is; not an outcome claim).
   * A section with no supported content is omitted, never invented.
   */
  caseStudy?: {
    problem: string
    insight: string
    built: string[]
    /** How it joins other systems, tools and people. Optional. */
    connected?: string[]
    /** The technology that fit the problem. Never a headline. Optional. */
    engineering?: string[]
    state: string
  }
  links?: { label: string; href: string }[]
  image?: { src: string; srcSmall?: string; width: number; height: number; alt: string }
}

export const WORK: WorkItem[] = [
  /* ---------- Tier A: featured systems ---------- */
  {
    slug: 'daena',
    name: 'Daena',
    label: 'Our product',
    tier: 'A',
    line: "AI agents that get office work done and ask before a step that can't be undone.",
    proves: ['automation', 'software', 'security', 'private-ai'],
    caseStudy: {
      problem: 'It is easy to let an AI agent act. It is harder to know what it did, who allowed it, and how to stop it in time.',
      insight: "The stop has to be part of the work itself. A step that can't be undone waits for a person.",
      built: [DAENA.stops.display, DAENA.approval.display, DAENA.checks.display, DAENA.screening.display, DAENA.departments.display],
      connected: [DAENA.connections.display, DAENA.models.display],
      state: 'Private preview, with access on request. A long job still needs you nearby.',
    },
    links: [
      { label: 'See Daena at work', href: '/products/daena/' },
      { label: 'daena.mas-ai.co', href: DAENA.url },
    ],
  },
  {
    slug: 'mcp-switchboard',
    name: 'MCP Switchboard',
    label: 'Open source',
    tier: 'A',
    line: 'One governed endpoint that brings many MCP tool servers to Claude and ChatGPT, with an encrypted vault, per-tool policy, approvals and an audit log.',
    proves: ['automation', 'security', 'software'],
    caseStudy: {
      problem:
        'Connecting AI assistants to business tools means one configuration per tool per assistant, secrets scattered in config files, and no record of what the assistant did.',
      insight:
        'Put one switchboard in the middle: every tool behind one local endpoint, with its own permissions, and every call written down.',
      built: [
        'A local aggregator that re-exposes many MCP servers through one endpoint.',
        'An AES-256-GCM vault, per-tool on or off and read, write or full policies, an approval gate and an audit log.',
        'Local OAuth for common providers and a generator that turns an OpenAPI spec into an MCP server.',
      ],
      connected: ['A dashboard, a command line and one-command install into several AI clients.'],
      engineering: ['TypeScript on Node.', 'Checked by a suite of verification scripts rather than screenshots.'],
      state: 'Working alpha, released as v0.1.0 under Apache-2.0.',
    },
    links: [{ label: 'Source on GitHub', href: REPOS.switchboard }],
  },

  {
    slug: 'product-sites',
    name: 'Our product websites',
    label: 'Website we shipped',
    tier: 'A',
    line: 'mas-ai.co and daena.mas-ai.co: designed, written, built and deployed in-house.',
    proves: ['websites', 'software'],
    caseStudy: {
      problem:
        'A technical offer is hard to judge from a page of claims. A buyer who is not an engineer needs to see the work happen, and a site that only describes it leaves the first step to email.',
      insight: 'Treat the website as part of the system: explain by showing the job being done, and let the visitor start the work on the page.',
      built: [
        'mas-ai.co: every product on the first screen, a scene for each one that plays as you scroll, a guided intake at /start/ and an on-site guide.',
        'daena.mas-ai.co: the product site for Daena.',
      ],
      connected: ['The intake sends an inquiry to the team, and falls back to a prepared email when sending fails.'],
      engineering: [
        'Static pages on GitHub Pages: nothing to run or patch on a server.',
        'Every page is written out in full, so it reads with scripts switched off.',
      ],
      state: 'Both sites are live.',
    },
    links: [
      { label: 'daena.mas-ai.co', href: DAENA.url },
    ],
  },

  /* ---------- Tier B: built by MAS-AI, index ---------- */
  // We name a client here only once we hold their written permission. Until then: no name, no link, no picture.
  {
    slug: 'clinic-website',
    name: 'A clinic\'s website',
    label: 'Client website',
    tier: 'B',
    line: 'A medical clinic\'s website: static pages with no patient forms and no tracking, live on the clinic\'s own domain and hosting.',
    proves: ['websites'],
  },
  {
    slug: 'launch-website',
    name: 'A launch website',
    label: 'Client website',
    tier: 'B',
    line: 'A scroll-driven launch website for a health company, kept as a private preview until the client approves it for launch.',
    proves: ['websites'],
  },
  {
    slug: 'booking-platform',
    name: 'A booking and scheduling platform',
    label: 'Client website',
    tier: 'B',
    line: 'A website and booking platform for a wellness teacher, that suggests session times by how well they fit the day and how much driving they add.',
    proves: ['websites', 'software'],
    caseStudy: {
      problem:
        'The teacher runs classes and private sessions, online and in clients\' homes. A private session only works if it fits around the classes already on the calendar and the drive between them.',
      insight:
        'Rank the times instead of listing them: a time that fits comes first, then the one with the least driving, then the one that leaves spare time, so a slot next to a session nearby wins.',
      built: [
        'A website with a class schedule, bookings and private session requests, and a private area where the teacher sets the service area, prices and wording.',
        'Suggested times for flexible requests, ranked by fit and driving, each offered with one button; the client confirms by link.',
        'A reminder email the day before a session, and an alert to the teacher if the calendar connection drops.',
      ],
      connected: [
        'Google Calendar, so bookings and the teacher\'s own calendar stay in step: built and tested, waiting for the account to be connected.',
        'Driving times from Google Routes once its key is set; until then the site shows estimates and labels them as estimates.',
        'Payments through Stripe Checkout and email through Resend: built, and switched off until the accounts exist.',
      ],
      engineering: [
        'Astro on Cloudflare Workers with a D1 (SQLite) database: static pages first, server code only where booking needs it.',
        'No animation JavaScript: motion is native CSS with fallbacks, and accessibility is checked by automated tests.',
      ],
      state:
        'In preview with the teacher: draft words, a sample schedule and a provisional brand. It takes no real bookings or payments yet, and the scheduling features are in review before they reach the preview.',
    },
  },
  {
    slug: 'ai-company-os',
    name: 'AI Company OS',
    label: 'System we operate',
    tier: 'B',
    line: 'An internal system for our own coding work: several AI coding agents sharing one memory, computed routing and deterministic checks.',
    proves: ['automation', 'security'],
    caseStudy: {
      problem:
        'Using several AI assistants at once creates the same problems as a team with no shared notes: duplicated work, lost decisions and nobody checking the result.',
      insight:
        'Treat agents like colleagues. Give them one append-only record of decisions, route each task by measured availability instead of memory, and let deterministic checks, not the model, decide when work is done.',
      built: [
        'A router that probes each model lane for real and sends work to the cheapest lane that can do it well.',
        'Verifiers that return held, breached or inconclusive, so a task is done when a check says so.',
      ],
      connected: [
        'An append-only shared memory log that every agent reads at the start of a session and writes at the end.',
        'Handoff packets that carry the problem, evidence and proposal between agents, never raw transcripts.',
      ],
      engineering: ['Python tooling, hooks into each assistant, scheduled jobs and ledgers for every verdict.'],
      state: 'Internal, used every day. This website was planned through it: two independent AI reviewers critiqued the plan before any code was written.',
    },
  },
  {
    slug: 'mergeloop',
    name: 'MergeLoop',
    label: 'Open source',
    tier: 'B',
    line: 'A model council: one task sent to several AI workers, one synthesized answer back.',
    proves: ['automation'],
    links: [{ label: 'Source on GitHub', href: REPOS.mergeloop }],
  },

  /* ---------- Tier C: lab, experiments ---------- */
  {
    slug: 'kya-mission-control',
    name: 'KYA Mission Control',
    label: 'R&D',
    tier: 'C',
    line: 'A trust layer for AI agents on missions: passports, bounded authority, budget stops and signed receipts anyone can verify offline.',
    proves: ['security', 'software'],
    caseStudy: {
      problem:
        'When an AI agent acts on the web or spends money, the other side has no way to know who sent it, what it may do, or to prove afterwards what happened.',
      insight: 'Borrow from border control: identity documents, scoped permissions and a receipt for every crossing.',
      built: [
        'A mission state machine with agent passports and child agents that inherit bounded authority.',
        'Budget hard stops and signed receipts with an offline verifier.',
        'An interactive Mission Lab that walks through admission, blocking and escalation scenarios.',
      ],
      connected: ['Standard HTTP message signatures (RFC 9421) in Python and TypeScript.'],
      engineering: ['Python and TypeScript monorepo.'],
      state: 'Pre-alpha research. The demo is offline for now, and the code is not yet released.',
    },
    links: [],
    image: {
      src: '/work/kya-mission-lab-1600.webp',
      srcSmall: '/work/kya-mission-lab-960.webp',
      width: 1600,
      height: 1000,
      alt: 'KYA Mission Lab: a list of agent scenarios such as a verified agent admitted, an agent with no passport blocked, and a budget overrun sent to a human checkpoint.',
    },
  },
]

export const CASE_STUDIES = WORK.filter((w) => w.caseStudy)

export function workFor(serviceSlug: string): WorkItem[] {
  return WORK.filter((w) => w.proves.includes(serviceSlug))
}

export function workByTier(tier: WorkTier): WorkItem[] {
  return WORK.filter((w) => w.tier === tier)
}

/** Tier A, in display order. The homepage consumes this. */
export function featuredWork(): WorkItem[] {
  return workByTier('A')
}
