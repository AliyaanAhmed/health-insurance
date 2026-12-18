import * as React from 'react'
import { portalAccountUrl, readPortalBrokerUser, isDemoBrokerAuth } from '../features/access/powerPagesSession'
import { calculatePricing } from '../model/pricing'
import { buildQuotePlans, calculateQuotePricing, hasFinalizedMedicalPlans } from '../model/quotePlans'
import { addDays, today, translator } from '../lib/formatters'
import { loadBrokerDataverseQuotes, saveBrokerQuoteToDataverse } from '../services/brokerQuoteDataverse'
import type { SavedBrokerDetails } from '../services/brokerQuoteDataverse'
import type { BrokerLanguage, BrokerRole, DemoView, PricingDraft, QuoteDraft } from '../model/types'
import {
  createDemoMessages,
  createDemoQuotes,
  demoBroker,
  demoNotifications,
} from '../data/demoQuotes'
import {
  readLocalBrokerSnapshot,
  readRemoteBrokerSnapshot,
  writeLocalBrokerSnapshot,
  writeRemoteBrokerSnapshot,
} from './brokerPersistence'
import type { BrokerSnapshot } from './brokerPersistence'
export const aiFeatureOptions = [
  { id: 'census', label: 'Census column mapping, fixes and summary' },
  { id: 'plans', label: 'Plan recommendations and comparison summary' },
  { id: 'pricing', label: 'Benefits & pricing suggestions' },
  { id: 'review', label: 'Review summary and pre-submission check' },
  { id: 'quote', label: 'Quote summary, thread summary and drafted emails' },
  { id: 'maf', label: 'MAF progress, reminders, disclosures and data checks' },
]
type DemoQuote = ReturnType<typeof createDemoQuotes>[number]
type FixtureMaf = NonNullable<DemoQuote['maf']>
export type MafMember = Omit<
  FixtureMaf['members'][number],
  'age' | 'status' | 'correction' | 'prior'
> & {
  age?: number
  status: string
  selected?: boolean
  correction: string | null
  prior: { insured: boolean; insurer?: string; end?: string } | null
  onBehalf?: boolean
  paper?: boolean
}
export type MafRecord = Omit<FixtureMaf, 'members' | 'reminders' | 'policyStart'> & {
  members: MafMember[]
  reminders: FixtureMaf['reminders'] | null
  policyStart?: Date
}
export type BrokerQuote = Omit<
  DemoQuote,
  | 'maf'
  | 'address'
  | 'attachments'
  | 'startDate'
  | 'endDate'
  | 'commissionPct'
  | 'generatedAt'
  | 'validUntil'
> &
  Pick<QuoteDraft, 'startDate' | 'endDate' | 'commissionPct'> & {
    address: string | { line: string; area: string; emirate: string; poBox: string }
    maf?: MafRecord | null
    archived?: boolean
    maxStep?: number
    dependantContribution?: QuoteDraft['dependantContribution']
    generatedAt?: Date | null
    validUntil?: Date | null
    attachments: { name: string; size: string; type?: string }[]
    pricing: ReturnType<typeof calculatePricing> | null
    dataverseId?: string
    dataverseDetails?: SavedBrokerDetails
  } & Partial<Pick<QuoteDraft, 'licenceExpiry' | 'website' | 'regEmirate' | 'totalEmployees' |
    'eligibleEmployees' | 'lines' | 'previousPolicyEnd' | 'censusFile' | 'censusValidationStarted' |
    'declaration' | 'lifeOption' | 'uploadedPlans' | 'planSnapshot' | 'aiSettings'>>
type QuoteInput = Omit<
  BrokerQuote,
  'id' | 'seq' | 'pricing' | 'status' | 'version' | 'createdAt' | 'updatedAt' | 'attachments'
> &
  Partial<Pick<BrokerQuote, 'id' | 'status' | 'version' | 'createdAt' | 'attachments'>>
type ThreadMessage = {
  id: string
  at: Date
  author: string
  text: string
  event?: boolean
  premium?: { old: number; new: number | null } | null
  attachment?: string | null
}
type AuditInput = { actor?: string; role?: string; action: string; quoteId?: string; ai?: boolean }
type AuditEntry = AuditInput & { id: string; at: Date | null; actor: string; role: string }
export type AssistantContext = {
  page: string
  draft?: PricingDraft
  pricing?: BrokerQuote['pricing']
  quoteId?: string
}
export type MafLogInput = string | { actor?: string; action: string; kind?: string }

const BrokerContext = React.createContext<ReturnType<typeof useBrokerState> | null>(null)
function normalizeQuote(quote: Omit<BrokerQuote, 'pricing'> & { pricing?: BrokerQuote['pricing'] }, refresh = false): BrokerQuote {
  const complete = hasFinalizedMedicalPlans(quote.categories)
  const pricing = complete && !refresh && quote.pricing && quote.pricing.premium > 0
    ? quote.pricing
    : calculateQuotePricing(quote)
  const planSnapshot = refresh || !quote.planSnapshot
    ? buildQuotePlans(quote, pricing)
    : quote.planSnapshot
  return { ...quote, pricing, planSnapshot }
}
function nextQuoteNumber(e: readonly BrokerQuote[]) {
  const t = Math.max(...e.map((s) => s.seq)) + 1
  const r = today()
  const a = `${String(r.getMonth() + 1).padStart(2, '0')}${String(r.getFullYear()).slice(2)}`
  return {
    seq: t,
    id: `OR-SME-${demoBroker.channelCode}-${a}-${demoBroker.distributorNo}-${String(t).padStart(6, '0')}`,
  }
}
function useBrokerState() {
  const [portalUser] = React.useState(() => isDemoBrokerAuth ? null : readPortalBrokerUser())
  const [userKey, setUserKey] = React.useState(() => {
    if (!isDemoBrokerAuth) return portalUser ? `portal:${portalUser.username.toLowerCase()}` : ''
    try {
      return window.sessionStorage.getItem('insureai-broker-user') || demoBroker.email
    } catch {
      return demoBroker.email
    }
  })
  const [cachedSnapshot] = React.useState(() => userKey ? readLocalBrokerSnapshot(userKey) : null)
  const cachedState = cachedSnapshot?.state
  const [persistedUserKey, setPersistedUserKey] = React.useState<string | null>(null)
  const [quoteStorageError, setQuoteStorageError] = React.useState('')
  const [demoSignedIn, setSignedIn] = React.useState(() => {
    if (!isDemoBrokerAuth) return false
    try {
      return window.sessionStorage.getItem('insureai-broker-session') === 'active'
    } catch {
      return false
    }
  })
  const signedIn = isDemoBrokerAuth ? demoSignedIn : !!portalUser
  const signOut = React.useCallback(() => {
    if (isDemoBrokerAuth) setSignedIn(false)
    else window.location.assign(portalAccountUrl('/Account/Login/LogOff'))
  }, [])
  React.useEffect(() => {
    if (!isDemoBrokerAuth) return
    try {
      if (signedIn) window.sessionStorage.setItem('insureai-broker-session', 'active')
      else window.sessionStorage.removeItem('insureai-broker-session')
    } catch {
      // Keep the in-memory demo session if browser storage is unavailable.
    }
  }, [signedIn])
  const [quotes, setQuotes] = React.useState(() =>
    cachedState?.quotes
      ? (cachedState.quotes as BrokerQuote[]).map((quote) => normalizeQuote(quote))
      : createDemoQuotes().map((quote) => normalizeQuote(quote)),
  )
  const quotesRef = React.useRef(quotes)
  const replaceQuotes = React.useCallback((B: React.SetStateAction<BrokerQuote[]>) => {
    setQuotes((H) => {
      const K = typeof B == 'function' ? B(H) : B
      quotesRef.current = K
      return K
    })
  }, [])
  const [messages, setMessages] = React.useState<Record<string, ThreadMessage[]>>(() => {
    if (cachedState?.messages) return cachedState.messages as Record<string, ThreadMessage[]>
    const B = quotes.find((H) => H.seq === 3)
    return B ? { [B.id]: createDemoMessages(B) } : {}
  })
  const [viewState, setViewState] = React.useState<DemoView>('normal')
  const [notifications, setNotifications] = React.useState(
    (cachedState?.notifications as typeof demoNotifications | undefined) ?? demoNotifications,
  )
  const [role, setRole] = React.useState<BrokerRole>(
    (cachedState?.role as BrokerRole | undefined) ?? 'broker',
  )
  const [lang, setLang] = React.useState<BrokerLanguage>(
    (cachedState?.lang as BrokerLanguage | undefined) ?? 'en',
  )
  const translate = React.useMemo(() => translator(lang), [lang])
  const [aiPrefs, setAiPrefs] = React.useState(
    cachedState?.aiPrefs ?? Object.fromEntries(aiFeatureOptions.map((B) => [B.id, true])),
  )
  const [assistantOpen, setAssistantOpen] = React.useState(false)
  const [assistantCtx, setAssistantCtx] = React.useState<AssistantContext>({ page: 'dashboard' })
  const [audit, setAudit] = React.useState<AuditEntry[]>(() => {
    if (cachedState?.audit) return cachedState.audit as AuditEntry[]
    const B = quotes.find((H) => H.seq === 2)
    if (!B?.maf) return []
    return B.maf.log.map((H, K) => ({
      id: `a${K}`,
      at: H.at,
      actor: H.actor,
      role: H.actor === 'System' ? 'system' : H.kind === 'send' ? 'broker' : 'member',
      action: H.action,
      quoteId: B.id,
      ai: false,
    }))
  })
  const applySnapshot = React.useCallback((snapshot: BrokerSnapshot | null) => {
    const state = snapshot?.state
    const restoredQuotes = state?.quotes
      ? (state.quotes as BrokerQuote[]).map((quote) => normalizeQuote(quote))
      : createDemoQuotes().map((quote) => normalizeQuote(quote))
    quotesRef.current = restoredQuotes
    setQuotes(restoredQuotes)
    const sampleQuote = restoredQuotes.find((quote) => quote.seq === 3)
    setMessages(
      (state?.messages as Record<string, ThreadMessage[]> | undefined) ??
        (sampleQuote ? { [sampleQuote.id]: createDemoMessages(sampleQuote) } : {}),
    )
    setAudit((state?.audit as AuditEntry[] | undefined) ?? [])
    setNotifications((state?.notifications as typeof demoNotifications | undefined) ?? demoNotifications)
    setRole((state?.role as BrokerRole | undefined) ?? 'broker')
    setLang((state?.lang as BrokerLanguage | undefined) ?? 'en')
    setAiPrefs(state?.aiPrefs ?? Object.fromEntries(aiFeatureOptions.map((option) => [option.id, true])))
  }, [])
  const setBrokerUser = React.useCallback(
    (email: string) => {
      if (!isDemoBrokerAuth) return
      const nextUserKey = email.trim().toLowerCase()
      if (!nextUserKey) return
      try {
        window.sessionStorage.setItem('insureai-broker-user', nextUserKey)
      } catch {
        // Keep the selected account in memory when browser storage is unavailable.
      }
      if (nextUserKey === userKey) return
      setPersistedUserKey(null)
      setUserKey(nextUserKey)
      applySnapshot(readLocalBrokerSnapshot(nextUserKey))
    },
    [applySnapshot, userKey],
  )
  React.useEffect(() => {
    if (!userKey) return
    let active = true
    setPersistedUserKey(null)
    const localSnapshot = readLocalBrokerSnapshot(userKey)
    if (localSnapshot) applySnapshot(localSnapshot)
    if (!isDemoBrokerAuth) {
      setQuoteStorageError('')
      void loadBrokerDataverseQuotes().then((remote) => {
        if (!active) return
        replaceQuotes((local) => [
          ...remote.map((quote) => normalizeQuote(quote)),
          ...local.filter((quote) => !remote.some((saved) => saved.id === quote.id)),
        ])
      }).catch((error) => {
        if (active) setQuoteStorageError(error instanceof Error ? error.message : 'Saved quotes could not be loaded from Dataverse. Refresh to retry.')
      }).finally(() => { if (active) setPersistedUserKey(userKey) })
      return () => { active = false }
    }
    void readRemoteBrokerSnapshot(userKey).then((remoteSnapshot) => {
      if (!active) return
      const useRemote =
        remoteSnapshot &&
        (!localSnapshot || Date.parse(remoteSnapshot.savedAt) > Date.parse(localSnapshot.savedAt))
      if (useRemote) {
        applySnapshot(remoteSnapshot)
      }
      setPersistedUserKey(userKey)
    })
    return () => {
      active = false
    }
  }, [applySnapshot, replaceQuotes, userKey])
  React.useEffect(() => {
    if (persistedUserKey !== userKey) return
    const snapshot = {
      savedAt: new Date().toISOString(),
      state: { quotes, messages, audit, notifications, role, lang, aiPrefs },
    }
    writeLocalBrokerSnapshot(userKey, snapshot)
    if (!isDemoBrokerAuth) return
    const timeout = window.setTimeout(() => {
      void writeRemoteBrokerSnapshot(userKey, snapshot)
    }, 200)
    return () => window.clearTimeout(timeout)
  }, [persistedUserKey, userKey, quotes, messages, audit, notifications, role, lang, aiPrefs])
  const logAudit = React.useCallback((B: AuditInput) => {
    setAudit((H) => [
      {
        id: `a${Date.now()}${Math.random()}`,
        at: new Date(),
        actor: B.actor ?? demoBroker.name,
        role: B.role ?? 'broker',
        ai: false,
        ...B,
      },
      ...H,
    ])
  }, [])
  const updateMaf = React.useCallback(
    (B: string, H: (maf: MafRecord) => MafRecord, K?: MafLogInput) => {
      const de = quotesRef.current
      const T = de.find((he) => he.id === B)
      if (!(T != null && T.maf)) return
      const D = H(T.maf)
      const q = D.members.filter((he) => ['submitted', 'needs_review'].includes(he.status)).length
      let g = T.status
      if (['maf_sent', 'maf_in_progress', 'maf_completed'].includes(T.status)) {
        g =
          q === D.members.length
            ? 'maf_completed'
            : q > 0 || D.members.some((he) => ['opened', 'in_progress'].includes(he.status))
              ? 'maf_in_progress'
              : 'maf_sent'
      }
      if (D.submittedToUw) {
        g = 'final_review'
      }
      const L = K
        ? [
            {
              id: `l${Date.now()}`,
              at: new Date(),
              actor: (typeof K === 'string' ? undefined : K.actor) ?? demoBroker.name,
              action: typeof K === 'string' ? K : K.action,
              kind: (typeof K === 'string' ? undefined : K.kind) ?? 'action',
            },
          ]
        : []
      const J = de.map((he) =>
        he.id === B
          ? { ...he, status: g, updatedAt: new Date(), maf: { ...D, log: [...L, ...D.log] } }
          : he,
      )
      replaceQuotes(J)
    },
    [replaceQuotes],
  )
  const sendMaf = React.useCallback(
    (
      B: string,
      H: Omit<MafRecord, 'sentAt' | 'minCompletion' | 'submittedToUw' | 'members' | 'log'>,
      K: MafMember[],
    ) => {
      const de = quotesRef.current
      const T = new Date()
      const D = de.map((q) =>
        q.id === B
          ? {
              ...q,
              status: 'maf_sent',
              updatedAt: T,
              maf: {
                ...H,
                sentAt: T,
                minCompletion: 100,
                submittedToUw: false,
                members: K.map((g) => ({
                  ...g,
                  status:
                    g.selected && (g.email || g.mobile || H.channel === 'Broker fills on behalf')
                      ? 'sent'
                      : 'not_sent',
                  sentOn: g.selected ? T : null,
                  lastActivity: g.selected ? T : null,
                  channel: g.selected ? H.channel : '—',
                })),
                log: [
                  {
                    id: `l${Date.now()}`,
                    at: T,
                    actor: demoBroker.name,
                    action: `MAF sent to ${K.filter((g) => g.selected).length} members by ${H.channel.toLowerCase()}`,
                    kind: 'send',
                  },
                ],
              },
            }
          : q,
      )
      replaceQuotes(D)
    },
    [replaceQuotes],
  )
  const getQuote = React.useCallback((B?: string) => quotes.find((H) => H.id === B), [quotes])
  const saveQuote = React.useCallback((B: QuoteInput) => {
    const H = quotesRef.current
    const K = B.id && H.find((D) => D.id === B.id)
    let de: BrokerQuote
    let T: BrokerQuote[]
    if (K) {
      de = normalizeQuote({ ...K, ...B, updatedAt: new Date() }, true)
      T = H.map((D) => (D.id === B.id ? de : D))
    } else {
      const { seq, id } = nextQuoteNumber(H)
      de = normalizeQuote({
        status: 'draft',
        version: 1,
        createdAt: new Date(),
        attachments: [],
        ...B,
        id,
        seq,
        updatedAt: new Date(),
      }, true)
      T = [de, ...H]
    }
    quotesRef.current = T
    replaceQuotes(T)
    return de
  }, [])
  const submissionsInFlight = React.useRef(new Set<string>())
  const submitQuote = React.useCallback(async (B: string, H: Partial<BrokerQuote> = {}) => {
    if (submissionsInFlight.current.has(B)) throw new Error('This quote is already being submitted.')
    submissionsInFlight.current.add(B)
    try {
    const current = quotesRef.current.find((quote) => quote.id === B)
    if (!current) throw new Error('This quote could not be found. Reopen it and try again.')
    const dataverseId = isDemoBrokerAuth ? current.dataverseId : current.dataverseId ?? crypto.randomUUID()
    const prepared = normalizeQuote({
      ...current,
      ...H,
      ...(dataverseId ? { dataverseId } : {}),
      updatedAt: new Date(),
    })
    const preparedQuotes = quotesRef.current.map((quote) => (quote.id === B ? prepared : quote))
    quotesRef.current = preparedQuotes
    replaceQuotes(preparedQuotes)
    if (!isDemoBrokerAuth && dataverseId) {
      if (userKey)
        writeLocalBrokerSnapshot(userKey, {
          savedAt: new Date().toISOString(),
          state: { quotes: preparedQuotes, messages, audit, notifications, role, lang, aiPrefs },
        })
      prepared.dataverseDetails = await saveBrokerQuoteToDataverse(prepared, dataverseId)
    }
    const submitted = normalizeQuote({
      ...prepared,
      status: 'submitted',
      step: 5,
      updatedAt: new Date(),
      generatedAt: prepared.generatedAt ?? new Date(),
      validUntil: addDays(new Date(), 30),
    })
    replaceQuotes((quotes) => quotes.map((quote) => (quote.id === B ? submitted : quote)))
    setMessages((K) => ({
      ...K,
      [B]: [
        ...(K[B] || []),
        {
          id: `ev${Date.now()}`,
          author: 'system',
          event: true,
          text: 'Quote submitted to underwriting',
          at: new Date(),
        },
      ],
    }))
    } finally {
      submissionsInFlight.current.delete(B)
    }
  }, [aiPrefs, audit, lang, messages, notifications, replaceQuotes, role, userKey])
  const updateQuote = React.useCallback((B: string, H: Partial<BrokerQuote>) => {
    replaceQuotes((K) =>
      K.map((de) => (de.id === B ? normalizeQuote({ ...de, ...H, updatedAt: new Date() },
        H.categories !== undefined || H.census !== undefined || H.startDate !== undefined ||
        H.industry !== undefined || H.commissionPct !== undefined || H.lifeOption !== undefined ||
        H.lines !== undefined) : de)),
    )
  }, [])
  const duplicateQuote = React.useCallback((B: string) => {
    const H = quotesRef.current
    const K = H.find((q) => q.id === B)
    if (!K) return undefined
    const { seq: de, id: T } = nextQuoteNumber(H)
    const D = normalizeQuote({
      ...K,
      id: T,
      seq: de,
      company: `${K.company} (copy)`,
      status: 'draft',
      step: 1,
      version: 1,
      dataverseId: undefined,
      dataverseDetails: undefined,
      createdAt: new Date(),
      updatedAt: new Date(),
      generatedAt: null,
      validUntil: null,
    })
    quotesRef.current = [D, ...H]
    replaceQuotes(quotesRef.current)
    return D
  }, [])
  const addMessage = React.useCallback((B: string, H: Omit<ThreadMessage, 'id' | 'at'>) => {
    setMessages((K) => ({
      ...K,
      [B]: [...(K[B] || []), { id: `m${Date.now()}`, at: new Date(), ...H }],
    }))
  }, [])
  const context = React.useMemo(
    () => ({
      broker: portalUser ? { ...demoBroker, name: portalUser.name, email: portalUser.email } : demoBroker,
      activeUserKey: userKey,
      quoteStorageReady: persistedUserKey === userKey,
      quoteStorageError,
      setBrokerUser,
      signedIn: signedIn,
      setSignedIn: setSignedIn,
      signOut,
      quotes: quotes,
      getQuote: getQuote,
      saveQuote: saveQuote,
      submitQuote: submitQuote,
      updateQuote: updateQuote,
      duplicateQuote: duplicateQuote,
      messages: messages,
      addMessage: addMessage,
      viewState: viewState,
      setViewState: setViewState,
      notifications: notifications,
      setNotifications: setNotifications,
      role: role,
      setRole: setRole,
      canSeeMedical: role !== 'assistant',
      lang: lang,
      setLang: setLang,
      t: translate,
      aiPrefs: aiPrefs,
      setAiPrefs: setAiPrefs,
      assistantOpen: assistantOpen,
      setAssistantOpen: setAssistantOpen,
      assistantCtx: assistantCtx,
      setAssistantCtx: setAssistantCtx,
      audit: audit,
      logAudit: logAudit,
      updateMaf: updateMaf,
      sendMaf: sendMaf,
    }),
    [
      signedIn,
      portalUser,
      signOut,
      userKey,
      persistedUserKey,
      quoteStorageError,
      setBrokerUser,
      quotes,
      getQuote,
      saveQuote,
      submitQuote,
      updateQuote,
      duplicateQuote,
      messages,
      addMessage,
      viewState,
      notifications,
      role,
      lang,
      translate,
      aiPrefs,
      assistantOpen,
      assistantCtx,
      audit,
      logAudit,
      updateMaf,
      sendMaf,
    ],
  )
  return context
}

export function BrokerProvider({ children }: React.PropsWithChildren) {
  const value = useBrokerState()
  return <BrokerContext.Provider value={value}>{children}</BrokerContext.Provider>
}

export function useBroker() {
  const context = React.useContext(BrokerContext)
  if (!context) throw new Error('BrokerProvider is required')
  return context
}
