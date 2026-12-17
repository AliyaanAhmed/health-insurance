// In-memory contract checks; no real portal requests or customer records.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'
import ts from 'typescript'
import { webcrypto } from 'node:crypto'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const id = '11111111-1111-4111-8111-111111111111'
const productId = '22222222-2222-4222-8222-222222222222'
const contactId = '33333333-3333-4333-8333-333333333333'
const plans = new Map()
let stored
let corruptLookup = false
let rejectQuote = false
let planCreates = 0
let lastPatchEtag
const individualPlan = '44444444-4444-4444-8444-444444444444'
const context = vm.createContext({
  console, Date, Map, Set, URL, Headers, Response, AbortSignal, crypto: webcrypto,
  window: { location: { origin: 'https://example.powerappsportals.com' } },
  DOMParser: class { parseFromString() { return { querySelector: () => ({ value: 'token' }) } } },
  fetch: async (path, options = {}) => {
    if (path === '/_layout/tokenhtml') return new Response('<input>')
    assert.equal(options.headers.get('__RequestVerificationToken'), 'token')
    const method = options.method ?? 'GET'
    const body = options.body ? JSON.parse(options.body) : null
    if (path.startsWith('/_api/aur_productses?'))
      return Response.json({ value: [{ aur_productsid: productId, aur_name: 'Health Insurance', aur_premium: 1 }] })
    if (path.startsWith('/_api/contacts?')) return Response.json({ value: [{ contactid: contactId }] })
    if (path.startsWith('/_api/aur_plans?')) {
      const filter = new URL(path, 'https://example.com').searchParams.get('$filter')
      assert.ok(filter.includes(`_aur_product_value eq ${productId}`))
      return Response.json({ value: [...plans.values()].filter((plan) => filter.includes(`aur_name eq '${plan.aur_name}'`)) })
    }
    if (path === '/_api/aur_plans' && method === 'POST') {
      assert.equal(body['aur_product@odata.bind'], `/aur_productses(${productId})`)
      assert.ok(['Plan1 GN+', 'Plan3 RN2'].includes(body.aur_name))
      plans.set(body.aur_planid, body)
      planCreates++
      return new Response(null, { status: 204 })
    }
    if (path.startsWith('/_api/aur_quoteses?'))
      return Response.json({ value: stored ? [{ ...stored }] : [] })
    if (path.startsWith('/_api/aur_quoteses') && ['POST', 'PATCH'].includes(method)) {
      if (rejectQuote) return Response.json({ error: { message: 'Denied' } }, { status: 403 })
      if (method === 'PATCH') lastPatchEtag = options.headers.get('If-Match')
      stored = { ...stored, ...body }
      return new Response(null, { status: 204 })
    }
    if (path.startsWith('/_api/aur_quoteses(')) {
      const planId = stored['aur_plan@odata.bind'].match(/\(([^)]+)\)/)[1]
      return Response.json({ ...stored, _aur_plan_value: corruptLookup ? contactId : planId,
        _aur_product_value: productId, '@odata.etag': 'W/"42"',
        aur_plan: { aur_name: plans.get(planId).aur_name } })
    }
    throw new Error(`Unexpected request: ${path}`)
  },
})
const cache = new Map()
function load(path) {
  const absolute = resolve(root, path)
  if (cache.has(absolute)) return cache.get(absolute).exports
  const module = { exports: {} }
  cache.set(absolute, module)
  const js = ts.transpileModule(readFileSync(absolute, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2023 },
  }).outputText
  const require = (name) => load(resolve(dirname(absolute), name + '.ts'))
  vm.runInContext(`(function(require,module,exports){${js}\n})`, context)(require, module, module.exports)
  return module.exports
}
const api = load('src/features/broker-portal/services/brokerQuoteDataverse.ts')
const quote = {
  id: 'BROKER-1', company: 'Contract check', categories: [
    { letter: 'A', planId: 'nc-gnplus' }, { letter: 'B', planId: 'nc-rn2' },
  ], contact: { email: 'test@example.com', name: 'Test Contact', phone: '' },
  attachments: [{ name: 'original.csv', size: '2 KB' }],
  census: [{ id: 'member-1', name: 'Test Member', dob: '1990-01-01', relation: 'Employee' }],
  createdAt: new Date('2026-12-17T00:00:00Z'),
  pricing: { premium: 1000, icpFee: 50, vat: 52.5, total: 1102.5, monthly: 91.875 },
  planSnapshot: { finalized: [{ provider: 'Nextcare', name: 'Plan1 GN+' }] },
}
const details = await api.saveBrokerQuoteToDataverse(quote, id)
assert.equal(planCreates, 2)
assert.equal(details.plans[0].name, 'Plan1 GN+')
assert.equal(details.plans[1].name, 'Plan3 RN2')
assert.equal(details.networkAdjustmentPremium, 120)
assert.equal(JSON.parse(stored.aur_customer_data).premium.networkAdjustmentAmount, 120)
assert.equal(JSON.parse(stored.aur_customer_data).plan.name, 'Plan1 GN+')
const customerPayload = JSON.parse(stored.aur_customer_data)
assert.equal(customerPayload.members[0].fullName, 'Test Member')
assert.equal(customerPayload.members[0].dateOfBirth, '1990-01-01')
assert.equal(customerPayload.applicant.insured, false)
// Optional consumer source validates the real underwriting parser without modifying that project.
if (process.argv[2]) {
  const consumer = load(resolve(process.argv[2]))
  const parsed = consumer.parseHealthCustomerData(stored.aur_customer_data)
  assert.ok(parsed, 'Underwriting must accept broker group payloads')
  assert.equal(parsed.premium.networkAdjustmentAmount, 120)
  assert.notEqual(consumer.healthMoney(parsed.premium.networkAdjustmentAmount, parsed.currency), 'Not provided')
  console.log('Actual underwriting parser accepted the broker JSON and formatted Network Adjustment Amount.')
}
assert.equal(stored.aur_total_amount_charge, Math.round(quote.pricing.total))
assert.equal(JSON.parse(stored.aur_customer_data).quote.attachments[0].name, 'original.csv')
await api.saveBrokerQuoteToDataverse(quote, id)
assert.equal(planCreates, 2, 'Named plans must be reused on retry')
const reopened = await api.loadBrokerDataverseQuotes()
assert.equal(reopened[0].dataverseDetails.plans[0].name, 'Plan1 GN+')
assert.equal(reopened[0].createdAt.toISOString(), quote.createdAt.toISOString())
const oldInquiry = JSON.parse(stored.aur_customer_data)
delete oldInquiry.premium
delete oldInquiry.members
delete oldInquiry.applicant
oldInquiry.plan = { id: individualPlan, name: 'Individual Plan' }
oldInquiry.pricingBreakdown.networkAdjustmentAmount = 135
oldInquiry.underwritingNotes = 'Existing underwriting notes'
plans.set(individualPlan, { aur_planid: individualPlan, aur_name: 'Individual Plan' })
stored.aur_customer_data = JSON.stringify(oldInquiry)
stored['aur_plan@odata.bind'] = `/aur_plans(${individualPlan})`
const repaired = await api.syncBrokerInquiryDetails(id)
assert.equal(repaired.plans[0].name, 'Plan1 GN+')
assert.equal(lastPatchEtag, 'W/"42"')
assert.equal(planCreates, 2, 'Repair should reuse matching plans under the product')
const repairedInquiry = JSON.parse(stored.aur_customer_data)
assert.equal(repairedInquiry.plan.name, 'Plan1 GN+')
assert.equal(repairedInquiry.premium.networkAdjustmentAmount, 135)
assert.equal(repairedInquiry.members[0].fullName, 'Test Member')
assert.equal(repairedInquiry.underwritingNotes, 'Existing underwriting notes')
assert.notEqual(stored['aur_plan@odata.bind'], `/aur_plans(${individualPlan})`)
assert.equal(stored.aur_total_amount_charge, Math.round(quote.pricing.total))
corruptLookup = true
await assert.rejects(() => api.saveBrokerQuoteToDataverse(quote, id), /could not be verified/)
corruptLookup = false
stored = undefined
rejectQuote = true
await assert.rejects(() => api.saveBrokerQuoteToDataverse(quote, id), /403/)
console.log('Broker submission contracts passed: named plan creation/reuse, quote lookup verification, preserved pricing/attachments, reopening and failure handling.')
