import {
  ArrowsClockwise,
  Bell,
  ChartBar,
  FileText,
  FolderOpen,
  Heartbeat,
  House,
  List,
  Plus,
  SidebarSimple,
  ShieldCheck,
  Users,
} from '@phosphor-icons/react'
import { useId, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { isExpiring } from '../../../model/quoteNavigation'
import { CloseIcon, LogOutIcon, UserIcon } from '../../icons'
import { useBroker } from '../../../state/BrokerProvider'
import { DashboardPopover } from '../DashboardPopover/DashboardPopover'

const workspaceLinks = [
  { label: 'Dashboard', to: '/dashboard', icon: House },
  { label: 'Quotes', to: '/quotes', icon: FileText },
  { label: 'Clients', to: '/clients', icon: Users },
  { label: 'Documents', to: '/documents', icon: FolderOpen },
] as const

const operationLinks = [
  { label: 'Renewals', to: '/quotes?filter=expiring', icon: ArrowsClockwise },
  { label: 'Reports', to: '/plans', icon: ChartBar },
] as const

export function DashboardNav({
  onCreate,
  activeRoute = '/dashboard',
  onExit,
}: {
  onCreate: () => void
  activeRoute?: string
  onExit?: () => void
}) {
  const { broker, lang, setLang, t, notifications, setNotifications, quotes, setSignedIn } =
    useBroker()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const mobileId = useId()
  const unread = notifications.filter((notification) => notification.unread).length
  const quoteCount = quotes.filter((quote) => !quote.archived).length
  const renewalCount = quotes.filter((quote) => !quote.archived && isExpiring(quote)).length
  const initials = broker.name
    .split(' ')
    .map((name) => name[0])
    .slice(0, 2)
    .join('')

  function openNotification(notification: (typeof notifications)[number]) {
    setNotifications((current) =>
      current.map((item) => (item.id === notification.id ? { ...item, unread: false } : item)),
    )
    const sequence = { blue: 3, crescent: 2, reem: 15 }[
      notification.to as 'blue' | 'crescent' | 'reem'
    ]
    const quote = quotes.find(({ seq }) => seq === sequence)
    const tab =
      notification.to === 'blue' ? '?tab=messages' : notification.to === 'crescent' ? '?tab=maf' : ''
    navigate(quote ? `/quotes/${quote.id}${tab}` : '/quotes')
  }

  const renderLinks = (links: typeof workspaceLinks | typeof operationLinks, mobile = false) =>
    links.map(({ label, to, icon: Icon }) => (
      <Link
        key={label}
        to={to}
        aria-label={t(label)}
        aria-current={
          (label === 'Dashboard' && activeRoute === '/dashboard') ||
          (label === 'Quotes' && activeRoute === '/quotes')
            ? 'page'
            : undefined
        }
        onClick={mobile ? () => setMobileOpen(false) : undefined}
      >
        <Icon aria-hidden />
        <span>{t(label)}</span>
        {label === 'Quotes' && <span className="bd-link-count">{quoteCount}</span>}
        {label === 'Renewals' && <span className="bd-link-count" data-tone="warning">{renewalCount}</span>}
      </Link>
    ))

  return (
    <>
      <aside className="bd-sidebar" aria-label="Sidebar navigation" data-collapsed={collapsed}>
        <div className="bd-sidebar-top">
          <div className="bd-sidebar-heading">
            <a className="bd-sidebar-brand" href="#/" aria-label="InsureAI Health home">
              <span className="bd-sidebar-mark"><Heartbeat aria-hidden /></span>
              <span><strong>InsureAI</strong> <em>Health</em></span>
            </a>
            <button
              type="button"
              className="bd-sidebar-collapse"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-pressed={collapsed}
              onClick={() => setCollapsed((value) => !value)}
            >
              <SidebarSimple aria-hidden />
            </button>
          </div>
          <button
            type="button"
            className="bd-primary bd-sidebar-create"
            aria-label={t('Create quote')}
            aria-current={activeRoute === '/quotes/new' ? 'page' : undefined}
            onClick={onCreate}
          >
            <Plus aria-hidden /> <span>{t('Create quote')}</span>
          </button>
          <nav aria-label="Workspace" className="bd-side-nav">
            <span className="bd-nav-group-label">Workspace</span>
            {renderLinks(workspaceLinks)}
            <span className="bd-nav-group-label bd-nav-group-operations">Operations</span>
            {renderLinks(operationLinks)}
          </nav>
        </div>
        <div className="bd-sidebar-footer">
          <div className="bd-readiness-card">
            <div><ShieldCheck aria-hidden /><strong>DHA &amp; DoH Ready</strong><i aria-label="Ready" /></div>
            <p>{broker.agency} · SME Group Medical rates synced</p>
          </div>
        </div>
      </aside>

      <header className="bd-utility-header">
        <a className="bd-mobile-brand" href="#/" aria-label="InsureAI Health home">
          <span className="bd-sidebar-mark"><Heartbeat aria-hidden /></span>
          <span><strong>InsureAI</strong> <em>Health</em></span>
        </a>
        <div className="bd-header-context">
          <BuildingIcon />
          <strong>{broker.agency}</strong><span aria-hidden="true">·</span><span>UAE Group Medical</span>
        </div>
        <div className="bd-nav-actions">
          {onExit && (
            <button type="button" className="bd-exit-button" onClick={onExit}>
              <CloseIcon aria-hidden />
              <span>Exit</span>
            </button>
          )}
          <div className="bd-language" role="group" aria-label="Language">
            <button type="button" aria-pressed={lang === 'en'} onClick={() => setLang('en')}>EN</button>
            <button type="button" aria-pressed={lang === 'ar'} onClick={() => setLang('ar')} lang="ar">العربية</button>
          </div>
          <DashboardPopover
            label={`Notifications (${unread} unread)`}
            buttonClassName="bd-icon-button"
            className="bd-notifications"
            trigger={<><Bell aria-hidden />{unread > 0 && <span className="bd-unread">{unread}</span>}</>}
          >
            {(close) => <>
              <div className="bd-popover-heading"><strong>{t('Notifications')}</strong><span className="bd-tag">{unread} new</span></div>
              <ul className="bd-notification-list">
                {notifications.map((item) => <li key={item.id}><button type="button" onClick={() => { close(); openNotification(item) }}>{item.text}<small>{item.time}</small></button></li>)}
              </ul>
            </>}
          </DashboardPopover>
          <DashboardPopover
            label={`Account menu for ${broker.name.split(' ')[0]}`}
            className="bd-account"
            buttonClassName="bd-account-button"
            trigger={<><span className="bd-avatar">{initials}</span><span className="bd-account-name">{broker.name.split(' ')[0]}</span><span className="bd-account-chevron">⌄</span></>}
          >
            {(close) => <>
              <div className="bd-popover-profile"><strong>{broker.name}</strong><span>{broker.agency}</span></div>
              <button type="button" className="bd-popover-link" onClick={() => { close(); navigate('/settings?tab=profile') }}><UserIcon aria-hidden />Broker profile</button>
              <button type="button" className="bd-popover-link" onClick={() => { setSignedIn(false); navigate('/sign-in') }}><LogOutIcon aria-hidden />Sign out</button>
            </>}
          </DashboardPopover>
          <button type="button" className="bd-primary bd-mobile-create" onClick={onCreate}><Plus aria-hidden /><span>New</span></button>
          <button type="button" className="bd-icon-button bd-mobile-toggle" aria-label="Open navigation menu" aria-expanded={mobileOpen} aria-controls={mobileOpen ? mobileId : undefined} onClick={() => setMobileOpen(!mobileOpen)}><List aria-hidden /></button>
        </div>
      </header>

      {mobileOpen && (
        <nav id={mobileId} aria-label="Mobile navigation" className="bd-mobile-links">
          {renderLinks(workspaceLinks, true)}{renderLinks(operationLinks, true)}
        </nav>
      )}
    </>
  )
}

function BuildingIcon() {
  return <span className="bd-context-icon" aria-hidden="true">▦</span>
}
