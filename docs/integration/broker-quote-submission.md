# Broker quote submission

Hosted submissions use the signed-in Power Pages session and request verification token.
Local demo mode retains its existing mock persistence.

## Plans and product

The Health Insurance product is resolved from `aur_productses`. Every selected category's
actual plan name comes from the selected catalog entry, never the first Dataverse plan.
The integration finds an `aur_plan` with that exact name and product lookup. If absent,
it creates the plan with its name, product lookup and VAT from the finalized pricing.
Ambiguous matching plans cause a visible error rather than choosing a random record.

The quote's single `aur_plan` lookup references the first category's selected plan.
All category-to-plan GUID/name mappings are persisted in `aur_customer_data.selectedPlans`
and `quote.dataverseDetails.plans`; no category is replaced by a generic plan name.

## Network adjustment

The user confirmed that Network Adjustment Premium has no Dataverse column and requested
the existing fixed AED 120 display value. It is saved as
`quote.dataverseDetails.networkAdjustmentPremium` and
`pricingBreakdown.networkAdjustmentAmount` in customer JSON. Reopened quote details display
that saved amount. It is informational and does not add a second adjustment to finalized
broker pricing. Exact pricing and attachments remain in the saved quote snapshot; existing
whole-AED quote columns retain their rounding behavior.

## Completion and recovery

Submission remains pending until contact resolution, plan resolution/creation, quote
POST/PATCH and a quote read-back all finish. The read-back verifies the primary plan GUID,
expanded plan name, all saved category mappings and numeric adjustment snapshot. Stable
quote GUIDs support retries after a lost response; verification failures preserve the draft.
UI and provider guards reject duplicate concurrent submissions. The full-page shared light
loader blocks interaction and shows the requested waiting message until success navigation
or failure handling. On failure, the overlay closes and the draft remains available.

Hosted workspace initialization reloads broker snapshots from Dataverse, restores their
dates and merges them with local drafts. Loading errors are visible in the workspace.

## Deployment and validation

Deploy the quote API field setting including `_aur_plan_value`. The existing API allowlist
for plans exposes `aur_planid,aur_name,aur_vat,aur_product,_aur_product_value`. The signed-in
web role must have Read/Create and product lookup association access for plans and
Read/Create/Update/lookup association access for quotes. Allowlisting fields alone does
not grant these table permissions. No permission scopes are expanded by this change.

`node scripts/check-broker-submission.mjs` verifies request/payload contracts in memory:
named plan creation/reuse, category mappings, product binding, preserved totals/attachments,
read-back verification, reopening and rejected submissions. It creates no live records.
Production validation still requires deploying the changes and submitting a real approved
quote through the hosted portal; then inspect `aur_plan`, `aur_product` and customer JSON,
refresh and reopen the quote. Local checks are not proof of a live Dataverse write.
