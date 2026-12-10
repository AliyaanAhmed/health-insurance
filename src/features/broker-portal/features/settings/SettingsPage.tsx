import { aiFeatureOptions, useBroker } from '../../state/BrokerProvider'
import * as React from 'react'
import { useToast } from '../../components/ui/ToastProvider'
import { useSearchParams } from 'react-router-dom'
import { BrokerPageHeading } from '../../components/layout/BrokerLayout'
import { Tabs } from '../../components/ui/Navigation'
import { AiBadge, AiPill } from '../../components/ai/AiFeedback'
import { Checkbox, PasswordInput, TextInput, Toggle } from '../../components/ui/Fields'
import { Button } from '../../components/ui/Button'
import { formatDateTime } from '../../lib/formatters'
import { PasswordRules, validPassword } from '../access/SignInPages'
import { EmptyState } from '../../components/ui/Feedback'
export function SettingsPage() {
  const { broker, quotes, updateQuote, aiPrefs, setAiPrefs, audit, role } = useBroker()
  const [c, o] = React.useState(false)
  const d = useToast()
  const [u, m] = useSearchParams()
  const f = u.get('tab') || 'profile'
  const [v, b] = React.useState({ cur: '', p1: '', p2: '' })
  const [h, C] = React.useState({ email: true, inapp: true, expiry: true })
  const y = quotes.filter((p) => p.archived)
  return (
    <>
      <BrokerPageHeading
        eyebrow="Account"
        title="Settings"
        subtitle="Profile, agency, security, AI preferences and audit trail"
      />
      <div className="wf-card">
        <div className="px-4 pt-2">
          <Tabs
            label="Settings"
            value={f}
            onChange={(p) => {
              u.set('tab', p)
              m(u)
            }}
            tabs={[
              { id: 'profile', label: 'Profile' },
              { id: 'agency', label: 'Agency' },
              { id: 'security', label: 'Password' },
              { id: 'notifications', label: 'Notifications' },
              { id: 'ai', label: 'AI preferences' },
              { id: 'audit', label: 'Audit trail', count: audit.length },
              { id: 'archive', label: 'Archived quotes', count: y.length },
            ]}
          />
        </div>
        <div className={`p-6 ${f === 'audit' ? '' : 'max-w-2xl'}`}>
          {f === 'ai' && (
            <div className="space-y-4">
              <p className="flex items-center gap-2">
                <AiBadge />
                {
                  ' Choose where AI suggestions and summaries appear. AI never sends, submits, changes prices or makes underwriting decisions without your confirmation.'
                }
              </p>
              <ul className="divide-y divide-line-subtle rounded border border-line">
                {aiFeatureOptions.map((p) => (
                  <li key={p.id} className="px-4 py-3">
                    <Toggle
                      label={p.label}
                      checked={aiPrefs[p.id] !== false}
                      onChange={(x) => {
                        setAiPrefs({ ...aiPrefs, [p.id]: x })
                        d(`${p.label}: ${x ? 'on' : 'off'}`)
                      }}
                    />
                  </li>
                ))}
              </ul>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    setAiPrefs(Object.fromEntries(aiFeatureOptions.map((p) => [p.id, true])))
                  }
                >
                  {'Turn all on'}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setAiPrefs(Object.fromEntries(aiFeatureOptions.map((p) => [p.id, false])))
                  }
                >
                  {'Turn all off'}
                </Button>
              </div>
            </div>
          )}
          {f === 'audit' && (
            <div>
              <div className="mb-3 flex items-center gap-4">
                <p className="text-caption text-muted">
                  {
                    'Every MAF send, view and change, and every AI suggestion that was applied. Viewing as: '
                  }
                  {role}
                  {'.'}
                </p>
                <Checkbox label="AI actions only" checked={c} onChange={o} />
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr>
                      {['When', 'Who', 'Role', 'Action', 'Quote'].map((p) => (
                        <th key={p} className="wf-th">
                          {p}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {audit
                      .filter((p) => !c || p.ai)
                      .map((p) => {
                        const x = quotes.find((N) => N.id === p.quoteId)
                        return (
                          <tr key={p.id}>
                            <td className="wf-td whitespace-nowrap">{formatDateTime(p.at)}</td>
                            <td className="wf-td">{p.actor}</td>
                            <td className="wf-td">{p.role}</td>
                            <td className="wf-td">
                              {p.action} {p.ai && <AiPill>{'AI'}</AiPill>}
                            </td>
                            <td className="wf-td">{x ? x.company : '—'}</td>
                          </tr>
                        )
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          {f === 'profile' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <TextInput label="Full name" defaultValue={broker.name} />
              <TextInput label="Email" defaultValue={broker.email} />
              <TextInput label="Mobile" defaultValue="+971 50 214 7742" />
              <TextInput
                label="Distributor no."
                defaultValue={broker.distributorNo}
                disabled
                help="Set by Orient"
              />
              <div className="sm:col-span-2">
                <Button onClick={() => d('Profile saved')}>{'Save changes'}</Button>
              </div>
            </div>
          )}
          {f === 'agency' && (
            <dl className="grid gap-4 sm:grid-cols-2">
              {[
                ['Agency', broker.agency],
                ['Channel code', broker.channelCode],
                [
                  'Default commission',
                  `${broker.defaultCommission}% HSB · ${broker.defaultCommission / 2}% LSB`,
                ],
                [
                  'Product groups',
                  'Nextcare SME Direct Sales 2, NAS Advantage Direct Sales 2, GlobeMed Direct Sales 2',
                ],
              ].map(([p, x]) => (
                <div key={p}>
                  <dt className="text-caption text-muted">{p}</dt>
                  <dd className="font-medium">{x}</dd>
                </div>
              ))}
            </dl>
          )}
          {f === 'security' && (
            <form
              className="space-y-4"
              onSubmit={(p) => {
                p.preventDefault()
                d('Password changed')
                b({ cur: '', p1: '', p2: '' })
              }}
            >
              <PasswordInput
                label="Current password"
                value={v.cur}
                onChange={(p) => b({ ...v, cur: p.target.value })}
              />
              <div>
                <PasswordInput
                  label="New password"
                  value={v.p1}
                  onChange={(p) => b({ ...v, p1: p.target.value })}
                />
                <PasswordRules value={v.p1} />
              </div>
              <PasswordInput
                label="Confirm new password"
                value={v.p2}
                onChange={(p) => b({ ...v, p2: p.target.value })}
                error={v.p2 && v.p1 !== v.p2 ? 'Passwords don’t match' : ''}
              />
              <Button type="submit" disabled={!v.cur || !validPassword(v.p1) || v.p1 !== v.p2}>
                {'Change password'}
              </Button>
            </form>
          )}
          {f === 'notifications' && (
            <div className="space-y-4">
              <Toggle
                label="Email me when the underwriter replies"
                checked={h.email}
                onChange={(p) => C({ ...h, email: p })}
              />
              <Toggle
                label="In-app notifications"
                checked={h.inapp}
                onChange={(p) => C({ ...h, inapp: p })}
              />
              <Toggle
                label="Remind me 7 days before a quote expires"
                checked={h.expiry}
                onChange={(p) => C({ ...h, expiry: p })}
              />
            </div>
          )}
          {f === 'archive' &&
            (y.length === 0 ? (
              <EmptyState
                title="No archived quotes"
                body="Quotes you archive from the list appear here."
              />
            ) : (
              <ul className="divide-y divide-line-subtle">
                {y.map((p) => (
                  <li key={p.id} className="flex items-center justify-between py-2">
                    <span>
                      {p.company}
                      <span className="ms-2 font-mono text-caption text-muted">{p.id}</span>
                    </span>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        updateQuote(p.id, { archived: false })
                        d('Quote restored')
                      }}
                    >
                      {'Restore'}
                    </Button>
                  </li>
                ))}
              </ul>
            ))}
        </div>
      </div>
    </>
  )
}
