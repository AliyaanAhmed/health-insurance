import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Heartbeat,
  Info,
  ShieldCheck,
  User,
  Users,
  UsersThree,
} from '@phosphor-icons/react'
import { art, coverageOptions } from '../model/healthInquiry'
import type { CoverageTarget } from '../model/healthInquiry'
import { useLanguage } from '../../../i18n/languageContext'
import { PrimaryButton } from '../../../components/ui/PrimaryButton'

export function CoverageArtwork({ target }: { target: CoverageTarget }) {
  const Icon = target === 'self' ? User : target === 'self_and_dependents' ? UsersThree : Users
  return (
    <span className="coverage-icon-art" aria-hidden="true">
      <Icon size={25} />
    </span>
  )
}
export function LandingPage({
  onChoose,
  resume,
}: {
  onChoose: (target: CoverageTarget) => void
  resume?: () => void
}) {
  const { t } = useLanguage()
  return (
    <main className="landing" id="main-content">
      <div className="hero-copy">
        <p className="eyebrow">{t('Health insurance')}</p>
        <h1 tabIndex={-1}>
          {t('Your health.')}
          <br />
          <span>{t('One less worry.')}</span>
        </h1>
        <p className="hero-support">
          {t('Health cover for you and the people you love.')}
          <br className="desktop-break" />
          {t('Let’s find your fit, one simple step at a time.')}
        </p>
        <h2 className="coverage-question">{t('Who are we caring for?')}</h2>
        <div className="coverage-choices">
          {coverageOptions.map((option) => (
            <a
              href={`#/inquiry/cover/0?for=${option.value}`}
              key={option.value}
              className="coverage-choice"
              onClick={(event) => {
                event.preventDefault()
                onChoose(option.value)
              }}
            >
              <span className="coverage-choice-icon" aria-hidden="true">
                {option.value === 'self' ? (
                  <User size={23} />
                ) : option.value === 'self_and_dependents' ? (
                  <UsersThree size={23} />
                ) : (
                  <Users size={23} />
                )}
              </span>
              <span className="coverage-choice-copy">
                <strong>{t(option.label)}</strong>
                <span>{t(option.helper)}</span>
              </span>
              <span className="choice-arrow">
                <ArrowUpRight size={17} className="directional" />
              </span>
            </a>
          ))}
        </div>
        <div className="landing-helper">
          {resume && (
            <button type="button" onClick={resume}>
              {t('Resume')}
              <ArrowRight size={14} className="directional" />
            </button>
          )}
        </div>
      </div>
      <div className="hero-visual">
        <img
          className="hero-photo"
          src={art.hero}
          alt="A doctor speaking with a mother and child."
          width="1536"
          height="1024"
          fetchPriority="high"
        />
        <div className="care-pill">
          <Heartbeat weight="fill" size={25} />
          <span>{t('Care starts with the right cover')}</span>
        </div>
        <img className="hero-glass-tile" src={art.glass} alt="" width="1312" height="1199" />
      </div>
    </main>
  )
}

export function Success({ onInquiries }: { onInquiries: () => void }) {
  const { t } = useLanguage()
  return (
    <main className="centered-page success-page" id="main-content">
      <div className="success-visual">
        <img src={art.shield} alt="" width="1254" height="1254" />
        <span>
          <Check weight="bold" />
        </span>
      </div>
      <p className="eyebrow">{t('Prepared in this session')}</p>
      <h1>{t('Your inquiry preview is ready.')}</h1>
      <p>{t('You’ve brought everyone’s details together.')}</p>
      <div className="demo-notice">
        <Info size={19} />
        {t('Local preview only. No inquiry has been submitted.')}
      </div>
      <PrimaryButton onClick={onInquiries}>{t('View my inquiries')}</PrimaryButton>
      <a className="text-link" href="#/">
        {t('Back to home')}
      </a>
    </main>
  )
}
export function EmptyInquiries({ onStart }: { onStart: () => void }) {
  const { t } = useLanguage()
  return (
    <div className="empty-inquiries">
      <ShieldCheck size={45} weight="duotone" />
      <h2>{t('Your next step starts here.')}</h2>
      <p>{t('Prepared inquiries appear here during this visit.')}</p>
      <PrimaryButton onClick={onStart}>{t('Start an inquiry')}</PrimaryButton>
    </div>
  )
}
