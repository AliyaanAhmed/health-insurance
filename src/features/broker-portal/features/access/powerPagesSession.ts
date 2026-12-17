const dashboardReturn = '/#/dashboard'
const hostedPortal = 'https://health-insurance-spa.powerappsportals.com'
const entraSignInHash = '#/dashboard?signIn=entra'

type PortalUser = {
  userName?: string
  firstName?: string
  lastName?: string
  email?: string
}

export const isDemoBrokerAuth =
  import.meta.env.DEV && ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname)

function getPortalContext() {
  const portalWindow = window as Window & {
    Microsoft?: { Dynamic365?: { Portal?: { User?: PortalUser; tenant?: string } } }
  }
  return portalWindow.Microsoft?.Dynamic365?.Portal
}

export function readPortalBrokerUser() {
  const user = getPortalContext()?.User
  const username = user?.userName?.trim()
  if (!username) return null

  return {
    username,
    name: [user?.firstName, user?.lastName].filter(Boolean).join(' ').trim() || username,
    email: user?.email?.trim() || (username.includes('@') ? username : ''),
  }
}

export function portalAccountUrl(path: '/Account/Login/ExternalLogin' | '/Account/Login/LogOff') {
  const origin = isDemoBrokerAuth ? hostedPortal : ''
  return `${origin}${path}?${new URLSearchParams({ returnUrl: dashboardReturn })}`
}

export function consumeHostedEntraSignIn() {
  if (isDemoBrokerAuth || window.location.hash !== entraSignInHash) return false

  const { pathname, search } = window.location
  window.history.replaceState(window.history.state, '', `${pathname}${search}#/dashboard`)
  return true
}

async function getRequestVerificationToken() {
  const response = await fetch('/_layout/tokenhtml', {
    cache: 'no-store',
    mode: 'same-origin',
    credentials: 'same-origin',
  })
  if (!response.ok) throw new Error('Power Pages could not start sign-in')

  const tokenHtml = new DOMParser().parseFromString(await response.text(), 'text/html')
  const token = tokenHtml.querySelector<HTMLInputElement>(
    'input[name="__RequestVerificationToken"]',
  )?.value
  if (!token) throw new Error('Power Pages sign-in token is unavailable')
  return token
}

export async function startEntraSignIn() {
  const tenant = getPortalContext()?.tenant?.trim()
  if (!tenant) throw new Error('Power Pages tenant is unavailable')
  const token = await getRequestVerificationToken()

  const form = document.createElement('form')
  form.method = 'post'
  form.action = portalAccountUrl('/Account/Login/ExternalLogin')
  form.hidden = true
  for (const [name, value] of Object.entries({
    __RequestVerificationToken: token,
    provider: `https://login.windows.net/${tenant}/`,
    returnUrl: dashboardReturn,
  })) {
    const field = document.createElement('input')
    field.type = 'hidden'
    field.name = name
    field.value = value
    form.append(field)
  }
  document.body.append(form)
  try {
    form.submit()
  } finally {
    form.remove()
  }
}
