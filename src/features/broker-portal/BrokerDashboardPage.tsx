import { useLanguage } from '../../i18n/languageContext'
import { BrokerPortal } from './BrokerRoutes'
import portalStyles from './broker-portal.css?inline'

export default function BrokerDashboardPage() {
  const { t } = useLanguage()

  return (
    <section aria-label={t('InsureAI Broker Portal')}>
      <style>{portalStyles}</style>
      <BrokerPortal />
    </section>
  )
}
