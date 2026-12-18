import { useBroker } from '../../../state/BrokerProvider'
import { DashboardLoader } from '../../../../../components/ui/DashboardLoader'
import { SubmissionOverlay } from '../../../../../components/ui/SubmissionOverlay'
import type { AssistantContext, BrokerQuote } from '../../../state/BrokerProvider'
import type { QuoteCategory, QuoteDraft, UpdateQuoteDraft } from '../../../model/types'
import * as React from 'react'
import { flushSync } from 'react-dom'
import {
  addDays,
  addYears,
  formatAed,
  formatDate,
  formatNumber,
  fromIsoDate,
  relativeTime,
} from '../../../lib/formatters'
import { categoryLetters, demoBroker } from '../../../data/demoQuotes'
import {
  categoryDefaults,
  createBenefits,
  defaultFees,
  formatTpa,
  getPlan,
  pricingFactors,
} from '../../../data/planCatalog'
import { CompanyStep, companyErrors } from './CompanyStep'
import { validateCensus } from '../../../model/census'
import {
  useBlocker,
  useLocation,
  useNavigate,
  useNavigationType,
  useParams,
  useSearchParams,
} from 'react-router-dom'
import { readQuotePrefill } from '../../../model/quotePrefill'
import { useToast } from '../../../components/ui/ToastProvider'
import { calculatePricing } from '../../../model/pricing'
import { calculateQuotePricing, hasFinalizedMedicalPlans } from '../../../model/quotePlans'
import { EmptyState } from '../../../components/ui/Feedback'
import { Button } from '../../../components/ui/Button'
import { CensusStep } from './CensusStep'
import { PlanStep } from './PlanStep'
import type { UploadedPlan } from '../../plans/model/customPlan'
import { PlanComparisonPage } from './components/PlanComparison/PlanComparisonPage'
import { PricingStep } from './PricingStep'
import { ReviewStep } from './ReviewStep'
import { focusReviewField, ReviewChecks } from './components/ReviewWorkspace/ReviewChecks'
import { Breadcrumb } from '../../../components/ui/Navigation'
import {
  OptionCard,
  PageHeading,
  QuoteSummary,
  WizardFooter,
} from '../../../components/ui/PageLayout'
import { ConfirmDialog, Dialog } from '../../../components/ui/Overlay'
import { SearchInput } from '../../../components/ui/Fields'
import { QuoteWizardProgress } from './components/QuoteWizardProgress/QuoteWizardProgress'
import { CensusSidebar } from './components/CensusWorkspace/CensusSidebar'
import { CensusFixes } from './components/CensusWorkspace/CensusFixes'
import censusWorkspaceStyles from './components/CensusWorkspace/styles/census-workspace.css?inline'
import {
  BuildingComplexIcon,
  CalendarDaysIcon,
  LayersIcon,
  SaveIcon,
  ShieldCheckIcon,
  StethoscopeIcon,
  UsersIcon,
  WalletIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from '../../../components/icons'
export function useAssistantContext(e: AssistantContext, t: React.DependencyList) {
  const { setAssistantCtx } = useBroker()
  React.useEffect(() => {
    setAssistantCtx(e)
  }, t)
}
const wizardSteps = [
  'Company Info',
  'Census',
  'Plan Selection',
  'Benefits & Pricing',
  'Review & Submit',
]
function createQuoteDraft(): QuoteDraft {
  const e = addDays(new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1), 0)
  return {
    company: '',
    tradeLicence: '',
    licenceExpiry: null,
    industry: '',
    website: '',
    regEmirate: 'Dubai',
    address: { line: '', area: '', emirate: 'Dubai', poBox: '' },
    contact: { name: '', title: '', email: '', phone: '' },
    startDate: e,
    endDate: addDays(addYears(e, 1), -1),
    categoryCount: 1,
    totalEmployees: '',
    eligibleEmployees: '',
    lines: ['Medical'],
    previouslyInsured: false,
    previousInsurer: '',
    previousPolicyEnd: null,
    salesAgent: '',
    commissionPct: demoBroker.defaultCommission,
    dependantContribution: { mode: '%', value: 0 },
    census: [],
    censusFile: null,
    categories: [
      { letter: 'A', emirate: 'Dubai', planId: '', benefits: createBenefits(), optional: {} },
    ],
    notes: '',
    attachments: [],
    declaration: false,
    step: 1,
    maxStep: 1,
  }
}
const resizeCategories = (e: QuoteCategory[], t: number, r = 'Dubai') =>
  categoryLetters.slice(0, t).map(
    (a) =>
      e.find((s) => s.letter === a) ?? {
        letter: a,
        emirate: r,
        planId: '',
        benefits: createBenefits(),
        optional: {},
      },
  )
function canContinue(e: number, t: QuoteDraft) {
  return e === 0
    ? Object.keys(companyErrors(t)).length === 0
    : e === 1
      ? t.census.length > 0 && validateCensus(t.census, t.categoryCount).blocking === 0
      : e === 2
        ? hasFinalizedMedicalPlans(t.categories)
        : e === 3
          ? true
          : t.declaration
}
export function QuoteWizardPage() {
  const { id } = useParams()
  const { activeUserKey, quoteStorageReady } = useBroker()
  if (!quoteStorageReady)
    return <DashboardLoader inline label={id ? 'Loading saved quote' : 'Loading quote workspace'} />
  return <QuoteWizard key={JSON.stringify([activeUserKey, id])} />
}

function QuoteWizard() {
  const [planRecommendationsTarget, setPlanRecommendationsTarget] =
    React.useState<HTMLDivElement | null>(null)
  const comparisonOpenedHere = React.useRef(false)
  const { id } = useParams()
  const { state } = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const [compareIds, setCompareIds] = React.useState<string[]>([])
  const [sidePanelCollapsed, setSidePanelCollapsed] = React.useState(false)
  const [pricingInsightsCollapsed, setPricingInsightsCollapsed] = React.useState(false)
  const navigationType = useNavigationType()
  const prefill = id ? undefined : readQuotePrefill(state)
  const { getQuote, saveQuote, submitQuote, quotes, t, activeUserKey } = useBroker()
  const activeDraftKey = `insureai-broker-active-draft:${activeUserKey.toLowerCase()}`
  let activeDraftId: string | null = null
  try {
    if (navigationType === 'POP') activeDraftId = window.localStorage.getItem(activeDraftKey)
  } catch {
    // The saved quote remains available from the Quotes page if browser storage is disabled.
  }
  const recoverableDraft = !id && activeDraftId ? getQuote(activeDraftId) : undefined
  const [companyPickerOpen, setCompanyPickerOpen] = React.useState(false)
  const [companySearch, setCompanySearch] = React.useState('')
  const existingCompanies = React.useMemo(() => {
    const L: Record<string, BrokerQuote> = {}
    quotes.forEach((J) => {
      if (!L[J.tradeLicence] && !J.company.includes('(copy)')) {
        L[J.tradeLicence] = J
      }
    })
    return Object.values(L)
  }, [quotes])
  const notify = useToast()
  const navigate = useNavigate()
  const savedQuote = id ? getQuote(id) : (recoverableDraft ?? null)
  const [draft, setDraft] = React.useState<QuoteDraft>(() => {
    if (!savedQuote) {
      const initialDraft = createQuoteDraft()
      if (!prefill) return initialDraft
      const startDate = fromIsoDate(prefill.startDate)
      if (!startDate) return initialDraft
      return {
        ...initialDraft,
        company: prefill.company,
        regEmirate: prefill.emirate,
        address: { ...initialDraft.address, emirate: prefill.emirate },
        categories: resizeCategories([], initialDraft.categoryCount, prefill.emirate),
        startDate,
        endDate: addDays(addYears(startDate, 1), -1),
      }
    }
    const editableDraft = savedQuote.status === 'draft' || savedQuote.status === 'in_progress'
    const L = editableDraft ? Math.min(5, Math.max(1, savedQuote.step ?? 1)) : 4
    const J =
      typeof savedQuote.address == 'string'
        ? { line: '', area: savedQuote.address, emirate: savedQuote.emirate ?? 'Dubai', poBox: '' }
        : savedQuote.address
    const he =
      savedQuote.census.filter((We) => We.relation === 'Employee').length || savedQuote.estMembers
    const Ga = savedQuote.categories.some((We) => {
      var Yt
      return (
        ((Yt = We.benefits) == null ? undefined : Yt.dental) && We.benefits.dental !== 'Not covered'
      )
    })
    const Ge = savedQuote.categories.some((We) => {
      var Yt
      return (
        ((Yt = We.benefits) == null ? undefined : Yt.optical) &&
        We.benefits.optical !== 'Not covered'
      )
    })
    return {
      ...createQuoteDraft(),
      totalEmployees: he,
      eligibleEmployees: he,
      lines: ['Medical', ...(Ga ? ['Dental'] : []), ...(Ge ? ['Optical'] : [])],
      ...savedQuote,
      address: J,
      maxStep: Math.max(savedQuote.maxStep ?? 1, L),
      step: L,
      newVersion: !editableDraft,
      versionBumped: false,
    }
  })
  const [step, setStep] = React.useState(() =>
    draft.categories.some((category) => category.letter === searchParams.get('compare'))
      ? 2
      : (draft.step ?? 1) - 1,
  )
  const [showErrorsByStep, setShowErrorsByStep] = React.useState<Partial<Record<number, boolean>>>(
    {},
  )
  const [dirty, setDirty] = React.useState(false)
  const [saving, setSaving] = React.useState(false)
  const [submitting, setSubmitting] = React.useState(false)
  const submittingRef = React.useRef(false)
  const [savedAt, setSavedAt] = React.useState(savedQuote ? savedQuote.updatedAt : null)
  const [, refreshRelativeTime] = React.useState(0)
  const canLeave = React.useRef(false)
  React.useEffect(() => {
    if (!id && navigationType === 'PUSH') {
      try {
        window.localStorage.removeItem(activeDraftKey)
      } catch {
        // Continue creating the quote without a resume pointer.
      }
    }
  }, [])
  React.useEffect(() => {
    const L = setInterval(() => refreshRelativeTime((J) => J + 1), 3e4)
    return () => clearInterval(L)
  }, [])
  const editDraft = React.useCallback<UpdateQuoteDraft>((L) => {
    setDraft((J) => {
      const he = typeof L == 'function' ? L(J) : { ...J, ...L }
      if (he.categoryCount !== J.categoryCount) {
        he.categories = resizeCategories(he.categories, he.categoryCount)
      }
      return he
    })
    setDirty(true)
  }, [])
  const persistDraft = React.useCallback(
    (L: QuoteDraft, J = false) => {
      var Yt
      const he = L.categories[0]
      const Ga =
        ((Yt = categoryDefaults.find((ra) => {
          var sn
          return (
            ra.tpa ===
            ((sn = getPlan(he == null ? undefined : he.planId)) == null ? undefined : sn.tpa)
          )
        })) == null
          ? undefined
          : Yt.id) ??
        L.productGroup ??
        categoryDefaults[0].id
      const Ge = {
        ...L,
        censusImport: undefined,
        mappingConfirmed: undefined,
        productGroup: Ga,
        emirate: he?.emirate ?? L.address.emirate,
        estMembers: L.census.length,
        status: L.newVersion ? 'in_progress' : (L.status ?? 'draft'),
        version: L.newVersion && !L.versionBumped ? (L.version ?? 1) + 1 : L.version,
      }
      const We = saveQuote(Ge)
      try {
        window.localStorage.setItem(activeDraftKey, We.id)
      } catch {
        // The draft itself is persisted by BrokerProvider.
      }
      setDraft((ra) => ({
        ...ra,
        id: We.id,
        status: We.status,
        version: We.version,
        versionBumped: L.newVersion ? true : ra.versionBumped,
      }))
      setDirty(false)
      setSavedAt(new Date())
      if (!J) {
        notify(L.newVersion && !L.versionBumped ? `Saved as version ${We.version}` : 'Draft saved')
      }
      return We
    },
    [activeDraftKey, saveQuote, notify],
  )
  React.useEffect(() => {
    if (!dirty) return
    setSaving(true)
    const L = setTimeout(() => {
      persistDraft(draft, true)
      setSaving(false)
    }, 300)
    return () => clearTimeout(L)
  }, [draft, dirty, persistDraft])
  const navigationBlocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      (dirty || submittingRef.current) &&
      !canLeave.current &&
      currentLocation.pathname !== nextLocation.pathname,
  )
  const pricing = React.useMemo(() => calculateQuotePricing(draft), [draft])
  useAssistantContext({ page: 'wizard', draft: draft, pricing: pricing }, [draft, pricing])
  wizardSteps.map((L, J) => ({
    label: L,
    state:
      J === step
        ? 'current'
        : J < draft.maxStep - 1 || J < step
          ? canContinue(J, draft)
            ? 'complete'
            : 'error'
          : 'upcoming',
  }))
  const goToStep = (requestedStep: number) => {
    if (requestedStep === step) return
    const blockingStep =
      requestedStep > step
        ? wizardSteps.findIndex(
            (_, index) => index >= step && index < requestedStep && !canContinue(index, draft),
          )
        : -1
    const nextStep = blockingStep === -1 ? requestedStep : blockingStep
    if (blockingStep !== -1) {
      setShowErrorsByStep((current) => ({ ...current, [blockingStep]: true }))
      notify(
        blockingStep === 2
          ? 'Select a medical plan for every category'
          : 'Complete the highlighted step to continue',
        'error',
      )
    }
    if (nextStep !== step) {
      setStep(nextStep)
      editDraft((current) => ({
        ...current,
        step: nextStep + 1,
        maxStep: Math.max(current.maxStep, nextStep + 1),
      }))
    }
    window.scrollTo({ top: 0 })
  }
  const continueWizard = () => {
    if (!canContinue(step, draft)) {
      setShowErrorsByStep((L) => ({ ...L, [step]: true }))
      const message =
        step !== 1
          ? 'Fix the highlighted fields to continue'
          : draft.census.length
            ? 'Fix the census rows needing attention before continuing'
            : 'Upload a census or enter at least one member'
      notify(message, 'error')
      return
    }
    if (step === 0 && !draft.id) {
      persistDraft({ ...draft, step: 2, maxStep: Math.max(draft.maxStep, 2) }, true)
    }
    goToStep(step + 1)
  }
  const submitWizard = async () => {
    if (!pricing) {
      goToStep(hasFinalizedMedicalPlans(draft.categories) ? 1 : 2)
      notify('Complete the census and plan selection before submitting', 'error')
      return
    }
    if (!draft.declaration) {
      setShowErrorsByStep((J) => ({ ...J, 4: true }))
      focusReviewField('review-declaration')
      return
    }
    if (canLeave.current || submittingRef.current) return
    submittingRef.current = true
    flushSync(() => setSubmitting(true))
    let L: BrokerQuote
    try {
      // Let the overlay paint before preparing pricing and persisting the draft.
      await new Promise<void>((resolve) => {
        const fallback = window.setTimeout(resolve, 100)
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => {
            window.clearTimeout(fallback)
            resolve()
          })
        })
      })
      L = persistDraft({ ...draft, step: 5 }, true)
      await submitQuote(L.id, { attachments: draft.attachments, notes: draft.notes })
    } catch (error) {
      submittingRef.current = false
      setSubmitting(false)
      notify(
        error instanceof Error
          ? error.message
          : 'The quote could not be saved. Your draft is still available.',
        'error',
      )
      return
    }
    try {
      window.localStorage.removeItem(activeDraftKey)
    } catch {
      // The submitted quote remains saved in the broker workspace.
    }
    canLeave.current = true
    navigate(`/quotes/${L.id}/submitted`, { replace: true })
    window.scrollTo({ top: 0 })
  }
  if (id && !savedQuote)
    return (
      <EmptyState
        title="Quote not found"
        body="It may have been archived or the link is wrong."
        action={<Button onClick={() => navigate('/quotes')}>{'Back to Quotes'}</Button>}
      />
    )
  const StepComponent = [CompanyStep, CensusStep, PlanStep, PricingStep, ReviewStep][step]
  const uploads: UploadedPlan[] = draft.uploadedPlans ?? []
  const comparisonCategory =
    step === 2
      ? draft.categories.find((category) => category.letter === searchParams.get('compare'))
      : undefined
  const comparisonIds = [...new Set((searchParams.get('plans') ?? '').split(','))]
    .filter((planId) => !!getPlan(planId) || uploads.some(({ plan }) => plan.id === planId))
    .slice(0, 4)
  const changeComparison = (category: string, ids: string[], replace = false) => {
    const params = new URLSearchParams(searchParams)
    params.set('compare', category)
    params.set('plans', ids.join(','))
    setSearchParams(params, { replace, state })
    if (!replace) {
      comparisonOpenedHere.current = true
      window.scrollTo({ top: 0 })
    }
  }
  const closeComparison = (returnToPreviousEntry = false) => {
    setCompareIds(comparisonIds)
    if (returnToPreviousEntry && comparisonOpenedHere.current) {
      comparisonOpenedHere.current = false
      navigate(-1)
      window.scrollTo({ top: 0 })
      return
    }
    comparisonOpenedHere.current = false
    const params = new URLSearchParams(searchParams)
    params.delete('compare')
    params.delete('plans')
    setSearchParams(params, { replace: true, state })
    window.scrollTo({ top: 0 })
  }
  const pricedCategories =
    (
      pricing ?? (step < 4 && draft.census.length ? calculatePricing(draft, draft.census) : null)
    )?.categories.filter((category) => category.plan) ?? []
  const selectedAnnual =
    pricing?.total ??
    pricedCategories.reduce(
      (total, category) => total + category.premium + category.members * pricingFactors,
      0,
    ) *
      (1 + defaultFees)
  const hasSelectedPlan = selectedAnnual > 0
  const roundToThousands = (L: number) => Math.round(L / 1e3) * 1e3
  const stepDescriptions = [
    'Details as shown on the trade licence, plus who we should contact.',
    'Add everyone to be insured. We check every row before pricing.',
    'Choose one plan for each category. Prices update with your census.',
    'Fine-tune benefits per category and check the premium.',
    'Check everything, attach documents and send to underwriting.',
  ]
  const employeeCount = draft.census.filter((L) => L.relation === 'Employee').length
  const selectedTpas = [
    ...new Set(
      draft.categories
        .map((L) => {
          var J
          return formatTpa((J = getPlan(L.planId)) == null ? undefined : J.tpa)
        })
        .filter((L) => L !== '—'),
    ),
  ]
  const actionBar = (
    <div className="quote-wizard-actions" role="group" aria-label="Quote actions">
      <WizardFooter
        sticky={false}
        onBack={step > 0 ? () => goToStep(step - 1) : undefined}
        backLabel={t('Back')}
        stepName={t(wizardSteps[step])}
        extra={
          <Button variant="ghost" icon={SaveIcon} onClick={() => persistDraft(draft)}>
            {t('Save as Draft')}
          </Button>
        }
        onContinue={step < 4 ? continueWizard : submitWizard}
        continueDisabled={saving || submitting}
        continueLabel={
          submitting
            ? 'Submitting quote…'
            : step === 1
              ? 'Continue to Plans'
              : step === 2
                ? 'Continue to Benefits'
                : step === 3
                  ? 'Continue to Review'
                  : step < 4
                    ? t('Continue')
                    : t('Submit Quote')
        }
        note={
          saving ? 'Saving…' : savedAt ? `Auto-saved · ${relativeTime(savedAt)}` : 'Autosave on'
        }
      />
    </div>
  )
  const breadcrumbSteps = [
    id ? 'Company Info' : 'Create Quote',
    'Census',
    'Plans',
    'Benefits & Pricing',
    'Review & Submit',
  ]
  return (
    <div
      className={`quote-wizard${step === 1 ? ' census-wizard' : step === 4 ? ' review-wizard' : ''}`}
    >
      <style>{censusWorkspaceStyles}</style>
      {submitting && <SubmissionOverlay />}
      <Breadcrumb
        current={comparisonCategory ? 'page' : 'step'}
        items={[
          { label: t('Quotes'), to: '/quotes' },
          ...breadcrumbSteps.slice(0, step + 1).map((label, index) => ({
            id: `quote-step-${index}`,
            label: t(label),
            onClick:
              index < step || comparisonCategory
                ? () => {
                    if (comparisonCategory) closeComparison()
                    goToStep(index)
                  }
                : undefined,
          })),
          ...(comparisonCategory ? [{ label: t('Compare plans') }] : []),
        ]}
      />
      {comparisonCategory && (
        <PlanComparisonPage
          draft={draft}
          category={comparisonCategory}
          uploads={uploads.map(({ plan }) => plan)}
          planIds={comparisonIds}
          onChangePlans={(ids) => {
            setCompareIds(ids)
            changeComparison(comparisonCategory.letter, ids, true)
          }}
          onSelect={(plan) =>
            editDraft((current) => ({
              ...current,
              categories: current.categories.map((category) =>
                category.letter === comparisonCategory.letter
                  ? {
                      ...category,
                      planId: plan.id,
                      emirate: plan.emirates.includes(category.emirate)
                        ? category.emirate
                        : plan.emirates[0],
                    }
                  : category,
              ),
            }))
          }
          onBack={() => closeComparison(true)}
          onContinue={() => {
            closeComparison()
            continueWizard()
          }}
        />
      )}
      <div hidden={!!comparisonCategory}>
        <PageHeading
          eyebrow={
            draft.id
              ? draft.newVersion
                ? 'Edit quote'
                : step === 1 || step === 2
                  ? `Draft quote · ${draft.id}`
                  : 'Draft quote'
              : 'New request'
          }
          title={
            step === 4
              ? t('Review & Submit')
              : step === 3
                ? t('Benefits & Pricing')
                : step === 2
                  ? t('Plan Selection')
                  : draft.id
                    ? draft.newVersion
                      ? `New version ${(draft.version ?? 1) + (draft.versionBumped ? 0 : 1)}`
                      : draft.company || 'Continue Quote'
                    : t('Create Quote')
          }
          subtitle={
            draft.id
              ? `${step >= 1 ? stepDescriptions[step] : `Quote ${draft.id}`} · effective ${formatDate(draft.startDate)}`
              : 'Five steps: company, census, plans, benefits and pricing, review.'
          }
          actions={
            step !== 1 &&
            !draft.id && (
              <div className="flex flex-wrap items-center gap-2">
                <Button variant="ghost" onClick={() => setCompanyPickerOpen(true)}>
                  Import existing client
                </Button>
              </div>
            )
          }
        />
        <QuoteWizardProgress
          labels={wizardSteps.map(t)}
          current={step}
          completed={wizardSteps
            .map((_, index) => index)
            .filter((index) => index < draft.maxStep - 1)}
          onJump={goToStep}
          helper={stepDescriptions[step]}
        />
        <Dialog
          open={companyPickerOpen}
          onClose={() => setCompanyPickerOpen(false)}
          title="Import from existing client"
          size="lg"
        >
          <SearchInput
            value={companySearch}
            onChange={setCompanySearch}
            placeholder="Search company or trade licence"
            label="Search clients"
          />
          <ul className="mt-4 max-h-[420px] space-y-2 overflow-y-auto">
            {existingCompanies
              .filter((quote) =>
                `${quote.company} ${quote.tradeLicence}`
                  .toLowerCase()
                  .includes(companySearch.toLowerCase()),
              )
              .map((quote) => (
                <li key={quote.tradeLicence}>
                  <OptionCard
                    compact
                    icon={BuildingComplexIcon}
                    title={quote.company}
                    description={`${quote.tradeLicence} · ${quote.industry} · ${quote.contact?.name ?? ''}`}
                    selected={false}
                    onSelect={() => {
                      editDraft({
                        company: quote.company,
                        tradeLicence: quote.tradeLicence,
                        industry: quote.industry,
                        contact: { ...quote.contact },
                        address:
                          typeof quote.address === 'string'
                            ? { line: '', area: quote.address, emirate: 'Dubai', poBox: '' }
                            : quote.address,
                      })
                      setCompanyPickerOpen(false)
                      notify(`Imported ${quote.company}`)
                    }}
                  />
                </li>
              ))}
          </ul>
        </Dialog>
        {step === 3 ? (
          <PricingStep
            draft={draft}
            update={editDraft}
            footer={actionBar}
            insightsCollapsed={pricingInsightsCollapsed}
            onToggleInsights={() => setPricingInsightsCollapsed((collapsed) => !collapsed)}
          />
        ) : (
          <>
            <div className="quote-sidepanel-control-row">
              <span>Quote summary, guidance, and review actions</span>
              <Button
                size="sm"
                variant="secondary"
                icon={sidePanelCollapsed ? ChevronLeftIcon : ChevronRightIcon}
                aria-expanded={!sidePanelCollapsed}
                aria-controls="quote-context-panel"
                onClick={() => setSidePanelCollapsed((collapsed) => !collapsed)}
              >
                {sidePanelCollapsed
                  ? 'Show quote summary and guidance'
                  : 'Hide quote summary and guidance'}
              </Button>
            </div>
            <div
              className={`quote-wizard-columns${sidePanelCollapsed ? ' is-side-panel-collapsed' : ''}`}
            >
              <div className="quote-wizard-main-column">
                <StepComponent
                  recommendationsTarget={planRecommendationsTarget}
                  uploads={uploads}
                  onUploadsChange={(uploadedPlans: UploadedPlan[]) => editDraft({ uploadedPlans })}
                  compareIds={compareIds}
                  onCompareChange={setCompareIds}
                  onCompareOpen={(category) => changeComparison(category, compareIds)}
                  draft={draft}
                  update={editDraft}
                  showErrors={!!showErrorsByStep[step]}
                  pricing={pricing}
                  goTo={goToStep}
                />
                {actionBar}
              </div>
              <div
                aria-label="Quote context side panel"
                aria-hidden={sidePanelCollapsed}
                className={`quote-wizard-side-panel${sidePanelCollapsed ? ' is-collapsed' : ''}`}
                inert={sidePanelCollapsed}
              >
                <div id="quote-context-panel" className="quote-wizard-side-panel-content">
                  <div
                    className={
                      step === 1
                        ? 'census-right-column'
                        : step === 2
                          ? 'quote-plan-rail'
                          : step === 4
                            ? 'review-rail'
                            : 'min-w-0 space-y-4 lg:self-start'
                    }
                  >
                    {step === 1 && <CensusFixes draft={draft} update={editDraft} />}
                    {step === 2 && <div ref={setPlanRecommendationsTarget} />}
                    <QuoteSummary
                      sticky={step !== 2 && step !== 4}
                      live={step === 1}
                      title={t('Your Quote So Far')}
                      cover={{
                        icon: BuildingComplexIcon,
                        label: 'Cover for',
                        value: draft.company,
                      }}
                      premium={{
                        label: step === 4 ? 'Total annual premium' : 'Premium range (annual)',
                        value: hasSelectedPlan
                          ? step === 4
                            ? formatAed(selectedAnnual)
                            : `${formatAed(roundToThousands(selectedAnnual * 0.95), { dp: 0 })} – ${formatNumber(roundToThousands(selectedAnnual * 1.05))}`
                          : '',
                        note: hasSelectedPlan
                          ? `Estimate for selected plans: ${formatAed(selectedAnnual, { dp: 0 })} incl. Basmah fee and VAT.`
                          : 'Fills in once you add a census and choose plans.',
                      }}
                      rows={[
                        {
                          icon: UsersIcon,
                          label: 'Employees',
                          value: draft.census.length
                            ? `${employeeCount} (${draft.census.length} lives)`
                            : '',
                        },
                        {
                          icon: CalendarDaysIcon,
                          label: 'Effective date',
                          value: draft.startDate ? formatDate(draft.startDate) : '',
                        },
                        {
                          icon: LayersIcon,
                          label: 'Categories',
                          value: draft.categoryCount ? String(draft.categoryCount) : '',
                        },
                        { icon: StethoscopeIcon, label: 'TPA', value: selectedTpas.join(', ') },
                        {
                          icon: ShieldCheckIcon,
                          label: 'Plans',
                          value: draft.categories.some((L) => L.planId)
                            ? draft.categories
                                .map((L) => {
                                  var J
                                  return `${L.letter}: ${((J = getPlan(L.planId)) == null ? undefined : J.name) ?? '—'}`
                                })
                                .join(' · ')
                            : '',
                        },
                        {
                          icon: WalletIcon,
                          label: 'Est. monthly',
                          value: hasSelectedPlan ? formatAed(selectedAnnual / 12, { dp: 0 }) : '',
                        },
                      ]}
                    />
                    {step === 1 && <CensusSidebar draft={draft} />}
                    {step === 4 && (
                      <>
                        <ReviewChecks draft={draft} pricing={pricing} goTo={goToStep} />
                        <section
                          className="wf-card review-quick-actions"
                          aria-label="Review actions"
                        >
                          <Button onClick={submitWizard} disabled={submitting || saving}>
                            {submitting ? 'Submitting quote…' : 'Submit Quote'}
                          </Button>
                          <Button
                            variant="secondary"
                            icon={SaveIcon}
                            onClick={() => persistDraft(draft)}
                          >
                            Save as Draft
                          </Button>
                        </section>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
      <ConfirmDialog
        open={!submitting && navigationBlocker.state === 'blocked'}
        onClose={() => {
          var L
          return (L = navigationBlocker.reset) == null ? undefined : L.call(navigationBlocker)
        }}
        danger
        confirmLabel="Leave without saving"
        title="Leave this quote?"
        body="You have unsaved changes. If you leave now they will be lost. Use “Save as Draft” to keep them."
        onConfirm={() => {
          var L
          return (L = navigationBlocker.proceed) == null ? undefined : L.call(navigationBlocker)
        }}
      />
    </div>
  )
}
