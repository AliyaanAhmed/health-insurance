import {
  BellIcon,
  BuildingComplexIcon,
  CloseIcon,
  FlaskConicalIcon,
  GlobeIcon,
  HeartPulseIcon,
  LibraryIcon,
  LogOutIcon,
  MapIcon,
  PaletteIcon,
  PlusIcon,
  SettingsIcon,
  UserIcon,
} from '../icons'
import { Link, NavLink, Outlet, useMatch, useNavigate } from 'react-router-dom'
import { useBroker } from '../../state/BrokerProvider'
import * as React from 'react'
import { Button } from '../ui/Button'
import { DropdownMenu } from '../ui/Overlay'
import { PageHeading } from '../ui/PageLayout'
import type { BrokerRole, DemoView } from '../../model/types'
import { DashboardNav } from '../shared/DashboardNav/DashboardNav'
import dashboardStyles from '../../features/dashboard/dashboardStyles'
const navLinks = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/quotes', label: 'Quotes' },
  { to: '/clients', label: 'Clients' },
  { to: '/documents', label: 'Documents' },
]
export function BrokerBrand({
  compact,
  to = '/dashboard',
}: {
  compact?: boolean
  to?: string | null
}) {
  const r = (
    <>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded bg-primary-soft">
        <HeartPulseIcon className="h-5 w-5 text-primary" strokeWidth={2} aria-hidden />
      </span>
      {!compact && (
        <span
          className="whitespace-nowrap font-display text-[20px] tracking-[-0.6px] text-ink"
          dir="ltr"
        >
          <strong className="font-extrabold">{'Insure'}</strong>
          <span className="font-medium text-primary">{'AI Health'}</span>
        </span>
      )}
    </>
  )
  return to ? (
    <Link
      to={to}
      className="flex items-center gap-2"
      aria-label="InsureAI Health broker portal, home"
    >
      {r}
    </Link>
  ) : (
    <span className="flex items-center gap-2">{r}</span>
  )
}
export function LanguageToggle({ className = '' }) {
  const { lang, setLang } = useBroker()
  return (
    <div
      className={`flex items-center gap-1 text-[13px] font-semibold ${className}`}
      role="group"
      aria-label="Language"
    >
      <GlobeIcon className="h-[18px] w-[18px] text-primary" strokeWidth={1.75} aria-hidden />
      <button
        type="button"
        aria-pressed={lang === 'en'}
        onClick={() => setLang('en')}
        className={`rounded px-1.5 py-1 ${lang === 'en' ? 'text-primary' : 'text-muted hover:text-ink'}`}
      >
        {'EN'}
      </button>
      <span className="text-line" aria-hidden>
        {'/'}
      </span>
      <button
        type="button"
        aria-pressed={lang === 'ar'}
        onClick={() => setLang('ar')}
        lang="ar"
        className={`rounded px-1.5 py-1 font-arabic ${lang === 'ar' ? 'text-primary' : 'text-muted hover:text-ink'}`}
      >
        {'العربية'}
      </button>
    </div>
  )
}
function BrokerNavigation({
  t,
  className = '',
}: {
  t: (label: string) => string
  className?: string
}) {
  return (
    <nav aria-label="Main navigation" className={`flex items-stretch gap-1 ${className}`}>
      {navLinks.map((r) => (
        <NavLink
          key={r.to}
          to={r.to}
          className={({ isActive }) =>
            `relative flex items-center whitespace-nowrap px-3 text-[14px] font-semibold ${isActive ? 'text-primary after:absolute after:inset-x-3 after:bottom-0 after:h-[3px] after:rounded-full after:bg-primary' : 'text-wf-700 hover:text-primary'}`
          }
        >
          {t(r.label)}
        </NavLink>
      ))}
    </nav>
  )
}
function DemoControls() {
  const { viewState, setViewState, role, setRole } = useBroker()
  const [s, i] = React.useState(false)
  return (
    <div className="fixed bottom-24 start-3 z-30 xl:bottom-4 xl:start-4">
      {s && (
        <div
          className="mb-2 w-64 space-y-3 rounded-lg border border-line bg-white p-4 text-caption shadow-xl"
          role="dialog"
          aria-label="Prototype controls"
        >
          <p className="eyebrow">{'Prototype controls'}</p>
          <label className="block text-muted">
            {'Screen state'}
            <select
              value={viewState}
              onChange={(l) => setViewState(l.target.value as DemoView)}
              className="wf-input mt-1 h-9 px-3 text-caption"
              aria-label="Preview screen state"
            >
              <option value="normal">{'Normal'}</option>
              <option value="loading">{'Loading'}</option>
              <option value="empty">{'Empty'}</option>
              <option value="error">{'Error'}</option>
            </select>
          </label>
          <label className="block text-muted">
            {'View as role'}
            <select
              value={role}
              onChange={(l) => setRole(l.target.value as BrokerRole)}
              className="wf-input mt-1 h-9 px-3 text-caption"
              aria-label="Preview as role"
            >
              <option value="broker">{'Broker (full)'}</option>
              <option value="assistant">{'Broker assistant'}</option>
              <option value="underwriter">{'Underwriter'}</option>
            </select>
          </label>
          <div className="flex flex-col gap-1 border-t border-line-subtle pt-3 font-semibold">
            <Link
              to="/style-guide"
              onClick={() => i(false)}
              className="flex items-center gap-2 text-primary hover:underline"
            >
              <PaletteIcon className="h-4 w-4" aria-hidden />
              {'Style guide'}
            </Link>
            <Link
              to="/sitemap"
              onClick={() => i(false)}
              className="flex items-center gap-2 text-primary hover:underline"
            >
              <MapIcon className="h-4 w-4" aria-hidden />
              {'Sitemap & flow'}
            </Link>
          </div>
        </div>
      )}
      <button
        type="button"
        aria-expanded={s}
        onClick={() => i((l) => !l)}
        aria-label="Prototype controls"
        className="flex h-10 items-center gap-2 rounded-pill border border-dashed border-control bg-white px-3 text-[13px] xl:px-4 font-semibold text-ink shadow-card hover:border-primary"
      >
        <FlaskConicalIcon className="h-4 w-4 text-primary" aria-hidden />
        <span className="sr-only xl:not-sr-only">
          {'Prototype'}
          {viewState !== 'normal' ? ` · ${viewState}` : ''}
          {role !== 'broker' ? ` · ${role}` : ''}
        </span>
      </button>
    </div>
  )
}
export function BrokerLayout() {
  const { broker, signOut, notifications, setNotifications, quotes, t, quoteStorageError } = useBroker()
  const l = useNavigate()
  const c = useMatch('/quotes/new')
  const quoteType = useMatch({ path: '/quotes/type', end: true })
  const o = useMatch('/quotes/:id/edit')
  const d = useMatch('/quotes/:id/maf/send')
  const isClientsPage = useMatch('/clients')
  const isDocumentsPage = useMatch('/documents')
  const isPlansPage = useMatch('/plans')
  const isQuotesPage = useMatch({ path: '/quotes', end: true })
  const isProposalPage = useMatch('/quotes/:id/proposal')
  const isQuoteDetail = useMatch({ path: '/quotes/:id', end: true })
  const isQuoteSubmitted = useMatch({ path: '/quotes/:id/submitted', end: true })
  const u = c || o || d || quoteType
  const m = d ? `/quotes/${d.params.id}` : '/quotes'
  const f = notifications.filter((b) => b.unread).length
  const v = {
    blue: quotes.find((b) => b.seq === 3),
    crescent: quotes.find((b) => b.seq === 2),
    reem: quotes.find((b) => b.seq === 15),
  }
  if (isProposalPage || isQuotesPage || isQuoteDetail || isQuoteSubmitted || isClientsPage || isDocumentsPage || isPlansPage || c || o || quoteType) {
    return (
      <div className="modern-broker-dashboard">
        <style>{dashboardStyles}</style>
        <DashboardNav
          onCreate={() => l('/quotes/type')}
          activeRoute={isClientsPage ? '/clients' : isDocumentsPage ? '/documents' : isPlansPage ? '/plans' : c || o ? '/quotes/new' : '/quotes'}
          onExit={c || o ? () => l('/quotes') : undefined}
        />
        <main id="broker-content" tabIndex={-1} className="quote-route-workspace">
          {quoteStorageError && <p role="alert" className="wf-card p-4 text-error">{quoteStorageError}</p>}
          <Outlet />
        </main>
        <DemoControls />
      </div>
    )
  }
  return (
    <div className="min-h-screen">
      <a
        href="#broker-content"
        onClick={(event) => {
          event.preventDefault()
          document.getElementById('broker-content')?.focus()
        }}
        className="sr-only focus:not-sr-only focus:absolute focus:start-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:p-2"
      >
        {'Skip to content'}
      </a>
      <header className="sticky top-0 z-20 border-b border-line bg-white">
        <div className="mx-auto flex h-header max-w-content items-stretch gap-4 px-4 md:px-8 xl:max-w-[1360px]">
          <div className="flex items-center">
            <BrokerBrand to={u ? null : '/dashboard'} />
          </div>
          {u ? (
            <div className="ms-auto flex items-center gap-3">
              <span className="hidden text-[13px] font-semibold text-muted sm:inline">
                {d ? 'Send MAF' : o ? 'Edit quote' : t('Create quote')}
              </span>
              <LanguageToggle className="hidden sm:flex" />
              <Button variant="secondary" icon={CloseIcon} onClick={() => l(m)}>
                {'Exit'}
              </Button>
            </div>
          ) : (
            <>
              <BrokerNavigation t={t} className="ms-6 hidden lg:flex" />
              <div className="ms-auto flex items-center gap-2 md:gap-3">
                <Button icon={PlusIcon} onClick={() => l('/quotes/type')}>
                  <span className="hidden sm:inline">{t('Create quote')}</span>
                </Button>
                <LanguageToggle className="hidden md:flex" />
                <DropdownMenu
                  label={t('Notifications')}
                  trigger={({ toggle, open }) => (
                    <button
                      type="button"
                      onClick={toggle}
                      aria-label={`Notifications, ${f} unread`}
                      aria-expanded={open}
                      className="relative flex h-11 w-11 items-center justify-center rounded-full border border-line hover:bg-primary-soft"
                    >
                      <BellIcon className="h-5 w-5 text-ink" strokeWidth={1.75} />
                      {f > 0 && (
                        <span className="absolute -end-0.5 -top-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary px-1 text-[11px] font-bold text-white">
                          {f}
                        </span>
                      )}
                    </button>
                  )}
                >
                  {({ close }) => (
                    <div className="w-80">
                      <div className="flex items-center justify-between border-b border-line-subtle px-4 py-3">
                        <span className="font-display font-bold text-ink">
                          {t('Notifications')}
                        </span>
                        <button
                          type="button"
                          className="text-caption font-semibold text-primary hover:underline"
                          onClick={() =>
                            setNotifications((h) => h.map((C) => ({ ...C, unread: false })))
                          }
                        >
                          {'Mark all read'}
                        </button>
                      </div>
                      {notifications.map((h) => (
                        <button
                          key={h.id}
                          type="button"
                          onClick={() => {
                            close()
                            setNotifications((C) =>
                              C.map((y) => (y.id === h.id ? { ...y, unread: false } : y)),
                            )
                            if (h.to === 'blue' && v.blue) {
                              l(`/quotes/${v.blue.id}?tab=messages`)
                            } else {
                              if (h.to === 'crescent' && v.crescent) {
                                l(`/quotes/${v.crescent.id}?tab=maf`)
                              } else {
                                if (h.to === 'reem' && v.reem) {
                                  l(`/quotes/${v.reem.id}`)
                                } else {
                                  l('/quotes')
                                }
                              }
                            }
                          }}
                          className="flex w-full gap-2 border-b border-line-subtle px-4 py-3 text-start hover:bg-primary-soft"
                        >
                          <span
                            className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${h.unread ? 'bg-primary' : 'bg-transparent'}`}
                          />
                          <span>
                            <span className="block text-body">{h.text}</span>
                            <span className="text-caption text-muted">{h.time}</span>
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </DropdownMenu>
                <DropdownMenu
                  label="Account menu"
                  trigger={({ toggle: b, open: h }) => (
                    <button
                      type="button"
                      onClick={b}
                      aria-expanded={h}
                      aria-label="Account menu"
                      className="flex h-11 w-11 items-center justify-center rounded-full border border-line font-display text-[13px] font-extrabold text-primary hover:bg-primary-soft"
                    >
                      {'MA'}
                    </button>
                  )}
                  items={[
                    { label: `${broker.name} · ${broker.agency}`, icon: UserIcon, disabled: true },
                    {
                      label: t('Profile'),
                      icon: UserIcon,
                      onClick: () => l('/settings?tab=profile'),
                    },
                    {
                      label: t('Agency'),
                      icon: BuildingComplexIcon,
                      onClick: () => l('/settings?tab=agency'),
                    },
                    { label: t('Plans library'), icon: LibraryIcon, onClick: () => l('/plans') },
                    { label: t('Settings'), icon: SettingsIcon, onClick: () => l('/settings') },
                    { divider: true, key: 'd' },
                    {
                      label: t('Log out'),
                      icon: LogOutIcon,
                      onClick: () => {
                        signOut()
                        l('/sign-in')
                      },
                    },
                  ]}
                />
              </div>
            </>
          )}
        </div>
        {!u && (
          <div className="flex h-12 items-stretch justify-between gap-2 overflow-x-auto border-t border-line-subtle px-2 lg:hidden">
            <BrokerNavigation t={t} />
            <LanguageToggle className="shrink-0 md:hidden" />
          </div>
        )}
      </header>
      <div
        id="broker-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-content px-4 py-8 md:px-8"
      >
        {quoteStorageError && <p role="alert" className="wf-card p-4 text-error">{quoteStorageError}</p>}
        <Outlet />
      </div>
      <DemoControls />
    </div>
  )
}
export function BrokerPageHeading({
  title,
  subtitle,
  actions,
  breadcrumbs,
  eyebrow,
}: Parameters<typeof PageHeading>[0]) {
  return (
    <PageHeading
      eyebrow={eyebrow}
      title={title}
      subtitle={subtitle}
      actions={actions}
      breadcrumbs={breadcrumbs}
    />
  )
}
