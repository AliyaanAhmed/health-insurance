import type { BrokerQuote } from '../state/BrokerProvider'

type ContactRow = { contactid: string; emailaddress1?: string }
type QuoteRow = { aur_quotesid: string }
type QuotePayload = {
  aur_quotesid: string
  aur_name: string
  'aur_contact@odata.bind': string
  aur_base_premium: number
  aur_gross_premium: number
  aur_total_amount_charge: number
  aur_tpa?: string
  aur_customer_data: string
  aur_file_uploaded: string
}

const guidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const guid = (value: string) => {
  const clean = value.replace(/[{}]/g, '')
  if (!guidPattern.test(clean)) throw new Error('Invalid Dataverse record ID.')
  return clean
}
const odataLiteral = (value: string) => `'${value.replace(/'/g, "''")}'`

async function getVerificationToken() {
  const response = await fetch('/_layout/tokenhtml', {
    credentials: 'same-origin',
    cache: 'no-store',
    signal: AbortSignal.timeout(20000),
    headers: { Accept: 'text/html' },
  })
  if (!response.ok) throw new Error('Power Pages session is unavailable. Sign in again and retry.')
  const html = new DOMParser().parseFromString(await response.text(), 'text/html')
  const token = html.querySelector<HTMLInputElement>('input[name="__RequestVerificationToken"]')?.value
  if (!token) throw new Error('Power Pages request token is unavailable. Sign in again and retry.')
  return token
}

async function portalRequest<T>(method: 'GET' | 'POST' | 'PATCH', path: string, body?: unknown) {
  const headers = new Headers({
    Accept: 'application/json',
    'Content-Type': 'application/json',
    'OData-Version': '4.0',
    'OData-MaxVersion': '4.0',
    __RequestVerificationToken: await getVerificationToken(),
    Prefer: method === 'GET' ? 'odata.include-annotations="*"' : 'return=minimal',
    ...(method === 'PATCH' ? { 'If-Match': '*' } : {}),
  })
  const response = await fetch(path, {
    method,
    credentials: 'same-origin',
    cache: 'no-store',
    signal: AbortSignal.timeout(60000),
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  if (!response.ok) {
    const detail = (await response.text()).slice(0, 400)
    throw new Error(`Dataverse could not save this quote (${response.status}). ${detail}`)
  }
  const text = await response.text()
  return { data: (text ? JSON.parse(text) : {}) as T, response }
}

async function ensureQuoteContact(quote: BrokerQuote) {
  const email = quote.contact.email.trim()
  if (!email) throw new Error('Add a contact email before submitting this quote.')
  const filter = encodeURIComponent(`emailaddress1 eq ${odataLiteral(email)}`)
  const { data } = await portalRequest<{ value: ContactRow[] }>(
    'GET',
    `/_api/contacts?$select=contactid,emailaddress1&$filter=${filter}&$top=2`,
  )
  if (data.value.length > 1)
    throw new Error('More than one Dataverse contact uses this email. Resolve the duplicate and retry.')
  if (data.value[0]) return guid(data.value[0].contactid)

  const names = quote.contact.name.trim().split(/\s+/).filter(Boolean)
  if (!names.length) throw new Error('Add a contact name before submitting this quote.')
  const id = crypto.randomUUID()
  const { response } = await portalRequest<ContactRow>('POST', '/_api/contacts', {
    contactid: id,
    firstname: names.length > 1 ? names[0] : null,
    lastname: names.length > 1 ? names.slice(1).join(' ') : names[0],
    emailaddress1: email,
    address1_telephone1: quote.contact.phone || null,
  })
  const entityId = response.headers.get('OData-EntityId')?.match(/\(([^)]+)\)/)?.[1]
  return guid(entityId ?? id)
}

function quotePayload(quote: BrokerQuote, quoteGuid: string, contactGuid: string): QuotePayload {
  const pricing = quote.pricing
  if (!pricing || !Number.isFinite(pricing.total) || pricing.total <= 0)
    throw new Error('Complete plan selection and pricing before submitting this quote.')
  const providers = [...new Set((quote.planSnapshot?.finalized ?? []).map((plan) => plan.provider).filter(Boolean))]
  const tpa = providers.length === 1 ? providers[0] : providers.length ? 'Multiple' : undefined
  const payload: QuotePayload = {
    aur_quotesid: quoteGuid,
    aur_name: `Group medical quote - ${quote.company}`,
    'aur_contact@odata.bind': `/contacts(${contactGuid})`,
    aur_base_premium: Math.round(pricing.premium),
    aur_gross_premium: Math.round(pricing.premium + pricing.icpFee),
    aur_total_amount_charge: Math.round(pricing.total),
    aur_customer_data: JSON.stringify({
      schemaVersion: 1,
      recordType: 'BrokerGroupQuote',
      brokerQuoteId: quote.id,
      quote: {
        ...quote,
        status: 'submitted',
        step: 5,
        generatedAt: quote.generatedAt ?? new Date(),
      },
      pricingBreakdown: {
        annualPremium: pricing.premium,
        basmahFee: pricing.icpFee,
        vat: pricing.vat,
        totalAnnual: pricing.total,
        monthlyEquivalent: pricing.monthly,
      },
    }),
    aur_file_uploaded: quote.censusFile?.name ?? 'No File Attached',
  }
  if (tpa) payload.aur_tpa = tpa
  return payload
}

/** Persist one submitted broker group quote. Stable GUIDs make retries safe. */
export async function saveBrokerQuoteToDataverse(quote: BrokerQuote, quoteGuid: string) {
  const id = guid(quoteGuid)
  const existing = await portalRequest<{ value: QuoteRow[] }>(
    'GET',
    `/_api/aur_quoteses?$select=aur_quotesid&$filter=${encodeURIComponent(`aur_quotesid eq ${id}`)}&$top=1`,
  )
  const contactId = await ensureQuoteContact(quote)
  const payload = quotePayload(quote, id, contactId)
  if (existing.data.value.length) {
    const updates: Record<string, unknown> = { ...payload }
    delete updates['aur_quotesid']
    await portalRequest('PATCH', `/_api/aur_quoteses(${id})`, updates)
    return id
  }
  try {
    await portalRequest('POST', '/_api/aur_quoteses', payload)
  } catch (error) {
    // A network failure can hide a successful create. Check the stable key before surfacing it.
    const recovered = await portalRequest<{ value: QuoteRow[] }>(
      'GET',
      `/_api/aur_quoteses?$select=aur_quotesid&$filter=${encodeURIComponent(`aur_quotesid eq ${id}`)}&$top=1`,
    )
    if (!recovered.data.value.length) throw error
  }
  return id
}
