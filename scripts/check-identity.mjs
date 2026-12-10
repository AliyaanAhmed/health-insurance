// Contract checks run entirely in memory; no portal calls or customer records.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, resolve, extname } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'
import ts from 'typescript'
import { webcrypto } from 'node:crypto'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const calls = []
const contactId = '11111111-1111-4111-8111-111111111111'
const context = vm.createContext({
  console,
  Date,
  Intl,
  URL,
  URLSearchParams,
  AbortSignal,
  Response,
  File,
  crypto: webcrypto,
  window: { location: { origin: 'https://test.powerappsportals.com' } },
  DOMParser: class {
    parseFromString() {
      return { querySelector: () => ({ value: 'test-token' }) }
    }
  },
  FileReader: class {
    readAsDataURL() {
      this.result = 'data:application/pdf;base64,dGVzdA=='
      this.onload()
    }
  },
  fetch: async (path, options = {}) => {
    calls.push({ path, options })
    if (path === '/_layout/tokenhtml') return new Response('<input>')
    if (path.includes('a0fa801e'))
      return Response.json({
        response: 'Emirates ID\nName: Test Person\nDate of Birth: 11/08/2000\nSex: Male',
      })
    if (path.includes('a7705574'))
      return Response.json({ Successful: 'Documents Uploaded Successfully' })
    if (path.startsWith('/_api/contacts?'))
      return Response.json({ value: [{ contactid: contactId }] })
    if (options.method === 'POST' || options.method === 'PATCH')
      return new Response(null, { status: 204 })
    throw new Error('Unexpected mock request: ' + path)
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
  const localRequire = (name) => {
    if (/\.(webp|png)$/.test(name)) return name
    if (!name.startsWith('.')) throw new Error('Unexpected import: ' + name)
    return load(resolve(dirname(absolute), name + (extname(name) ? '' : '.ts')))
  }
  vm.runInContext(`(function(require,module,exports){${js}\n})`, context, { filename: absolute })(
    localRequire,
    module,
    module.exports,
  )
  return module.exports
}
const health = load('src/features/health/model/healthInquiry.ts')
const identity = load('src/features/health/model/identity.ts')
const pricing = load('src/features/health/model/healthPricing.ts')
const api = load('src/features/health/services/powerPagesApi.ts')
const plain = (value) => JSON.parse(JSON.stringify(value))
const idText =
  'United Arab Emirates\nIdentity Card\nName: Test Person\nDate of Birth: 11/08/2000\nNationality: Pakistan\nSex: Male'
assert.deepEqual(plain(identity.parseIdentityText(idText)), {
  nationalityCode: 'PK',
  person: { fullName: 'Test Person', dateOfBirth: '2000-08-11' },
})
assert.equal(
  identity.parseIdentityText(idText.replace('11/08/2000', '11-AUG-2000').replace('Male', 'F'))
    .person.dateOfBirth,
  '2000-08-11',
)
const bilingual =
  'Resident Identity Card\nالاسم: اسم عربي\nName: Test Person\nDate of Birth : 08/09/1996\nتاريخ الميلاد:\nالجنسية: باكستان\nNationality: Pakistan\nتاريخ الاصدار / Issuing Date 23/03/2026 تاريخ الانتهاء / Expiry Date 22/03/2028\nالجنس: ذكر\nSex: M\n08/09\nالتوقيع / Signature'
assert.deepEqual(plain(identity.parseIdentityText(bilingual)), {
  nationalityCode: 'PK',
  person: { fullName: 'Test Person', dateOfBirth: '1996-09-08' },
})
assert.deepEqual(
  plain(
    identity.parseIdentityText(
      'Resident Identity Card\nالاسم: اسم عربي\nتاريخ الميلاد: 08/09/1996\nSex: M\nNationality: Pakistan',
    ),
  ),
  { nationalityCode: 'PK', person: {} },
)
assert.equal(
  identity.parseIdentityText(
    'Resident Identity Card\nDate of Birth:\nتاريخ الميلاد:\nIssuing Date 23/03/2026',
  ).person.dateOfBirth,
  undefined,
)
assert.equal(
  identity.parseIdentityText('Emirates ID\nName: Test Person\nExpiry Date: 11/08/2030').person
    .dateOfBirth,
  undefined,
)
assert.throws(
  () => identity.parseIdentityText('UAE Vehicle License\nOwner: Test'),
  /different document/,
)
assert.throws(() => identity.parseIdentityText('unrelated text'), /could not be identified/)

let draft = health.createDraft('self_and_dependents')
draft.entryMethod = 'emirates-id'
draft.visaType = 'employee'
draft.visaEmirate = 'Abu Dhabi'
draft.visaStatus = 'new'
draft.nationalityCode = 'PK'
assert.equal(
  identity.applyIdentity({ ...draft, nationalityCode: '' }, 'applicant', identity.parseIdentityText(bilingual)).nationalityCode,
  'PK',
)
for (const nationality of ['', 'Unrecognized country']) {
  assert.equal(
    identity.applyIdentity(draft, 'applicant', identity.parseIdentityText(`Resident Identity Card\nNationality: ${nationality}`)).nationalityCode,
    'PK',
  )
}
assert.equal(identity.parseIdentityText('Resident Identity Card\nNationality:\n pakistan ').nationalityCode, 'PK')
assert.equal(identity.parseIdentityText('Resident Identity Card\nNationality: AE').nationalityCode, 'AE')
assert.equal(
  identity.applyIdentity({ ...draft, nationalityCode: 'AE' }, 'spouse', identity.parseIdentityText(bilingual)).nationalityCode,
  'AE',
)
draft.applicant = {
  fullName: 'Test Person',
  dateOfBirth: '2000-08-11',
  gender: 'male',
  maritalStatus: 'Married',
  salaryBand: 'above_4000',
  email: 'test@example.com',
  mobile: '501234567',
}
draft.members = [
  { id: 'spouse', relationship: 'spouse', fullName: '', dateOfBirth: '', gender: '', saved: false },
  { id: 'child', relationship: 'child', fullName: '', dateOfBirth: '', gender: '', saved: false },
  { id: 'parent', relationship: 'parent', fullName: '', dateOfBirth: '', gender: '', saved: false },
]
const file = new File(['test'], 'test-id.pdf', { type: 'application/pdf' })
draft.identityFiles = { applicant: file }
assert.equal(identity.missingIdentityRoles(draft), 'Spouce, Children, Parents')
assert.equal(identity.missingIdentityRoles({ ...draft, entryMethod: 'manual' }), 'No File Attached')
draft = identity.applyIdentity(draft, 'spouse', identity.parseIdentityText(idText))
assert.equal(draft.members[0].saved, false)
assert.equal(draft.members[0].gender, '')
assert.equal(draft.members[1].saved, false)
// User enters gender and saves the prefilled dependent before pricing.
draft.members[0] = { ...draft.members[0], gender: 'female', saved: true }
assert.equal(identity.identityPeople(health.createDraft('self')).length, 1)
assert.equal(
  identity.identityPeople({ ...draft, coverageTarget: 'dependents_only' })[0].role,
  'Applicant',
)

draft.members = [draft.members[0]]
draft.tpaNetwork = 2
const catalog = {
  product: { id: '22222222-2222-4222-8222-222222222222', name: 'Health Insurance', premium: 1 },
  plans: [{ id: '33333333-3333-4333-8333-333333333333', name: 'Individual Plan', vat: 5 }],
  rates: [
    {
      id: 'rate',
      name: 'Abu Dhabi',
      emirate: 'Abu Dhabi',
      minimumAge: 0,
      maximumAge: 100,
      referencePremium: 1000,
    },
  ],
}
const data = pricing.buildCustomerData(draft, catalog, catalog.plans[0])
assert.equal(data.premium.grossPremium, 2200)
assert.equal(data.premium.totalAmountCharge, 2310)
assert.equal(data.missingIdentityRoles, 'Spouce')
assert.equal(JSON.stringify(data).includes('contentBytes'), false)
assert.equal(data.identityDocuments[0].fileName, 'test-id.pdf')

await api.extractEmiratesFile(file)
const extraction = calls.find((c) => c.path.includes('a0fa801e'))
assert.equal(extraction.options.credentials, 'same-origin')
assert.equal(extraction.options.headers.__RequestVerificationToken, 'test-token')
const event = JSON.parse(extraction.options.body.get('eventData'))
assert.deepEqual(event, { 'File Content': { name: 'test-id.pdf', contentBytes: 'dGVzdA==' } })
await api.uploadEmiratesFile(contactId, file)
const upload = calls.find((c) => c.path.includes('a7705574'))
assert.equal(JSON.parse(upload.options.body.get('eventData')).recordId, contactId)

await api.submitHealthRequest(
  data,
  {
    signature: JSON.stringify(data),
    quoteId: '44444444-4444-4444-8444-444444444444',
    quoteAttempted: false,
  },
  () => {},
)
const quotePost = calls.find((c) => c.path === '/_api/aur_quoteses' && c.options.method === 'POST')
const quote = JSON.parse(quotePost.options.body)
assert.equal(quote.aur_file_uploaded, 'Spouce')
assert.equal(quote.aur_tpa_network, 2)
assert.equal(quote.statuscode, 751820006)
assert.equal(
  JSON.parse(calls.find((c) => c.options.method === 'PATCH').options.body).statuscode,
  751820007,
)
console.log(
  'Identity parsing, missing-role tracking, pricing and portal payload checks passed. No network calls made.',
)
