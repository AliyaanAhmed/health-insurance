import { BrokerProvider, useBroker } from './state/BrokerProvider'
import { Navigate, Outlet, RouterProvider, createMemoryRouter } from 'react-router-dom'
import {
  ForgotPasswordPage,
  ResetPasswordPage,
  SignInPage,
  VerifyPage,
} from './features/access/SignInPages'
import { MemberFormPage } from './features/member-forms/MemberFormPage'
import { BrokerLayout } from './components/layout/BrokerLayout'
import { DashboardPage } from './features/dashboard/DashboardPage'
import { QuotesPage } from './features/quotes/QuotesPage'
import { QuoteWizardPage } from './features/quotes/wizard/QuoteWizardPage'
import { QuoteTypePage } from './features/quotes/wizard/QuoteTypePage'
import { QuoteSubmittedPage } from './features/quotes/QuoteSubmittedPage'
import { SendFormsPage } from './features/member-forms/SendFormsPage'
import { ProposalPage } from './features/quotes/ProposalPage'
import { QuoteDetailPage } from './features/quotes/QuoteDetailPage'
import { ClientsPage } from './features/clients/ClientsPage'
import { PlansPage } from './features/plans/PlansPage'
import { DocumentsPage } from './features/documents/DocumentsPage'
import { SettingsPage } from './features/settings/SettingsPage'
import { SitemapPage } from './features/reference/SitemapPage'
import { StyleGuidePage } from './features/reference/StyleGuidePage'
import { ToastProvider } from './components/ui/ToastProvider'
import { useState } from 'react'
import { isDemoBrokerAuth } from './features/access/powerPagesSession'
function RequireBrokerSession() {
  const { signedIn } = useBroker()
  return signedIn ? <Outlet /> : <Navigate to="/sign-in" replace />
}
const brokerRoutes = [
  { path: '/sign-in', element: <SignInPage /> },
  ...(isDemoBrokerAuth
    ? [
        { path: '/verify', element: <VerifyPage /> },
        { path: '/forgot-password', element: <ForgotPasswordPage /> },
        { path: '/reset-password', element: <ResetPasswordPage /> },
      ]
    : []),
  { path: '/maf/:token', element: <MemberFormPage /> },
  {
    element: <RequireBrokerSession />,
    children: [
      { path: '/dashboard', element: <DashboardPage /> },
      {
        element: <BrokerLayout />,
        children: [
          { path: '/quotes', element: <QuotesPage /> },
          { path: '/quotes/type', element: <QuoteTypePage /> },
          { path: '/quotes/new', element: <QuoteWizardPage key="new" /> },
          { path: '/quotes/:id/edit', element: <QuoteWizardPage /> },
          { path: '/quotes/:id/submitted', element: <QuoteSubmittedPage /> },
          { path: '/quotes/:id/maf/send', element: <SendFormsPage /> },
          { path: '/quotes/:id', element: <QuoteDetailPage /> },
          { path: '/quotes/:id/proposal', element: <ProposalPage /> },
          { path: '/clients', element: <ClientsPage /> },
          { path: '/plans', element: <PlansPage /> },
          { path: '/documents', element: <DocumentsPage /> },
          { path: '/settings', element: <SettingsPage /> },
          { path: '/sitemap', element: <SitemapPage /> },
          { path: '/style-guide', element: <StyleGuidePage /> },
          { path: '/components', element: <Navigate to="/style-guide" replace /> },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/sign-in" replace /> },
]
function BrokerRouter() {
  const { lang, signedIn } = useBroker()
  const [router] = useState(() => {
    const requested = new URLSearchParams(window.location.hash.split('?')[1]).get('portal')
    const initial = requested === '/quotes/type' ? requested : '/dashboard'
    return createMemoryRouter(brokerRoutes, { initialEntries: [signedIn ? initial : '/sign-in'] })
  })
  return (
    <div className="broker-portal" lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <ToastProvider>
        <RouterProvider router={router} />
      </ToastProvider>
    </div>
  )
}
export function BrokerPortal() {
  return (
    <BrokerProvider>
      <BrokerRouter />
    </BrokerProvider>
  )
}
