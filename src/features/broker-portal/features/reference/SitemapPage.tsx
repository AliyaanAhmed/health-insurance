import { BrokerPageHeading } from '../../components/layout/BrokerLayout'
import * as React from 'react'
import { Link } from 'react-router-dom'
import { ArrowRightIcon } from '../../components/icons'
import { Card } from '../../components/ui/PageLayout'
import { useBroker } from '../../state/BrokerProvider'
const sitemapSections = [
  { title: 'Start here', items: [['Style guide (tokens + all components)', '/style-guide']] },
  {
    title: 'Access',
    items: [
      ['Sign in', '/sign-in'],
      ['Verify code (2FA)', '/verify'],
      ['Forgot password', '/forgot-password'],
      ['Reset password', '/reset-password'],
    ],
  },
  {
    title: 'Header tabs',
    items: [
      ['Dashboard', '/dashboard'],
      ['Quotes', '/quotes'],
      ['Clients', '/clients'],
      ['Documents', '/documents'],
    ],
  },
  {
    title: 'Create quote wizard',
    items: [
      ['1 · Company info', '/quotes/new'],
      ['2 · Census', '/quotes/new'],
      ['3 · Plan selection', '/quotes/new'],
      ['4 · Benefits & pricing', '/quotes/new'],
      ['5 · Review & submit', '/quotes/new'],
      ['Submitted', null],
    ],
  },
  {
    title: 'Quote journey',
    items: [
      ['Quote detail', 'BLUE'],
      [
        'Tabs: Overview · Company · Census · Plans & pricing · MAF · Documents · Activity · Messages',
        'BLUE',
      ],
      ['Proposal preview → Send to client', 'BLUE'],
      ['Accepted quote: Send MAF call to action', 'REEM'],
    ],
  },
  {
    title: 'MAF',
    items: [
      ['Send MAF · 1 Select members', 'REEM_SEND'],
      ['2 Form & delivery', 'REEM_SEND'],
      ['3 Review & send', 'REEM_SEND'],
      ['MAF tracker', 'CRESCENT'],
      ['Member MAF detail (drawer)', 'CRESCENT'],
    ],
  },
  {
    title: 'Member form (mobile)',
    items: [
      ['Landing → verify identity', '/maf/demo'],
      ['Steps 1–5 → declaration & signature → confirmation', '/maf/demo'],
      ['Link expired', '/maf/expired'],
      ['Already submitted', '/maf/submitted'],
      ['Invalid link', '/maf/abc123'],
    ],
  },
  {
    title: 'Avatar menu',
    items: [
      ['Profile / Agency', '/settings?tab=profile'],
      ['Plans library', '/plans'],
      ['Settings: AI preferences', '/settings?tab=ai'],
      ['Settings: audit trail', '/settings?tab=audit'],
      ['Log out → Sign in', '/sign-in'],
    ],
  },
]
function SitemapContent({ ids }: { ids: { blue?: string; reem?: string; crescent?: string } }) {
  const quotePaths: Readonly<Record<string, string>> = {
    BLUE: `/quotes/${ids.blue}`,
    REEM: `/quotes/${ids.reem}`,
    REEM_SEND: `/quotes/${ids.reem}/maf/send`,
    CRESCENT: `/quotes/${ids.crescent}?tab=maf`,
  }
  return (
    <>
      <BrokerPageHeading
        title={'Sitemap & flow'}
        subtitle="Every screen in the wireframe and the main path through it. Click a box to open the screen."
      />
      <div className="wf-card overflow-x-auto p-6">
        <div className="flex min-w-[1560px] items-start gap-2">
          {sitemapSections.map((t, r) => (
            <React.Fragment key={t.title}>
              <section className="w-44 shrink-0" aria-label={t.title}>
                <h2 className="mb-3 text-h3">{t.title}</h2>
                <ol className="space-y-2">
                  {t.items.map(([a, s], i) => {
                    const l = s ? (quotePaths[s] ?? s) : null
                    const c = `block rounded border px-3 py-2 text-caption ${i === 0 ? 'border-primary font-semibold' : 'border-line'} bg-white`
                    return (
                      <li key={a}>
                        {l ? (
                          <Link to={l} className={`${c} hover:border-primary hover:text-primary`}>
                            {a}
                          </Link>
                        ) : (
                          <span className={c}>{a}</span>
                        )}
                        {i < t.items.length - 1 && t.title === 'Create quote wizard' && (
                          <span className="block text-center text-muted" aria-hidden>
                            {'↓'}
                          </span>
                        )}
                      </li>
                    )
                  })}
                </ol>
              </section>
              {r < sitemapSections.length - 1 && (
                <ArrowRightIcon className="mt-12 h-5 w-5 shrink-0 text-muted" aria-hidden />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
      <Card title="Main user flow" className="mt-6">
        <ol className="flex flex-wrap items-center gap-2 text-body">
          {[
            'Sign in',
            'Verify code',
            'Dashboard',
            'Quotes list',
            'Company info',
            'Census',
            'Plan selection',
            'Benefits & pricing',
            'Review & submit',
            'Submitted',
            'Under review',
            'Quoted',
            'Proposal sent',
            'Accepted',
            'Send MAF',
            'MAF tracker',
            'Member forms',
            'Submit to underwriting',
            'Bound',
          ].map((t, r, a) => (
            <li key={t} className="flex items-center gap-2">
              <span className="rounded border border-control px-3 py-1">{t}</span>
              {r < a.length - 1 && <ArrowRightIcon className="h-4 w-4 text-muted" aria-hidden />}
            </li>
          ))}
        </ol>
        <p className="mt-4 text-caption text-muted">
          {
            'Journey: Draft → Submitted → Under review → Quoted → Proposal sent → Accepted → MAF sent → MAF completed → Underwriting → Bound, with a Lost branch. The floating “Prototype” button switches screen states and roles (broker, broker assistant, underwriter).'
          }
        </p>
      </Card>
    </>
  )
}
export function SitemapPage() {
  var t
  var r
  var a
  const { quotes } = useBroker()
  return (
    <SitemapContent
      ids={{
        blue: (t = quotes.find((s) => s.seq === 3)) == null ? undefined : t.id,
        crescent: (r = quotes.find((s) => s.seq === 2)) == null ? undefined : r.id,
        reem: (a = quotes.find((s) => s.seq === 15)) == null ? undefined : a.id,
      }}
    />
  )
}
