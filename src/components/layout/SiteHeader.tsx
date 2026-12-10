import { ArrowUpRight, Globe, Heartbeat } from '@phosphor-icons/react'
import { useState } from 'react'
import { useLanguage } from '../../i18n/languageContext'
import { Modal } from '../ui/Modal'
import { PrimaryButton } from '../ui/PrimaryButton'
import { AccountMenu } from './AccountMenu'

export function SiteHeader({ page }: { page: string }) {
  const { t, locale, toggle } = useLanguage()
  const [help, setHelp] = useState(false)
  return (
    <>
      <a
        className="skip-link"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault()
          const main = document.getElementById('main-content')
          if (main) {
            main.tabIndex = -1
            main.focus()
          }
        }}
      >
        {t('Skip to content')}
      </a>
      <header className="site-header">
        <a
          className="brand"
          href="#/"
          aria-label="InsureAI Health"
          aria-current={page === 'home' ? 'page' : undefined}
        >
          <Heartbeat className="brand-symbol" weight="duotone" />
          <span>
            <b>InsureAI</b>
            <span className="brand-product">Health</span>
          </span>
        </a>
        <div className="header-actions">
          {(page === 'home' || page === 'dashboard') && (
            <nav className="dashboard-navigation" aria-label={t('Main navigation')}>
              <a
                className="button header-dashboard"
                href="#/dashboard"
                aria-current={page === 'dashboard' ? 'page' : undefined}
              >
                {t('Dashboard')}
              </a>
            </nav>
          )}
          <button
            type="button"
            className="language-button"
            onClick={toggle}
            aria-label={locale === 'en' ? 'Switch to Arabic' : 'Switch to English'}
          >
            <Globe size={19} />
            <span lang="en" className={locale === 'en' ? 'language-current' : ''}>
              EN
            </span>
            <span className="language-divider">/</span>
            <span lang="ar" className={locale === 'ar' ? 'language-current' : ''}>
              العربية
            </span>
          </button>
          <button className="button header-help" onClick={() => setHelp(true)}>
            {t('How it works')}
            <ArrowUpRight size={17} className="directional" />
          </button>
          <AccountMenu />
        </div>
      </header>
      <Modal title="A little guidance." open={help} onClose={() => setHelp(false)}>
        <div className="help-steps">
          {[
            ['Tell us who needs cover', 'Start with yourself, your family, or your dependents.'],
            [
              'Add a few details',
              'We’ll guide you through your visa, your details and each family member.',
            ],
            [
              'Review at your own pace',
              'See every answer in your summary and edit it whenever you need.',
            ],
          ].map(([title, body], i) => (
            <div key={title}>
              <span className="help-number">{i + 1}</span>
              <div>
                <h3>{t(title)}</h3>
                <p>{t(body)}</p>
              </div>
            </div>
          ))}
        </div>
        <PrimaryButton onClick={() => setHelp(false)}>{t('Got it')}</PrimaryButton>
      </Modal>
    </>
  )
}
