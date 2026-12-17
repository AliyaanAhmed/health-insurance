import { useLanguage } from '../../i18n/languageContext'
import './dashboard-loader.css'

const heartPath =
  'M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z'
const pulsePath = 'M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27'
const tileLayers = Array.from({ length: 14 }, (_, index) => (index - 14) * 1.6)

export function DashboardLoader({
  inline = false,
  label = 'Preparing your dashboard',
  description,
  allowBack = false,
  id,
}: {
  inline?: boolean
  label?: string
  description?: string
  allowBack?: boolean
  id?: string
}) {
  const { t } = useLanguage()

  return (
    <div
      className={inline ? 'dashboard-loader dashboard-loader-inline' : 'dashboard-loader'}
      id={id}
      aria-busy="true"
    >
      <div className="dashboard-loader-content" role="status" aria-live="polite">
        <div className="dashboard-loader-stage" aria-hidden="true">
          <div className="dashboard-loader-shadow" />
          <div className="dashboard-loader-ring" />
          <div className="dashboard-loader-float">
            <div className="dashboard-loader-tilt">
              <div className="dashboard-loader-tile">
                {tileLayers.map((depth) => (
                  <div
                    className="dashboard-loader-layer"
                    key={depth}
                    style={{ transform: `translateZ(${depth}px)` }}
                  />
                ))}
                <div className="dashboard-loader-layer dashboard-loader-face" />
                <svg className="dashboard-loader-icon dashboard-loader-heart" viewBox="0 0 24 24">
                  <path pathLength={100} d={heartPath} />
                </svg>
                <svg className="dashboard-loader-icon dashboard-loader-pulse" viewBox="0 0 24 24">
                  <path className="dashboard-loader-trace" d={pulsePath} />
                  <path className="dashboard-loader-glow" pathLength={100} d={pulsePath} />
                </svg>
              </div>
            </div>
          </div>
        </div>
        <p className="dashboard-loader-brand" dir="ltr">
          <strong>Insure</strong>AI Health
        </p>
        <p className="dashboard-loader-message">{t(label)}</p>
        {description && <p className="dashboard-loader-description">{t(description)}</p>}
        <div className="dashboard-loader-track" aria-hidden="true">
          <span />
        </div>
      </div>
      {allowBack && (
        <a href="#/inquiries" className="dashboard-loader-back">
          {t('Back to requests')}
        </a>
      )}
    </div>
  )
}
