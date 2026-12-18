import { buildBrokerAiSnapshot } from './brokerAiSnapshot'
import type { BrokerQuote } from '../state/BrokerProvider'
import { getPlan } from '../data/planCatalog'
import { restoreDates } from '../state/brokerPersistence'

type ContactRow = { contactid: string; emailaddress1?: string }
type QuoteRow = { aur_quotesid: string }
type SavedQuoteRow = QuoteRow & {
  aur_customer_data: string
  _aur_product_value: string
  '@odata.etag'?: string
}
type HealthProductRow = {
  aur_productsid: string
  aur_name: string
  aur_premium: number | string | null
}
type HealthPlanRow = { aur_planid: string; aur_name: string }
type QuotePayload = {
  aur_quotesid: string
  aur_name: string
  'aur_contact@odata.bind': string
  'aur_product@odata.bind': string
  'aur_plan@odata.bind': string
  aur_tpa: string
  aur_tpa_network: number
  aur_base_premium: number
  aur_gross_premium: number
  aur_total_amount_charge: number
  aur_inquiry_type: number
  statuscode: number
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
const brokerNetworkAdjustmentAmount = 120
const brokerNetworkAdjustmentPercent = 10

function inquiryMembers(quote: BrokerQuote) {
  return quote.census.map((member) => ({
    ...member,
    fullName: member.name,
    dateOfBirth: member.dob,
    relationship: member.relation,
  }))
}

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

async function portalRequest<T>(method: 'GET' | 'POST' | 'PATCH', path: string, body?: unknown, etag = '*') {
  const headers = new Headers({
    Accept: 'application/json',
    'Content-Type': 'application/json',
    'OData-Version': '4.0',
    'OData-MaxVersion': '4.0',
    __RequestVerificationToken: await getVerificationToken(),
    Prefer: method === 'GET' ? 'odata.include-annotations="*"' : 'return=minimal',
    ...(method === 'PATCH' ? { 'If-Match': etag } : {}),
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

async function getHealthProduct() {
  const { data } = await portalRequest<{ value: HealthProductRow[] }>(
    'GET',
    `/_api/aur_productses?$select=aur_productsid,aur_name,aur_premium&$filter=${encodeURIComponent("aur_name eq 'Health Insurance'")}&$top=2`,
  )
  if (data.value.length !== 1)
    throw new Error('Dataverse must have exactly one Health Insurance product to file this quote as an inquiry.')
  const product = data.value[0]
  const rawPremium = product.aur_premium
  const premium =
    typeof rawPremium === 'string' && /^\d+$/.test(rawPremium.trim())
      ? Number(rawPremium.trim())
      : rawPremium
  if (typeof premium !== 'number' || !Number.isSafeInteger(premium) || premium < 0)
    throw new Error('The Health Insurance base premium is missing or invalid in Dataverse.')
  return { id: guid(product.aur_productsid), name: product.aur_name, premium }
}

async function ensureSelectedPlan(productId: string, name: string, vat: number) {
  const path = `/_api/aur_plans?$select=aur_planid,aur_name&$filter=${encodeURIComponent(`_aur_product_value eq ${guid(productId)} and aur_name eq ${odataLiteral(name)}`)}&$top=2`
  const { data } = await portalRequest<{ value: HealthPlanRow[] }>(
    'GET', path,
  )
  if (data.value.length > 1) throw new Error(`Multiple Dataverse plans match ${name}. Resolve the duplicate before submitting.`)
  if (data.value[0]) return { id: guid(data.value[0].aur_planid), name: data.value[0].aur_name }
  const id = crypto.randomUUID()
  try {
    await portalRequest('POST', '/_api/aur_plans', {
      aur_planid: id, aur_name: name, aur_vat: vat,
      'aur_product@odata.bind': `/aur_productses(${guid(productId)})`,
    })
  } catch (error) {
    const recovered = await portalRequest<{ value: HealthPlanRow[] }>('GET', path)
    if (recovered.data.value.length !== 1) throw error
    return { id: guid(recovered.data.value[0].aur_planid), name: recovered.data.value[0].aur_name }
  }
  return { id, name }
}

export type SavedBrokerDetails = {
  plans: { category: string; id: string; name: string }[]
  networkAdjustmentPremium: number
}

function inquiryPremium(
  pricing: NonNullable<BrokerQuote['pricing']>,
  basePremium: number,
  networkAdjustmentAmount: number,
) {
  const subtotal = pricing.premium + pricing.icpFee
  return {
    basePremium,
    referenceSubtotal: pricing.premium,
    // This is a fixed informational network adjustment for broker inquiries;
    // it must not be inferred from the separately stored AED amount.
    networkAdjustmentPercent: brokerNetworkAdjustmentPercent,
    networkAdjustmentAmount,
    grossPremium: pricing.premium,
    vatPercent: (pricing.vat / subtotal) * 100,
    vatAmount: pricing.vat,
    exactTotalAmount: pricing.total,
    totalAmountCharge: Math.round(pricing.total),
  }
}

function quotePayload(
  quote: BrokerQuote,
  quoteGuid: string,
  contactGuid: string,
  product: { id: string; name: string; premium: number },
  plan: { id: string; name: string },
  selectedPlans: SavedBrokerDetails['plans'],
): QuotePayload {
  const pricing = quote.pricing
  if (!pricing || !Number.isFinite(pricing.total) || pricing.total <= 0 ||
      !Number.isFinite(pricing.premium) || pricing.premium <= 0)
    throw new Error('Complete plan selection and pricing before submitting this quote.')
  const providers = [...new Set((quote.planSnapshot?.finalized ?? []).map((plan) => plan.provider).filter(Boolean))]
  const tpaLabels: Record<string, string> = {
    nextcare: 'NextCare',
    nas: 'NAS',
    globemed: 'GlobeMed',
  }
  const selectedProvider = providers[0] ?? ''
  const tpa = providers.length === 1 ? (tpaLabels[selectedProvider.toLowerCase()] ?? selectedProvider) : 'Multiple'
  const tpaNetwork = 2 // Standard Network; matches the supported Dataverse choice value.
  // Fixed integration adjustment requested for broker submissions (AED).
  const networkAdjustmentAmount = brokerNetworkAdjustmentAmount
  const premium = inquiryPremium(pricing, product.premium, networkAdjustmentAmount)
  // The informational adjustment must not reprice an already finalized broker quote.
  const grossPremium = pricing.premium
  const vatAmount = pricing.vat
  const totalAmount = pricing.total
  const payload: QuotePayload = {
    aur_quotesid: quoteGuid,
    aur_name: `Group medical quote - ${quote.company}`,
    'aur_contact@odata.bind': `/contacts(${contactGuid})`,
    'aur_product@odata.bind': `/aur_productses(${product.id})`,
    'aur_plan@odata.bind': `/aur_plans(${plan.id})`,
    aur_tpa: tpa,
    aur_tpa_network: tpaNetwork,
    aur_base_premium: product.premium,
    aur_gross_premium: Math.round(grossPremium),
    aur_total_amount_charge: Math.round(totalAmount),
    aur_inquiry_type: 1,
    statuscode: 751820006,
    aur_customer_data: JSON.stringify({
      aiSnapshot: buildBrokerAiSnapshot(quote),
      schemaVersion: 1,
      recordType: 'BrokerGroupQuote',
      brokerQuoteId: quote.id,
      product,
      plan: { id: plan.id, name: plan.name, vat: premium.vatPercent },
      selectedPlans,
      currency: 'AED',
      applicant: {
        fullName: quote.contact.name,
        email: quote.contact.email,
        mobile: quote.contact.phone,
        insured: false,
      },
      members: inquiryMembers(quote),
      premium,
      inquiryType: 1,
      tpa,
      tpaNetwork,
      quote: {
        ...quote,
        dataverseDetails: { plans: selectedPlans, networkAdjustmentPremium: networkAdjustmentAmount },
        status: 'submitted',
        step: 5,
        generatedAt: quote.generatedAt ?? new Date(),
      },
      pricingBreakdown: {
        annualPremium: pricing.premium,
        networkAdjustmentPercent: premium.networkAdjustmentPercent,
        networkAdjustmentAmount,
        networkAdjustedGrossPremium: grossPremium,
        basmahFee: pricing.icpFee,
        vatPercent: premium.vatPercent,
        vat: vatAmount,
        totalAnnual: totalAmount,
        monthlyEquivalent: totalAmount / 12,
      },
    }),
    aur_file_uploaded: quote.censusFile?.name ?? 'No File Attached',
  }
  return payload
}

async function resolveQuotePlans(quote: BrokerQuote, productId: string) {
  const pricing = quote.pricing
  if (!pricing || !Number.isFinite(pricing.premium) || pricing.premium <= 0 ||
      !Number.isFinite(pricing.total) || pricing.total <= 0)
    throw new Error('Complete pricing before syncing this quote.')
  const vat = (pricing.vat / (pricing.premium + pricing.icpFee)) * 100
  const plans: SavedBrokerDetails['plans'] = []
  const resolved = new Map<string, { id: string; name: string }>()
  for (const category of quote.categories) {
    const name = getPlan(category.planId)?.name?.trim()
    if (!name) throw new Error(`Select a named plan for category ${category.letter} before submitting.`)
    let plan = resolved.get(name)
    if (!plan) {
      plan = await ensureSelectedPlan(productId, name, vat)
      resolved.set(name, plan)
    }
    plans.push({ category: category.letter, ...plan })
  }
  const plan = plans[0]
  if (!plan) throw new Error('Select at least one plan before submitting.')
  return { plan, plans, pricing }
}

/** Persist one submitted broker group quote. Stable GUIDs make retries safe. */
export async function saveBrokerQuoteToDataverse(quote: BrokerQuote, quoteGuid: string) {
  const id = guid(quoteGuid)
  const existing = await portalRequest<{ value: QuoteRow[] }>(
    'GET',
    `/_api/aur_quoteses?$select=aur_quotesid&$filter=${encodeURIComponent(`aur_quotesid eq ${id}`)}&$top=1`,
  )
  const product = await getHealthProduct()
  const { plan, plans } = await resolveQuotePlans(quote, product.id)
  const contactId = await ensureQuoteContact(quote)
  const payload = quotePayload(quote, id, contactId, product, plan, plans)
  if (existing.data.value.length) {
    const updates: Record<string, unknown> = { ...payload }
    delete updates['aur_quotesid']
    delete updates['statuscode']
    await portalRequest('PATCH', `/_api/aur_quoteses(${id})`, updates)
    return verifySavedQuote(id, plans)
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
  return verifySavedQuote(id, plans)
}

async function verifySavedQuote(id: string, plans: SavedBrokerDetails['plans']): Promise<SavedBrokerDetails> {
  const { data } = await portalRequest<{ aur_customer_data: string; _aur_plan_value: string; aur_plan: { aur_name: string } }>(
    'GET', `/_api/aur_quoteses(${id})?$select=aur_customer_data,_aur_plan_value&$expand=aur_plan($select=aur_name)`,
  )
  const saved = JSON.parse(data.aur_customer_data)
  const details = saved.quote?.dataverseDetails as SavedBrokerDetails | undefined
  if (data._aur_plan_value?.toLowerCase() !== plans[0].id.toLowerCase() ||
      data.aur_plan?.aur_name !== plans[0].name ||
      JSON.stringify(details?.plans) !== JSON.stringify(plans) ||
      typeof details?.networkAdjustmentPremium !== 'number' || !Number.isFinite(details.networkAdjustmentPremium) ||
      saved.premium?.networkAdjustmentAmount !== details.networkAdjustmentPremium ||
      saved.plan?.name !== plans[0].name)
    throw new Error('Quote was saved, but its plan or adjustment could not be verified. Retry to complete the same quote.')
  return details
}

/** Repair the two inquiry fields on the existing row using its saved selections. */
export async function syncBrokerInquiryDetails(quoteId: string) {
  const id = guid(quoteId)
  const path = `/_api/aur_quoteses(${id})`
  const { data: row, response } = await portalRequest<SavedQuoteRow>(
    'GET', `${path}?$select=aur_quotesid,aur_customer_data,_aur_product_value`,
  )
  const saved = JSON.parse(row.aur_customer_data)
  if (saved.recordType !== 'BrokerGroupQuote' || !Array.isArray(saved.quote?.categories))
    throw new Error('The broker plan selections are missing from this saved inquiry.')
  const etag = row['@odata.etag'] ?? response.headers.get('ETag')
  if (!etag)
    throw new Error('Dataverse did not return the quote version. Refresh the quote and try again.')
  const product = await getHealthProduct()
  if (row._aur_product_value?.toLowerCase() !== product.id.toLowerCase())
    throw new Error('This inquiry is not linked to the Health Insurance product.')
  const { plan, plans, pricing } = await resolveQuotePlans(saved.quote as BrokerQuote, product.id)
  const storedAmount = saved.premium?.networkAdjustmentAmount ??
    saved.pricingBreakdown?.networkAdjustmentAmount ?? saved.quote.dataverseDetails?.networkAdjustmentPremium
  const amount = typeof storedAmount === 'number' && Number.isFinite(storedAmount) && storedAmount >= 0
    ? storedAmount
    : brokerNetworkAdjustmentAmount
  const premium = inquiryPremium(pricing, product.premium, amount)
  const details = { plans, networkAdjustmentPremium: amount }
  await portalRequest('PATCH', path, {
    'aur_plan@odata.bind': `/aur_plans(${plan.id})`,
    aur_customer_data: JSON.stringify({
      ...saved,
      aiSnapshot: buildBrokerAiSnapshot(saved.quote as BrokerQuote),
      plan: { id: plan.id, name: plan.name, vat: premium.vatPercent },
      selectedPlans: plans,
      currency: saved.currency ?? 'AED',
      applicant: saved.applicant ?? {
        fullName: saved.quote.contact.name,
        email: saved.quote.contact.email,
        mobile: saved.quote.contact.phone,
        insured: false,
      },
      members: saved.members ?? inquiryMembers(saved.quote as BrokerQuote),
      premium: { ...premium, ...saved.premium, networkAdjustmentPercent: brokerNetworkAdjustmentPercent, networkAdjustmentAmount: amount },
      pricingBreakdown: { ...saved.pricingBreakdown, networkAdjustmentPercent: brokerNetworkAdjustmentPercent, networkAdjustmentAmount: amount },
      quote: { ...saved.quote, dataverseDetails: details },
    }),
  }, etag)
  return verifySavedQuote(id, plans)
}

export async function loadBrokerDataverseQuotes(): Promise<BrokerQuote[]> {
  const product = await getHealthProduct()
  let path: string | undefined = `/_api/aur_quoteses?$select=aur_quotesid,aur_customer_data&$filter=${encodeURIComponent(`_aur_product_value eq ${product.id}`)}&$orderby=createdon desc`
  const quotes: BrokerQuote[] = []
  const seen = new Set<string>()
  while (path) {
    if (seen.has(path)) throw new Error('Dataverse returned a repeated page of quotes.')
    seen.add(path)
    const result: { data: { value: { aur_quotesid: string; aur_customer_data?: string }[]; '@odata.nextLink'?: string }; response: Response } = await portalRequest('GET', path)
    const data = result.data
    for (const row of data.value) {
      try {
        const saved = JSON.parse(row.aur_customer_data ?? '')
        if (saved.recordType !== 'BrokerGroupQuote' || !saved.quote?.id || !Array.isArray(saved.quote.categories)) continue
        quotes.push({ ...(restoreDates(saved.quote) as BrokerQuote), dataverseId: guid(row.aur_quotesid) })
      } catch { /* Other inquiry schemas are not broker quotes. */ }
    }
    const next: string | undefined = data['@odata.nextLink']
    if (!next) break
    const url: URL = new URL(next, window.location.origin)
    if (url.origin !== window.location.origin || !url.pathname.startsWith('/_api/'))
      throw new Error('Dataverse returned an unsupported quote continuation URL.')
    path = url.pathname + url.search
  }
  return quotes
}
