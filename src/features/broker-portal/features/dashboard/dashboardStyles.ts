import baseStyles from './dashboard.css?inline'
import actionStyles from './components/ActionRequired/styles/actions.css?inline'
import drawerStyles from './components/DashboardDrawer/styles/drawers.css?inline'
import greetingStyles from './components/DashboardGreeting/styles/greeting.css?inline'
import metricStyles from './components/DashboardMetrics/styles/metrics.css?inline'
import navigationStyles from '../../components/shared/DashboardNav/styles/navigation.css?inline'
import popoverStyles from '../../components/shared/DashboardPopover/styles/popover.css?inline'
import pipelineStyles from './components/QuotePipeline/styles/pipeline.css?inline'
import recentQuoteStyles from './components/RecentQuotes/styles/recent-quotes.css?inline'
import quoteTypeStyles from '../quotes/wizard/quoteType.css?inline'

const dashboardStyles = [
  baseStyles,
  navigationStyles,
  popoverStyles,
  pipelineStyles,
  actionStyles,
  recentQuoteStyles,
  drawerStyles,
  greetingStyles,
  metricStyles,
  quoteTypeStyles,
].join('\n')

export default dashboardStyles
