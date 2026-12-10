# InsureAI Health

React 19, TypeScript and Vite SPA for the separate **Health Insurance SPA** Power Pages site.

## Development

```sh
npm install
npm run dev -- --host 0.0.0.0
```

Open `http://localhost:5173`. Live Dataverse calls require the hosted Power Pages origin and session; localhost shows a connection error rather than fabricated prices or records.

## Current experience

- Landing with three coverage choices and healthcare hero.
- **Dashboard** opens the InsureAI Broker Portal demo at `#/dashboard`. Use the demo credentials shown on its sign-in screen.
- Guided Cover → Your/Sponsor details → optional Family → Review flow; no OTP, documents or left stepper.
- Person icons, custom calendar/dropdowns, English/Arabic, RTL and reduced motion.
- **Your quote so far** shows answered-field editing and one dynamically calculated AED reference premium.
- **Create a Request** finds/creates the contact, saves the quote and customer JSON, then opens the saved summary modal over **My Requests**.
- My Requests retrieves Health Insurance quotes from Dataverse; no sample records are injected into the running application.
- Refresh/coverage changes clear unsaved answers. Saved Dataverse requests persist.
- Exactly AED 4,000 salary remains pending business confirmation. Salary stays AED; premiums use AED without conversion, as confirmed.

## Integration

See [Health Dataverse Integration](docs/integration/health-dataverse-integration.md) for endpoints, live JSON model, calculation, rounding, settings and access limitations. The supplied [table/API guide](docs/integration/DATAVERSE-TABLES-AND-WEB-API.md) describes original Motor patterns; the Health integration document records this implementation.

The required API enable/field settings in `.powerpages-site/site-settings` were uploaded with the app on October 16, 2026. The user confirmed that this internal POC will retain its existing anonymous web-role permissions; no permission changes or extra authentication flow are required. The account menu remains a preview identity. Live write verification has not been performed.

## Source layout

| Directory | Responsibility |
| --- | --- |
| `src/app` | App composition and hash routing |
| `src/components` | Site header, account menu, and shared UI controls |
| `src/features/health` | Landing, guided inquiry, identity intake, and saved requests with their models and Dataverse service |
| `src/features/broker-portal` | Broker routes, React screens, shared controls, demo state, and scoped styles |
| `src/i18n` | Language provider, translation dictionaries, and locale context |
| `src/styles` and `src/assets` | Health theme, app styles, and artwork |

The dashboard renders React components inside the Health shell and uses React Router for navigation within the broker demo. `BrokerRoutes.tsx` maps the screens. React components use `.tsx`, and modules without JSX use `.ts`. `features/quotes/wizard` owns the five quote steps, `features/member-forms` owns member application flows, and `components` contains the broker layout and shared controls. `state`, `data`, and `model` hold demo state, fixtures, and calculation rules.

`features/dashboard/DashboardPage.tsx` composes the dashboard. Its `components/` folder holds the navigation, summary metrics, pipeline, follow-ups, recent quote table, and drawers with their styles. `dashboardModel.ts` derives dashboard figures and filters from broker quotes.

## Documentation

- [Technical and Design Guide](docs/TECHNICAL-AND-DESIGN-GUIDE.md) covers the stack, source ownership, and theme.
- [Design](docs/design/DESIGN.md) and [Design Reference](docs/design/DESIGN-REFERENCE.md) cover the UI and visual specifications.
- [Interaction Contract](docs/product/UX-CONTRACT.md) covers routes and product behavior. The same folder contains [Emirates ID intake](docs/product/EMIRATES-ID-INTAKE.md) and [KYC questions](docs/product/HEALTH-KYC-QUESTIONS.md).
- [Dataverse Integration](docs/integration/health-dataverse-integration.md) and [Field Map](docs/integration/health-field-map.md) cover the live data contract.
- [Design QA](docs/qa/design-qa.md) records the earlier design checks.

## Build and release

```sh
npm run build
pac pages upload-code-site --rootPath . --siteName "Health Insurance SPA"
```

Website ID: `d8f4dd5d-9fd0-4c5a-9e92-640da9e2dd5c`; environment: `https://insureai.crm6.dynamics.com`. The CLI upload processes changed metadata in `.powerpages-site`, including the ten Web API settings in this release. Do not overwrite current configuration with a stale full export or change Motor Insurance. Deployment is a separate release action.

Legacy browser tests target superseded flows and require updates before reuse. No browser capture cycle or live test records were used during this integration.

Latest release: October 16, 2026 ? production build passed; Health Insurance SPA upload succeeded in Insure AI. Includes AED premium display, Dataverse integration and all ten API settings. No live contact/quote submission was performed.
