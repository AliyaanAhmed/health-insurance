# Emirates ID assisted request creation

Implemented 6 November 2026. This extends the existing manual request flow; it does not replace the form, premium calculation or KYC process.

## Customer journey

1. A landing coverage choice opens `#/inquiry/start/0?for=<coverage>`.
2. The user chooses manual entry or Emirates ID assisted entry.
3. Manual entry opens the existing Cover questions. ID entry opens per-person file slots.
4. Just me has one applicant slot. Family coverage allows adding a spouse, children and parents. Dependents-only also allows other dependents. The applicant slot represents the sponsor for dependents-only; the sponsor remains excluded from insured pricing and KYC.
5. Each person accepts one PDF/JPG/PNG/WEBP, up to 10 MiB. Initial files are optional. The same file identity cannot be assigned to two people.
6. Read IDs and continue calls extraction sequentially for attached files. Successful results prefill the English-labelled name and DOB, plus applicant nationality matched to the form country options. Arabic fields, gender and other fields remain manual. Dependent IDs do not change applicant nationality. A wrong-document result is flagged; files can be replaced or the user can continue to enter details manually.
7. The normal guided form follows. Extracted complete dependents are saved locally; incomplete ones must be completed and saved. Users can add further dependents manually without uploading an ID at the Family step.
8. Submit saves the inquiry using the existing contact/quote recovery and status flow. File uploads then run through a separate page-lifetime queue, while the summary opens. Creation does not wait for those upload responses.

## Flow contracts

Extraction endpoint:

```text
/_api/cloudflow/v1.0/trigger/a0fa801e-c4d9-f111-a05b-6045bd3e0166
```

It uses the same portal anti-forgery and form-encoded `eventData` transport as the existing upload integration. Because the inquiry does not yet exist, no record ID is sent for extraction:

```json
{
  "File Content": {
    "name": "identity.pdf",
    "contentBytes": "<base64 without data URL prefix>"
  }
}
```

The supplied extraction example specified the response, not a trigger schema. The implementation uses the existing file-input contract above. Confirm that the registered extraction flow's file input is named `File Content` when verifying the hosted integration. A plain OCR string in `response`, including supported JSON/body wrappers, is read by the client. Extraction has a 120-second timeout.

Creation and follow-up document storage use the existing endpoint:

```text
/_api/cloudflow/v1.0/trigger/a7705574-23ca-f111-a05a-6045bd40375a
```

Its unchanged payload adds `recordId` to the same `File Content` object. Each file gets its own invocation. The existing exact success message `Documents Uploaded Successfully` confirms a file. No uploaded-file bytes or raw OCR text are serialized into customer JSON.

## Parsing and review

`identity.ts` reads English Name, Date of Birth and Nationality labels. Nationality is mapped to an existing ISO country option (for example, Pakistan becomes PK) and applied only from the applicant ID. Missing or unrecognized nationality preserves the current form value. It skips Arabic name and date fields even when they appear before the English ones. Supported DOB formats include ISO, day/month/year and day with an abbreviated English month. For example, `08/09/1996` becomes `1996-09-08`. Gender, issuing and expiry information are not prefilled. New dependents therefore require the user to choose gender and Save member in the normal form.

OCR parsing is deliberately partial: unclear fields remain for manual entry. Explicit vehicle and driving-license text is rejected. Issue and expiry dates are not used as DOB. This is extraction assistance, not identity verification. Current parsing should be expanded with representative real Emirates ID OCR formats if the service returns different label layouts.

## Data model

The create `Draft` has optional `entryMethod` and `identityFiles`. Files remain browser `File` objects in memory. `buildCustomerData` serializes the method and an `identityDocuments` manifest containing member ID, role and filename, plus `missingIdentityRoles`.

On quote creation, `aur_file_uploaded` receives:

| Condition | Text |
| --- | --- |
| Manual entry | `No File Attached` |
| Missing applicant or sponsor file | `Applicant` |
| Missing spouse file | `Spouce` (requested stored value; UI uses Spouse) |
| Any missing child file | `Children` |
| Any missing parent file | `Parents` |
| Missing other dependent file | `Other dependant` |
| Several missing roles | Comma-separated, deduplicated roles |
| Every current person has a file | Empty string |

Only current people are considered. A manually added dependent with no file is included in missing roles. These values describe files attached at creation, not later storage confirmation. The quote Web API field allowlist now includes `aur_file_uploaded`; that text column must exist in Dataverse.

## Background creation uploads

`useBackgroundIdentityUploads` captures selected files after a confirmed inquiry is created. Each request has a queue that skips confirmed files on retry. An expandable progress notice shows the current state, counts and failure details without blocking the summary. No creation upload automatically advances the request to ICP Verification.

This is a browser-managed background task, not a durable server worker. Keep the tab open until uploads finish. A beforeunload warning applies while the queue is running. An interrupted or unconfirmed response can mean a file already reached storage; check before manual retry. No automatic non-idempotent POST retry is used.

## Emirates ID Required follow-up

The modal now shows one slot for the applicant and each saved dependent, including sponsor in dependents-only. All slots must contain a file before Upload documents is enabled. Duplicate assignment is rejected. The UI presents person names and roles, previews, actual per-person upload states and animated confirmation ticks.

The modal rereads the inquiry before upload, checks status and verifies the member snapshot has not changed. Uploads run sequentially; confirmed files are retained and not resent on retry. The final update rereads the request and checks the same snapshot and latest ETag before setting `751820017`. A failed final status update can be retried without repeating confirmed files. Dismissal is disabled while busy.

## Source ownership

| File | Responsibility |
| --- | --- |
| `src/features/health/identity/IdentityEntry.tsx` | Method choice, relationship slots, file selection and extraction UI |
| `src/features/health/identity/identity-entry.css` | New screens, member file cards, progress and responsive states |
| `src/features/health/model/identity.ts` | Role tracking, document manifest and conservative OCR parsing |
| `src/i18n/translations/identity.ts` | Arabic labels for the new experience |
| `src/features/health/identity/useBackgroundIdentityUploads.tsx` | Non-blocking creation upload queue and progress notice |
| `src/features/health/requests/EmiratesIdModal.tsx` | Mandatory per-person follow-up uploads |
| `src/app/App.tsx` | Entry routing and upload queue start after creation |
| `src/features/health/model/healthPricing.ts` | Serializable intake metadata in customer JSON |
| `src/features/health/services/powerPagesApi.ts` | Extraction call, quote field and follow-up snapshot protection |
| `scripts/check-identity.mjs` | In-memory parser, role, pricing and API payload regression checks |

## Verification

Run `node scripts/check-identity.mjs` for isolated contract checks and `npm run build` for type and production compilation checks. The script mocks portal transport and creates no live contact, quote, flow run or file. Real trigger input names, permissions and OCR layouts require hosted verification with user-supplied documents.
