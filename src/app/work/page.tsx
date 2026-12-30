import { PageHead } from '@/components/ui/PageHead'
import { CtaBand } from '@/components/ui/CtaBand'
import { WorkGroup } from '@/components/work/WorkGroup'
import { LABEL_COPY, LABEL_ORDER, TIER_ORDER } from '@/components/work/labels'
import { workByTier } from '@/content/work'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Work: systems, open-source tools and research',
  description:
    'The systems MAS-AI builds itself: AI agents, open-source tools and research.',
  path: '/work/',
})

export default function WorkIndexPage() {
  return (
    <>
      <PageHead
        title="What we have built ourselves."
        lead="Each entry says what it does, what state it is in, and what it shows we can build for you."
        crumbs={[{ name: 'Work', path: '/work/' }]}
      />

      <section className="wk-note" aria-labelledby="work-client-title">
        <div className="wrap wk-note__inner">
          <h2 id="work-client-title" className="t-h4">
            About client work
          </h2>
          <p className="t-body">
            We name clients only with their written permission. The three client entries below have no name and no link
            until we hold it. Everything else is ours.
          </p>
        </div>
      </section>

      {TIER_ORDER.map((tier) => {
        const items = workByTier(tier)
        return items.length ? <WorkGroup key={tier} tier={tier} items={items} /> : null
      })}

      <section className="wk-tier wk-key" aria-labelledby="work-key-title">
        <div className="wrap split">
          <h2 id="work-key-title" className="t-h2 wk-h2" data-reveal>
            What the labels mean
          </h2>
          <ul className="rows" data-reveal style={{ ['--i' as string]: 1 }}>
            {LABEL_ORDER.map((label) => (
              <li key={label}>
                <h3 className="t-h4">{label}</h3>
                <p className="t-body">{LABEL_COPY[label]}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand line="Tell us what is slow. We will say whether a build, a Blueprint or nothing at all is the right next step." />
    </>
  )
}
