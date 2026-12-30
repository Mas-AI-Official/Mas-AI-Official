/**
 * Single source of truth for every factual claim the site makes.
 *
 * Rules:
 * - Components render numbers, dates, credentials and product facts ONLY from here.
 * - Every fact carries the command or file it came from and the day it was checked.
 * - `publish: false` keeps a fact in the record without rendering it (unverified,
 *   awaiting owner confirmation, or not ours to disclose).
 * - scripts/check-content.mjs fails the build if a component hard-codes a claim
 *   this file is meant to own.
 *
 * Verified 2026-09-30 (audit reports: D:/agents/AI_COMPANY_OS/state/checkpoints/mas-ai-site-rebuild/audit).
 */

export type Fact<T = string | number> = {
  value: T
  /** How the fact is phrased when rendered. */
  display: string
  source: string
  verifiedOn: string
  publish: boolean
  note?: string
}

const V = '2026-09-30'

export const COMPANY = {
  legalName: 'MAS-AI Technologies Inc.',
  shortName: 'MAS-AI',
  founded: '2026-01-25',
  locality: 'Richmond Hill',
  /** How the location reads in marketing copy (owner-delegated decision 2026-10-14): Richmond Hill is in the Greater
   *  Toronto Area, the name buyers recognize and search. The precise locality stays in legal text and JSON-LD. */
  area: 'Greater Toronto Area',
  region: 'Ontario',
  country: 'CA',
  countryName: 'Canada',
  email: 'masoud.masoori@mas-ai.co',
  url: 'https://mas-ai.co',
  founder: {
    name: 'Masoud Masoori',
    title: 'Founder and CEO',
    linkedin: 'https://www.linkedin.com/in/masoud-masoori',
    github: 'https://github.com/Masoud-Masoori',
  },
  github: 'https://github.com/Mas-AI-Official',
  booking: 'https://calendly.com/masoud-masoori-mas-ai/30min',
  source: 'D:/Claude-Coworker/companies/Mas-AI/company.md:11-35; src/app/layout.tsx (pre-redesign JSON-LD)',
  verifiedOn: V,
} as const

const DAENA_SOURCE = "The current product's code, read on 2026-12-29 by the people who build her site. Read, not run."
const daena = (display: string) => ({ value: display, display, publish: true, verifiedOn: '2026-12-29', source: DAENA_SOURCE })

/** What the site may say about Daena. The counts from the retired version are banned in scripts/check-content.mjs. */
export const DAENA = {
  url: 'https://daena.mas-ai.co',
  status: daena('private preview'),
  departments: daena('Ten departments, from engineering to legal.'),
  connections: daena("Connects to Gmail, Google Calendar and Notion. She reads them when you ask, and doesn't write to them from chat yet."),
  models: daena('Eight cloud providers with your own keys, or a model on your own computer.'),
  stops: daena("She stops and asks before a step that can't be undone."),
  approval: daena('An approval works once and lasts 15 minutes. The record keeps who answered, and when.'),
  memory: daena('She remembers what matters and lets the rest go.'),
  checks: daena('Every message goes through safety checks before a model answers.'),
  council: daena('One model, or a council of several that answer apart and are combined. The council needs enough connected models.'),
  screening: daena('Messages are checked for hidden instructions before she acts.'),
} satisfies Record<string, unknown>

/**
 * The entry offer. Terms are an OWNER DECISION: drafted from the Codex sol-review recommendation
 * (PLAN-v1). scripts/check-content.mjs BREACHES while ownerApproved is false, so the site cannot deploy
 * with terms Masoud has not consciously approved.
 */
export const OFFER = {
  name: 'Build Blueprint',
  price: 'CAD 3,500',
  priceValue: 3500,
  currency: 'CAD',
  duration: '7 business days',
  credit: 'CAD 1,750 of the fee is credited toward a build over CAD 25,000 that starts within 30 days.',
  ownerApproved: true,
  source: 'Codex gpt-5.6-sol review 2026-09-30 (handoff mas-ai-site-rebuild/001). Approved 2026-09-30: the owner delegated the price decision in chat and the agent kept these terms.',
} as const

export type Patent = {
  number: string
  title: string
  kind: string
  filed: string
  publish: boolean
  source: string
  note?: string
}

export const PATENTS: Patent[] = [
  {
    number: '64/020,421',
    title: 'Neural-Backed Memory Fabric (NBMF)',
    kind: 'US provisional patent application',
    filed: '2026-03-29',
    publish: true,
    source: 'USPTO payment receipt PDF, D:/Ideas/Daena/patent/final - NBMF-EDNA-TLM',
  },
  {
    number: '63/877,082',
    title: 'PhiLattice agent topology',
    kind: 'US provisional patent application',
    filed: '2025-09-06',
    publish: false,
    source: 'D:/Ideas/legal Patent/01_Priority_Evidence/PRIORITY_DATES_SUMMARY.md',
    note: 'Twelve-month conversion deadline 2026-09-08. No non-provisional or PCT filing evidence found on 2026-09-30. Hidden until the owner or counsel confirms status.',
  },
]

/** The founder's finished studies that the About page names. */
export const EDUCATION = [
  {
    name: 'Graduate certificate in artificial intelligence',
    school: 'Seneca Polytechnic',
    year: 2025,
    publish: true,
    source: 'masoud, Dec 30, 2026',
    note: 'Finished. An older record had it as still in progress.',
  },
] as const

export type Program = { name: string; detail: string; publish: boolean; source: string; note?: string }

export const PROGRAMS: Program[] = [
  {
    name: 'Google for Startups Cloud Program',
    detail: 'Cloud credits',
    publish: true,
    source: 'D:/Claude-Coworker/memory.md:346 (GFS Cloud Program credit, expires 2027-10-02)',
  },
  {
    name: 'Microsoft for Startups',
    detail: 'Azure credits',
    publish: true,
    source: 'D:/Claude-Coworker/memory.md:402; companies/Mas-AI/grants.md:86-92 (approved 2026-03-13)',
  },
  {
    name: 'Toronto Starts',
    detail: 'Member',
    publish: false,
    source: 'Only a draft profile exists (pitch/TORONTO_STARTS_PROFILE_2026-04-17.md)',
    note: 'Unsupported. Do not publish.',
  },
]

/** Public open-source repositories we can link to safely. */
export const REPOS = {
  switchboard: 'https://github.com/Mas-AI-Official/mcp-switchboard',
  mergeloop: 'https://github.com/Mas-AI-Official/MergeLoop',
} as const

/** Every published Daena fact, for audits and the llms.txt generator. */
export const PUBLISHED_FACTS: Fact[] = Object.values(DAENA).filter(
  (f): f is Fact & typeof f => typeof f === 'object' && f !== null && 'publish' in f && Boolean((f as Fact).publish),
) as Fact[]
