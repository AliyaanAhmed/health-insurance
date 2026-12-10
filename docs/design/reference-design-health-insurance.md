# Reference Design — Health Insurance

Source review date: 26 November 2026.

This document specifies the implemented visual design of InsureAI Health: typography, dimensions, spacing, layouts, colors, theme, borders, elevation, components, interaction states, motion and accessibility. Measurements are CSS pixels unless stated otherwise. Responsive values describe the current source rules rather than a proposed redesign.

## Contents

- Sections 1–4: design approach, stylesheet ownership, fonts, type sizes and spacing.
- Sections 5–10: header, landing, create form, controls, family editing and Plans.
- Sections 11–13: quote sidebar, premium range, review, request summary and request progress.
- Sections 14–17: dialogs, uploads, KYC, loaders and feedback.
- Sections 18–21: motion, responsive behaviour, accessibility and maintenance.
- Sections 22–27: complete theme palette, component surfaces, borders, elevation, interaction states and smoothness rules.
- Sections 28–34: assisted entry, exact form outlines, control states, spacing, responsive rules, component ownership and maintenance.

## 1. Design approach

- Keep the landing page concise, with one prominent headline, supporting copy and three coverage actions.
- Use compact, clearly labelled forms with progressive disclosure and a live quote companion.
- Use rounded cards, restrained elevation, consistent alignment and short explanatory text.
- Keep decorative imagery on the landing and in the document-upload illustration area. Use interface icons for people, gender and plans.
- Present saved requests as cards and open their details in a modal.
- Give active, selected, completed, disabled, loading and invalid states separate treatments. Preserve text and semantic indicators alongside visual styling.
- Let content wrap and determine height where possible. Do not add fixed empty space to coverage actions or an empty estimate.

## 2. Styling architecture and precedence

| Source | Design responsibility |
| --- | --- |
| `src/styles/global.css` | Font imports, global typography, sizing reset, radii, focus treatment, scrollbars and RTL defaults |
| `src/styles/health-app.css` | Header, landing, form, shared fields, member editor, dialogs, calendar and route animation |
| `src/features/health/requests/request-records.css` | Earlier record layouts and the shared animated loader |
| `src/styles/customer-experience.css` | Current two-column creation layout, compact quote panel, request cards, summary modal, progress and plan cards |
| `src/features/health/requests/follow-ups.css` | Request actions, upload modal and KYC layouts |
| `src/components/ui/CustomSelect.css` | Custom dropdown trigger, search, option list and popover states |

`main.tsx` imports `global.css`. `App.tsx` imports the Health app, request records, customer experience, and follow-up styles in that order. `CustomSelect.tsx` imports its own stylesheet. `App.tsx` also imports `identity-entry.css` last for the assisted-entry screens and per-person upload components.

The project contains historical overrides. An earlier declaration is not necessarily the current size. Resolve specificity, matching media queries and source order before changing a component. For example, the earlier sticky form action bar is overridden to `position: static`, and the earlier three-column create layout is replaced by form plus quote panel. Keep inactive table-view styles separate from the current request-card design.

## 3. Fonts and text rendering

| Role | Font stack | Source |
| --- | --- | --- |
| English headings | `Manrope Variable`, `Noto Sans Arabic Variable`, sans-serif | `--font-heading` |
| English body and controls | `Inter Variable`, `Noto Sans Arabic Variable`, sans-serif | `--font-body` |
| Arabic headings | `Noto Sans Arabic Variable`, `Manrope Variable`, sans-serif | RTL override |
| Arabic body and controls | `Noto Sans Arabic Variable`, `Inter Variable`, sans-serif | RTL override |

Fonts are bundled locally through `@fontsource-variable/inter`, `@fontsource-variable/manrope` and `@fontsource-variable/noto-sans-arabic`. Variable weights such as 550, 650 and 750 are used deliberately.

Global rules disable font synthesis, enable optimized legibility and apply antialiasing. Buttons, inputs and selects inherit the surrounding font before component overrides. Headings `h1` through `h4` use the heading family and a default weight of 750. Paragraphs and headings have their default margins reset.

### Typography inventory

| Element | Size | Weight | Line height or tracking |
| --- | --- | --- | --- |
| Desktop brand text | 26 | InsureAI 800; Health 400 | Tracking -1.2px |
| Mobile brand text | 21 at up to 767px | Same role distinction | Tracking -0.9px; additional compact rules apply at very narrow widths |
| Landing headline, desktop | `clamp(56px, 4.8vw, 76px)` | 800 | 1.04; tracking -3px |
| Landing headline, up to 1023px | `clamp(48px, 6.3vw, 68px)` | 800 | Inherits headline treatment |
| Landing headline, up to 767px | `clamp(44px, 8.6vw, 62px)` | 800 | Tracking -2px |
| Landing support | 16 desktop; 14 mobile | Body weight | Final landing rule uses 1.65 |
| Coverage question | 19 | Heading weight | Additional mobile selectors apply |
| Landing coverage labels | 16 desktop; 14 at up to 1199px | 750 | 1.4 |
| Landing coverage descriptions | 11 desktop; 10 mobile | Body weight | 1.5 |
| Create stage heading | `clamp(26px, 2.3vw, 35px)`; 26 mobile | 750 | 1.18 |
| Create introduction text | 13 | Body weight | 10px top margin |
| Question heading | 22 | Heading weight | Tracking inherited from question heading rule |
| Question description | 13 | Body weight | 1.6 |
| Question counter | 10 | 600 | Uppercase; tracking 1.3px |
| Eyebrow | 11 base | 700 | Uppercase; tracking 2.6px; contextual overrides exist |
| Standard field label | 14 desktop; 12 mobile | 550 | 1.45 |
| Standard text input | 14 desktop; 16 mobile | Inherited body | Mobile text input increase supports readable entry |
| Common option label | 13 desktop | 650 in base option copy | Visa label 12 on mobile |
| Common option helper | 11 desktop | Body weight | Visa helper 10 on mobile |
| Standard button | 14 base | 600 | 1.4 |
| Form action button | 13 | 600 | Uses shared button line height |
| Field error | 11 | Body weight | 1.5 |
| Field hint | 10 | Body weight | 1.5 |
| My Requests heading | 30 desktop; 25 mobile | Heading weight | Tracking -0.9px |
| Request card title | 18 | Heading weight | 1.4; tracking -0.4px |
| Request card metadata | 10–11 | Context dependent | Names use 1.7 |
| Quote panel heading | 19 | Heading weight | 1.4; tracking -0.5px |
| Quote answer values | 11 | 550 | 1.5 |
| Summary modal heading | 22 | Heading weight | Tracking -0.5px |
| Summary section headings | 12 | 650 | Body family; 1.4 |
| Summary field labels | 10 | Body weight | 1.5 |
| Summary field values | 12 | 550 | 1.5 |
| Gross and charged amounts in summary | 17 | 700 | Heading family; 1.4; tabular numbers |

These are component-specific values, not a single universal type scale. Arabic selectors and narrower breakpoints can override spacing or tracking. Keep long names, translated labels and monetary values in mind before changing a size.

## 4. Shared dimensions and spacing

| Item | Implemented dimension |
| --- | --- |
| Minimum document width | 320px |
| Default control radius | 12px |
| Default card radius | 20px |
| Main header height | 76px desktop; 65px at up to 767px |
| Common icon-only button | 36 × 36px; circular |
| Standard button | Minimum height 48px; padding 12px 20px; gap 10px |
| Form action buttons | Minimum height 44px |
| Text input | Height 50px; padding 12px 14px |
| Field-label separation | 10px |
| Error separation from field | 8px |
| Hint separation from field | 7px |
| Common card grid gaps | 10, 12, 14, 18 and 20px by component |
| Scrollbar | 9px in the WebKit treatment; 8px thumb radius; thin scrollbar elsewhere |
| Global keyboard focus outline | 3px with 4px offset |

Spacing is component-led rather than enforced by a spacing utility framework. Use CSS Grid and Flexbox with `minmax(0, 1fr)`, `min-width: 0`, wrapping and logical properties to avoid overflow. Do not force all compact metadata into the same size as primary form inputs.

## 5. Header and account menu

The header uses a two-column grid: brand on the leading side and actions on the trailing side. It contains the logo link, language switch, How it works action and account menu. Navigation back home is through the logo.

- Brand: inline flex with 9px base gap; Heartbeat symbol 36 × 36px desktop and 28 × 28px mobile.
- Header actions: 20px gap desktop and 12px mobile in the current override.
- Language switch: minimum height 44px, 12px text and a 19px globe icon.
- How it works: minimum height 42px, 24px radius and 12px text; hidden on mobile.
- Account trigger: 40 × 40px desktop, 35 × 35px mobile; 21px User icon.
- Account popover: maximum requested width 290px, limited to viewport minus 24px; 20px padding, 16px radius, positioned 10px below the trigger.
- Account name: 14px / 650. Email: 11px, with wrapping. My Requests link: 12px / 550 with 19px top separation and 15px top padding.

`SiteHeader.tsx` renders the brand with an icon and text. `AccountMenu.tsx` positions its native popover within the viewport and supports RTL positioning.

## 6. Landing page

### Composition

The landing fills available width with no maximum-width cap. Desktop composition is 54% copy and 46% visual; at up to 1023px it uses 56% and 44%; mobile stacks into one column. The copy is vertically centered by the final landing rule. Supporting copy has a 340px maximum width.

The hero photograph uses `object-fit: cover`, with the later crop positioned at `74% center`. The visual has an organic leading edge using CSS `shape()` clipping where supported and an asymmetric rounded fallback. The care message is a floating pill, and the separate healthcare tile is decorative. Mobile retains a smaller visual region beneath the copy.

### Coverage action cards

- Three equal columns on the landing, with 12px desktop gap; narrower layouts apply an 8px gap.
- Height follows content: the final rule sets `min-height: 0` and `height: auto`.
- Desktop content is icon plus copy, aligned at the top; 12px gap and padding 18px 28px 18px 14px.
- Card radius: 16px. The diagonal arrow is positioned in the trailing upper corner.
- Icon tile: 40 × 40px with 12px radius; glyph 23px from the component.
- At up to 1199px: tile 32 × 32px with 10px radius and 20px glyph; tighter horizontal padding and 8px icon gap.
- At up to 767px: card content stacks vertically, with 12px 10px padding and 9px gap. The later content-height rule still removes the old fixed minimum height.
- Hover raises a card by 2px; active returns it to baseline. Reduced motion removes the lift.

These cards use icons rather than portrait illustrations. Text and the full-card link make the available action clear.

## 7. Create form layout

The active creation interface contains the form and a right quote panel. It does not render the older left-side stepper.

| Viewport | Current layout |
| --- | --- |
| Above 1023px | Container maximum 1220px; columns `minmax(0, 1fr) 300px`; 32px gap; padding 36px 40px 64px |
| 768–1023px | Maximum 1000px; columns `minmax(0, 1fr) 270px`; 22px gap; padding 30px 32px 50px |
| Up to 767px | Flex column; form then quote panel; full-width children; 24px outer padding and 24px gap |

The later `customer-experience.css` layout overrides the older laptop gutter and three-column rules in `health-app.css`.

The introduction has no decorative illustration and no fixed height. Editor surfaces use the card radius, with 22px padding desktop and 18px in smaller contexts. The family editor surface removes that outer padding and lets the member editor manage its own inset.

The action bar is in normal document flow, below the form: margin-top 16px, radius 14px, padding 12px 14px desktop and 12px mobile. Back is leading and Continue, Save member or Submit is trailing. The central stage indicator is hidden at the mobile breakpoint. Do not restore sticky positioning through an older rule.

### Question progress

The question counter is paired with short decorative bars, rather than the removed overall create stepper. The bars occupy an 88px row, with 5px gaps and 3px height. Final compact rules use 18px separation below the counter.

## 8. Form component inventory

| Component | Source | Presentation and behaviour |
| --- | --- | --- |
| `TextField` | `HealthFormControls.tsx` | Label, input, error and optional hint; shared focus and invalid treatment |
| `ChoiceGroup` | `HealthFormControls.tsx` | Fieldset and legend with native radio inputs; selectable cards with optional icon, description, helper and selected badge |
| `GenderGroup` | `HealthFormControls.tsx` | Male and Female choices with interface symbols; used for applicant and member editing |
| `DateField` | `HealthFormControls.tsx` | Display date entry, calendar trigger, ISO date value and age information |
| `DateCalendar` | `DateCalendar.tsx` | Year, month and day selection in a native popover |
| `CustomSelect` | `CustomSelect.tsx` | Popover list with optional search, keyboard navigation, selected state and empty results |
| `Avatar` | `HealthFormControls.tsx` | Person or child icon inside a circular frame |
| `Status` | `HealthFormControls.tsx` | Complete, Editing or Needs details label with relevant indicator |
| `Hint` and `ErrorText` | `HealthFormControls.tsx` | Supporting text and validation messages with small icons |
| `PrimaryButton` | `PrimaryButton.tsx` | Shared primary action; button type and busy behaviour supplied explicitly |
| `Modal` | `Modal.tsx` | Native dialog, title, close control and focus restoration |

### Option cards

Common compact options use minimum height 62px, padding 13px 14px and 12px gap. Visa icons are 24px desktop and 20px mobile. Mobile visa choices use minimum height 72px and 10px padding. Gender choices use minimum height 58px in the later override and a 10px content gap.

Radio inputs remain semantically present but their visual controls are hidden. Selection is expressed by the card treatment; a top-right radio circle is not shown. Marital-status labels are centered horizontally and vertically within their cards. Disabled inline family options use reduced opacity of 0.65, a not-allowed cursor, no lift and no elevation.

### Dropdown dimensions

| Part | Specification |
| --- | --- |
| Standard trigger | Minimum height 48px; padding 12px 14px; radius 12px; text 13px |
| Compact trigger | Minimum height 42px; text 12px; compact wrapper minimum width 195px |
| Popover | Padding 7px; radius 14px; fixed viewport-aware positioning |
| Popover width | At least trigger width and 280px standard or 250px compact; capped at viewport minus 24px |
| Search input | 12px; search container padding 10px 11px and radius 9px |
| Option row | Minimum height 39px; padding 10px 11px; radius 8px; 2px separation |
| Option label | 12px / 500 / 1.5; selected label weight 650 |
| Option helper | 10px / 1.5, with 3px top separation |
| Empty results | 12px / 1.6; centered; padding 22px 12px |

The chevron rotates 180 degrees when open. Search results, highlighted keyboard option and saved selection have distinct states. Focus returns to the trigger when appropriate; labels and error associations must remain intact.

### Calendar dimensions

- Popover width: `min(304px, viewport - 24px)`; padding 16px; radius 18px; maximum height `100dvh - 24px` with internal vertical scrolling.
- Heading: 14px / 650. Period controls: 13px, with 6px 9px button padding.
- Navigation buttons: 32 × 32px, radius 10px, 14px arrow icons. Close button: 30 × 30px.
- Year and month choices: three-column grid, 7px gap, minimum button height 38px, radius 10px, 12px text.
- Day choices: seven-column grid, 3px gap, minimum button height 33px, radius 9px, 12px text.
- Weekday labels: 10px, centered. Footer buttons: 11px; helper text: 9px.
- Opening an empty date uses the current date context; a valid existing date opens at its saved month and year. Today, selected and unavailable dates remain visually distinct.

## 9. Family components

The member switcher is a horizontal flex strip with overflow scrolling. Desktop tiles have a 164px minimum width, 210px maximum width, 14px padding, 15px radius and 12px icon-to-copy gap. Mobile tiles use a 148px minimum width, 12px padding and 10px gap.

Names are 12px desktop and 11px mobile, with single-line truncation. Relationship labels are 10px / 1.4. Status labels are 10px desktop and 9px mobile. Name, relationship and local completion status are separate pieces of information.

Default avatar frames are 46 × 46px; small frames are 36 × 36px and large frames 78 × 78px. Current person-icon glyphs occupy 50% of their frame. Member tile avatars become 40 × 40px on mobile. Add-person circles are 45 × 45px desktop and 38 × 38px mobile.

The relationship picker centers a 42 × 42px icon container with 12px radius beside its label. It uses User, Baby and Users symbols. Save member commits the current editor state; switching among members does not mean a server save has occurred.

## 10. Plans component

The page heading is Plans. The duplicate field legend is visually hidden but remains accessible. The page shows one choice group and no separate provider input.

| Part | Desktop specification |
| --- | --- |
| Grid | Three equal columns; 14px gap |
| Card | Minimum height 216px; radius 14px; padding 20px 16px 16px |
| Alignment | Centered icon, title, description and adjustment badge |
| Icon | 30 × 30px |
| Circular icon container | 55 × 55px |
| Card content gap | 10px |
| Title | Manrope 15px / 700 / 1.4 |
| Description | Inter 12px / 400 / 1.55 |
| Adjustment badge | Inter 10px / 600 / 1.5; padding 5px 9px; radius 7px |
| Selected pill | 10px / 550; padding 4px 9px; radius 20px; upper leading corner |

Basic uses Shield, Standard uses StackSimple and Premium uses ShieldStar. These are application icon-library glyphs, not PNG assets. Percentages are shown in the adjustment badges. Card descriptions are neutral explanatory text rather than unverified provider benefits.

At up to 600px, the grid gap is 9px, titles become 13px and card padding becomes 20px 10px 14px. At up to 440px, the inherited network grid becomes one column; cards retain centered vertical content, minimum height 206px and padding 20px 14px 14px. The selected pill reduces to 9px with a 6px top inset.

Hover lifts a card by 2px over 180ms. Selected cards retain their full-card hit area and native radio semantics. Reduced motion removes the lift and transitions.

## 11. Live quote panel and premium range

The sidebar heading is Your quote so far. The current quote card has 20px padding and radius 20px; at up to 1023px, padding is 17px. The heading uses 19px text and has 19px separation below it. The live indicator is a 7px circle with a 4px surrounding ring.

Cover selection and premium estimate visually join into one block. The cover part has top corner radii of 13px, padding 11px 12px, a 34px icon frame and 14px coverage text. The estimate part has bottom corner radii of 13px.

### Estimate dimensions

- Estimate padding: 17px 17px 0 in the later premium-estimate rule.
- Heading: Inter 12px / 650 / 1.5; Annual estimate label: 10px / 400 / 1.5.
- Amount row: baseline aligned, 6px gap and minimum height 34px when populated.
- Currency prefix: 11px / 600 / 1.4 with 0.5px tracking.
- Range output: Manrope `clamp(20px, 1.5vw, 24px)` / 750 / 1.25, tabular numerals and -0.4px tracking.
- Endpoints do not split internally; the output group can wrap.
- Decorative range line: 3px high, with 9px endpoint circles and 2px outlines.
- Priced-person badge: 10px / 500 / 1.4, padding 4px 7px and radius 6px.
- Disclaimer: 10px / 400 / 1.6, 6px icon gap and padding 11px 0 12px.
- Empty estimate: no line or person badge; amount row minimum height resets to zero with a 10px bottom margin.

The range display animates from zero in increments of 50 to its maximum, with the minimum following at 90%. Animation is capped at 900ms and does not delay the data calculation. Reduced motion shows the target immediately.

Answered rows use a 92px label column, flexible value column, 9px gap, 10px 8px padding and 9px radius. At up to 1023px the label column is 85px and horizontal padding 4px. Existing answers can be edited; empty rows do not offer plus controls. The footer retains Tap an answer to edit but does not render the removed completion progress bar.

## 12. Review and saved request summary

### One last look

Review sections share the height of the tallest paired section through `align-items: stretch`. Cover and Applicant or Sponsor details are paired where the applicable grid rules allow, followed by member and Plans information. Keep Edit controls distinct from Submit and explicitly non-submitting.

### Summary modal

| Part | Specification |
| --- | --- |
| Modal width | `min(740px, 100vw - 40px)` |
| Modal padding and radius | 26px and 24px |
| Maximum height | `100dvh - 40px` |
| Body layout | Grid with 18px gap |
| Header coverage block | 16px padding, 15px radius, two columns with 20px gap |
| Coverage text | 16px / 700 / 1.4; product caption 10px |
| Premium group | Three auto-sized columns, 18px gap, 20px leading inset |
| Premium labels | 10px / 1.5 |
| Premium values | Both 17px / 700 / 1.4 with tabular numerals |
| Detail section grid | Two equal columns, 14px gap |
| Detail section | 17px padding and 14px radius |
| Fields within section | Two columns, 15px row gap and 12px column gap |
| Member cards | Auto-fit columns with 160px minimum; 10px gap; 12px padding and radius |

The premium group includes network adjustment, gross premium and premium to be charged. The explanatory note belongs inside that group below the values, spanning its columns. Long field values wrap with `overflow-wrap: anywhere`.

At up to 760px the coverage and pricing header stack. At up to 560px the modal uses viewport minus 24px width, 18px padding and 20px radius; detail sections stack, while member cards use two columns. At up to 540px the pricing group uses two columns and network adjustment spans both. Keep the two monetary values at the same font size.

## 13. My Requests cards and progress

The list container has maximum width 1100px and padding 44px 40px 70px. At up to 1023px horizontal padding is 32px. At up to 767px it uses padding 30px 24px 50px.

Cards use three columns desktop, two at up to 1023px and one at up to 767px, with 18px gaps. The article has radius 18px and overflow hidden. Its main summary button has 24px padding. Follow-up actions are sibling buttons beneath it in a grid with 9px gap and padding 0 20px 20px.

Request action buttons have 12px padding, 10px radius, 9px icon gap and 12px / 600 / 1.5 text. The trailing arrow aligns to the far edge. Keeping the summary button and upload/KYC actions separate avoids nested buttons and ambiguous targets.

### Request progress

- Outer section: 16px padding, 14px radius.
- Heading: 13px / 650 / 1.5; current-stage pill: 10px / 550, padding 4px 8px, radius 6px.
- Six equal stage columns desktop, with centered labels and 9px marker-to-label gap.
- Marker: 36 × 36px circular frame; glyph 18px.
- Connectors: 2px thickness. Current marker has an additional 4px surrounding ring.
- Labels: 10px / 500 / 1.5; current label weight 750.
- At up to 600px: one vertical column, 12px marker-to-copy gap, 16px row separation and 11px labels.

The current and previous stages have distinct reached treatments, while upcoming stages remain separate. The progress section is read only. `aria-current="step"` and screen-reader descriptions distinguish current, reached and upcoming stages.

## 14. Shared dialogs and follow-up shells

Generic dialogs use native `<dialog>`, radius 22px, 26px padding, width `min(520px, 100% - 36px)` and maximum height `100dvh - 48px`. Header content is a flex row with 18px gap and 18px bottom margin. Titles use 22px / 1.35 with -0.6px tracking. Backdrops use blur; dialogs enter over 180ms.

Follow-up dialogs override this shell:

| Part | Desktop | Up to 600px |
| --- | --- | --- |
| Width | `min(820px, 100vw - 32px)` | `100vw - 18px` |
| Maximum height | `min(90dvh, 900px)` | `94dvh` |
| Radius | 23px | 18px |
| Header padding | 22px 25px 17px | 17px 16px 14px |
| Title | 21px | 18px |
| Scroll area padding | 23px 25px | 17px 16px |
| Footer padding | 16px 25px | 13px 16px |
| Footer button height | Minimum 43px | Same minimum |
| Primary button width | Minimum 190px | Minimum 165px |

The follow-up shell is a flex column with an independently scrolling middle, non-shrinking header and footer, and no outer content overflow. Busy operations disable dismissal. Native dialog handling restores focus to the opening control or an appropriate surviving request-card trigger.

## 15. Document upload components

The upload modal combines an introductory message, decorative ID examples, dropzone, selected-file list, optional preview and actual per-file upload progress.

- Dropzone: centered grid, 9px gap, padding 25px 16px, 1.5px dashed outline and 14px radius. Mobile padding is 21px 12px.
- Dropzone title: Manrope 14px / 650 / 1.5. Supporting copy: 11px / 1.6, centered.
- Browse action: minimum height 38px, 12px text and 4px top separation.
- File list: 9px gap, 17px top margin.
- File row: 12px padding, 12px radius and 11px gap; content can wrap while the action icons remain available.
- File name: 12px / 600 / 1.5; metadata: 10px with 3px top separation.
- Preview enclosure: 14px padding, 12px radius and 12px top margin; modal preview image or iframe maximum height 280px.
- Upload progress bar: 6px high, with 10px status text.

New valid attachments scroll smoothly into view within the modal, only by the distance needed to reveal the added file. Invalid or duplicate additions do not trigger the reveal. Reduced motion uses immediate scrolling. Selected, uploading, confirmed and failed rows remain distinguishable through labels and indicators.

The ID examples are decorative and do not specify front or back requirements. File previews use temporary blob URLs and release them when the preview unmounts.

## 16. KYC components

### Member tabs

The KYC step selector wraps to use the available width rather than reserving empty trailing space. It is flex with wrapping, 8px gap and button flex `1 1 125px`. Each button has minimum height 60px, padding 10px 12px, radius 11px, 8px internal gap and 11px / 550 / 1.4 text.

Member avatars are 29 × 29px. Relationship and age are 9px secondary text. Names wrap rather than forcing a wider modal. Current step and locally complete step are separate states. Completed tabs use a stronger surface treatment without adding a completion tick. Keep the screen-reader completion description.

### Questions and answers

| Part | Specification |
| --- | --- |
| Step title | Manrope 23px / 750 / 1.4; 21px mobile; tracking -0.5px |
| Section counter | 9px uppercase with 0.8px tracking |
| Step supporting copy | 11px |
| Question block | 17px vertical padding with section separator |
| Question legend | 13px / 550 / 1.7; 12px bottom margin |
| Answer layout | Three equal columns, 9px gap |
| Answer card | Minimum height 41px; padding 10px 12px; radius 9px |
| Answer label | 12px / 500; 11px mobile |
| Detail textarea | Minimum height 86px; padding 11px 12px; radius 10px; 12px / 400 / 1.7; no manual resize |
| Detail label | 11px / 1.7; 7px separation |
| Review row | 13px padding, radius 11px, gap 10px and 12px body text |
| Declaration | 12px / 1.8; 17px checkbox; 10px gap |

Submitted answers use expandable sections with radius 13px. Their summary rows have 14px padding, 10px gap and 13px / 600 text. Read-only question and answer copy uses 12px / 1.7. Detail text preserves line breaks and wraps long content. Family background follows the same leading alignment as member sections.

## 17. Loaders, notifications and feedback

`PageLoader` supports a full operation overlay and an embedded requests-region variant. The full loader is fixed to the viewport, centered with 24px padding. The embedded version remains in normal flow with minimum height 300px and padding 36px 16px, preserving navigation and the page heading.

| Loader part | Size or timing |
| --- | --- |
| Artwork frame | 112 × 112px |
| Heart frame | 68 × 68px; radius 23px |
| Heartbeat glyph | 38px |
| Orbit inset | 7px |
| Loading dots | 3 × 3px with 3px gap |
| Decorative track | 150 × 3px; moving segment 40% width |
| Full loader heading | 23px / 1.4 |
| Embedded loading label | 15px / 550 / 1.5 |
| Supporting text | 12px |
| Halo cycle | 2s |
| Orbit cycle | 1.8s |
| Heartbeat cycle | 1.6s |
| Decorative track cycle | 1.4s |

My Requests shows the embedded loader with Loading requests. Creation uses the operation loader until its write sequence finishes. Catalog reads are quiet while loading; failures show an inline retry component instead of a technical loading banner.

Errors combine an icon, readable text and an available next action. Notifications use a polite live region; member removal exposes Undo. Avoid using a decorative loader track as a claim of measured network progress. The upload count is based on file confirmations.

## 18. Motion specification

| Interaction | Current behaviour |
| --- | --- |
| Route change | Old and new root snapshots crossfade over 380ms, ease-in-out |
| Form entrance fallback | 340ms opacity arrival where route crossfade has not suppressed it |
| Quote answer update | 220ms opacity appearance |
| Plan hover | 180ms; up to 2px upward movement |
| Coverage action hover | 180ms; up to 2px upward movement |
| Dropdown appearance | 150ms ease-out with 3px vertical arrival |
| Dropdown chevron | 180ms rotation |
| Calendar opening | 160ms ease-out |
| Generic dialog opening | 180ms |
| KYC question arrival | 220ms ease-out with 4px upward arrival |
| API spinner | 1s linear rotation |
| Premium counting | Increments of 50, maximum 900ms display animation |
| Uploaded-file reveal | Native smooth scrolling within the modal |

Route transitions retain the previous view until the next view exists. Do not insert an empty screen or a timed delay between steps. Once route crossfade is enabled, local entrance effects are suppressed to avoid animating the new step twice. Reduced-motion rules disable route and decorative movement and make numeric updates immediate.

## 19. Responsive behaviour reference

Breakpoints are component-specific. The same width can trigger both a layout change and a more specific component override.

| Width | Main current changes |
| --- | --- |
| Up to 1199px | Smaller landing coverage icon tiles and labels |
| Up to 1023px | Narrower create sidebar, two-column request list and adjusted landing split |
| Up to 767px | Single-column landing and create layout, one-column request list, compact header and larger text-entry font |
| Up to 760px | Saved summary pricing stacks below coverage |
| Up to 600px | Vertical request progress, compact follow-up dialogs and smaller Plans text |
| Up to 560px | Saved summary detail sections stack; modal insets reduce |
| Up to 540px | Summary network adjustment spans above the two amount columns |
| Up to 440px | Plans choices become one-column cards |
| Up to 375px | Additional brand compaction |

Avoid a single global rule that forces every card, label or modal to scale identically. Test long names, multiple members, large premiums and translated text when making responsive changes.

## 20. Accessibility and RTL requirements

- Preserve native buttons, links, radio inputs, fieldsets, legends and dialog semantics.
- Visually hidden legends and status labels remain available to assistive technology.
- Keep visible keyboard focus, field-error associations and focus on the first invalid answer.
- Keep Escape, backdrop and close-button behaviour consistent, with dismissal disabled during active follow-up writes.
- Restore focus when a dialog closes, including when a status change removes the original trigger.
- Retain status announcements for loaders, toasts and changing steps without announcing every intermediate animated number.
- Respect `prefers-reduced-motion` and forced-colour browser modes.
- Use logical spacing and leading alignment so Arabic follows RTL without manually reversing every component.
- Keep email, phone and the explicitly controlled premium row direction readable.
- Rotate only directional icons in RTL; do not rotate person, health or plan symbols.
- Keep the logo's text ordering intentional and preserve the skip-to-content link.

## 21. Component maintenance checklist

1. Locate the JSX component and its active classes before changing CSS.
2. Check later overrides and every matching breakpoint; do not copy a dimension from an inactive legacy selector.
3. Reuse the shared font families, controls, dialogs and icons.
4. Preserve the specified 30px plan glyph and 55px circular container unless a design change explicitly replaces them.
5. Keep review section heights aligned and prevent empty estimate spacing from returning.
6. Keep create actions in normal flow and preserve the responsive quote panel.
7. Give long text room to wrap; use ellipsis only where it is already an intentional member-tab behaviour.
8. Retain keyboard, disabled, busy, invalid and reduced-motion states when adding hover styling.
9. Update this reference when changing the current typography, dimensions or component interaction contract.

This document describes the active customer interface. Earlier table views, OTP screens, initial document stages and removed illustration-heavy choices are not current design requirements.

## 22. Color theme and semantic tokens

The application uses a healthcare-oriented theme of deep teal actions, pale mint supporting surfaces, white cards and a lightly tinted page canvas. Strong text, quieter secondary copy and restrained outlines establish hierarchy. The theme is defined by semantic CSS custom properties in `src/styles/global.css`; some later component rules also use literal colors.

### Core palette

| CSS token | Value | Role |
| --- | --- | --- |
| `--health-primary` | `#08675F` | Main actions, selected outlines, interface icons and important values |
| `--health-primary-hover` | `#07564F` | Hover on primary actions and completed KYC tabs |
| `--health-primary-soft` | `#E6F4EE` | Selected cards, supporting icon frames and subtle emphasis |
| `--health-ink` | `#103B36` | Headings and strong text |
| `--health-body` | `#244A43` | Main body copy |
| `--health-muted` | `#526B65` | Descriptions, labels, hints and metadata |
| `--health-canvas` | `#F6FAF8` | Application page background |
| `--health-surface` | `#FFFFFF` | Cards, controls and dialogs |
| `--health-border` | `#D7E5DF` | General outlines and separators |
| `--health-control-border` | `#76958B` | More visible input outlines |
| `--health-gold` | `#E7C88C` | Available secondary accent token; not a universal component accent |
| `--health-success` | `#16704A` | Success semantics |
| `--health-warning` | `#8A5B12` | Warning semantics |
| `--health-error` | `#B42318` | Invalid controls and error copy |
| `--health-error-surface` | `#FFF1EF` | Error surface token |
| `--health-focus` | `#08675F` | Keyboard focus outline |

The current application has one theme. Language switching changes font stacks and direction rather than selecting a different palette. There is no implemented dark-mode theme switch.

### Supporting colors

| Element | Value | Use |
| --- | --- | --- |
| Input placeholder | `#62786E` | Visible placeholder copy |
| Text selection | `#C9E7DA` | Selected text background |
| Scrollbar thumb | `#9AB8AC` | Resting scrollbar |
| Scrollbar hover | `#648E7F` | Hover state |
| Scrollbar active | `#08675F` | Dragged or active scrollbar |
| Scrollbar track | `#EDF4F0` | Track behind the thumb |
| Quote live indicator | `#159B7A` | Small active dot |
| Quote indicator ring | `#E3F3EB` | Ring around the dot |
| Quote answered-row hover | `#F0F7F3` | Whole-row edit affordance |
| Disabled family option surface | `#F2F5F3` | Unavailable relation option |
| Disabled family option text | `#98A59F` | Unavailable option copy |
| Disabled family option border | `#DFE6E2` | Unavailable option outline |

Literal component colors coexist with the semantic tokens. When changing the theme, inspect these literals as well as `:root`; changing only the primary token will not replace every gradient or supporting surface.

## 23. Component surfaces and color application

### Header and landing

The header uses the main surface, a general border along its bottom, ink brand text and a primary-colored Health label and Heartbeat symbol. Primary header actions use theme tokens; the language control is visually lighter. The account trigger is a white circular control, with primary-soft emphasis and primary outline when hovered or expanded.

Coverage actions use a near-white surface (`rgb(255 255 255 / 92%)`) with `#C4D9D1` outlines. Their icon tiles use primary-soft with primary glyphs. Hover uses primary-soft, a primary outline and subtle elevation; active uses `#D5EDE3`. The small upper-corner arrow remains secondary to the label.

The hero care pill uses a translucent near-white surface with `backdrop-filter: blur(14px)`. Its border and shadow separate it from the photograph without a solid rectangular banner. The hero itself uses the primary-soft surface as its image fallback.

### Form controls and Plans

Text fields and standard choices rest on white surfaces. Inputs use the stronger control-border token. Selected options use primary-soft, a primary outline and an additional 1px inset emphasis. Invalid input borders use the error token; helper and explanatory text use muted copy.

Plan cards rest on white. Their circular icon containers use primary-soft. The selected card uses primary-soft while its icon circle and percentage badge switch to white. The Selected pill uses primary with white text. Titles remain ink and descriptions remain muted. These distinctions complement the native radio selection and do not replace it.

Primary buttons use primary fill, white text and a matching border. Hover uses primary-hover; active uses ink. Secondary buttons use the surface and general border, with primary-soft emphasis on hover. Disabled standard buttons use opacity 0.6 and remove their shadow.

### Quote sidebar

The quote card has a white surface and a slightly emphasized `#C8DFD3` outline. Its joined coverage tile uses `#EAF6EF`, with `#D2E9DC` boundaries. The estimate uses `linear-gradient(145deg, #FFFFFF 20%, #F0FAF5)`.

Premium values and the range track use primary. The person-count badge uses `#E6F3EC` with `#3D7564` copy. The separator and annual-estimate caption are muted. Review-required copy uses `#73551B`. The note uses muted text and a small information icon rather than a separate promotional panel.

Answered rows use a quiet resting surface and reveal whole-row emphasis on hover or keyboard focus. The saved-answer check changes to a pencil affordance on hover or focus within the row. This interaction applies to existing answers; empty values do not expose direct-add plus controls.

### Saved summary and progress

The summary coverage header uses `linear-gradient(115deg, #EAF7EF, #F7FBF9)` with `#D7E9E1` border. Gross premium uses `#426F61`; premium to be charged uses primary. Both amounts retain the same typography. Their supporting labels are muted, with `#216B58` on the charge label.

Detail sections are white with `#E1EBE6` outlines. Member cards use `#F8FBF9` and `#E0EBE5` outlines; hover changes to `#F0F8F3` with `#A9D2BF` outlines.

Upcoming progress markers use the main surface and general border. Reached markers use primary-soft with primary outlines. The current marker uses primary with white glyph and a 4px primary-soft halo. Reached connectors use primary; upcoming connectors use the general border. Current text also becomes heavier, so the distinction is not based on color alone.

### Follow-up dialogs and feedback

Follow-up introductions use `linear-gradient(120deg, #E9F6EE, #F6FBF8)` with `#D6E9DF` outlines. Their icon frames are white. Header and footer separators use `#E4EEE8` and `#E2ECE6` respectively.

The upload dropzone rests on `#F7FCF9` with dashed `#9DC8B6` outline. While dragging, it uses `#E7F5ED` and primary outline. Confirmed file rows use `#F1FAF5` with `#CFE5D7` outline; failed rows use `#E8CAB1` outlines and readable failure text.

KYC tabs rest on white with `#DCE7E0` outlines. Active incomplete tabs use `#E9F6EE`; completed tabs use primary with white copy. Completed hover uses primary-hover. Read-only expandable section headers use `#F4FAF6`.

Follow-up errors use `#FFF9EF`, `#EBCFB2` outlines and `#80541B` copy. Catalog and request-operation warnings use `#FFFAF0`, `#E8D8AD` outlines and `#73551B` copy. Keep their icon, wording and retry affordance; these are intentionally distinct from the stronger input-validation error treatment.

## 24. Borders and shape system

### Border specification

| Element | Border treatment |
| --- | --- |
| Standard card, dialog and header separator | 1px solid general border or component-specific subtle outline |
| Text inputs and dropdown triggers | 1px solid control-border token |
| Selected option or plan | Primary outline plus 1px inset emphasis |
| Global keyboard focus | 3px solid focus outline with 4px offset |
| Focused text input | 2px outline with 2px offset |
| Focused quote answer row | 2px outline with 1px offset; child button outline suppressed to avoid duplication |
| Upload dropzone | 1.5px dashed outline |
| Range endpoint | 2px outline around a 9px circle |
| Request progress connector | 2px line |
| Full-size scrollbar thumb | 2px track-colored border around thumb |

Avoid increasing all outlines to the same weight. Card outlines separate surfaces; control outlines identify editable fields; focus outlines identify keyboard location; selected inset outlines identify choice state.

### Radius specification

| Shape | Typical radius |
| --- | --- |
| Text inputs and main buttons | 12px |
| Main editor card and quote card | 20px |
| Landing coverage action | 16px |
| Plan card | 14px |
| Plan icon container | 50%, circular |
| Plan adjustment badge | 7px |
| Plan Selected pill | 20px |
| Quote joined cover and estimate block | 13px on the outside corners; square shared join |
| Quote answer row | 9px |
| Request card | 18px |
| Saved summary dialog | 24px desktop, 20px narrow |
| Generic dialog | 22px |
| Follow-up dialog | 23px desktop, 18px narrow |
| Calendar popover | 18px |
| Dropdown popover | 14px |
| Dropdown option | 8px |
| KYC answer | 9px |
| KYC textarea | 10px |
| Upload file row | 12px |

Use circles for identity, progress and small icon actions. Use rounded rectangles for fields and cards. The organic hero edge is an intentional landing-specific exception rather than the default component shape.

## 25. Elevation and overlays

Shadows use a common dark green-tinted base and low opacity. Small cards have restrained shadows; floating controls and dialogs have stronger elevation. Exact current declarations follow.

| Surface | Shadow |
| --- | --- |
| Shared editor token | `0 12px 36px rgb(16 59 54 / 6%)` |
| Quote card | `0 8px 30px rgb(16 59 54 / 6%)` |
| Landing action resting | `0 2px 8px rgb(16 59 54 / 3%)` |
| Landing action hover | `0 6px 18px rgb(16 59 54 / 7%)` |
| Plan card hover | `0 7px 18px rgb(16 59 54 / 8%)` |
| Request card hover | `0 6px 24px rgb(16 59 54 / 7%)` |
| Account popover | `0 10px 32px rgb(16 59 54 / 13%)` |
| Dropdown panel | `0 12px 35px rgb(16 59 54 / 14%)` |
| Calendar | `0 12px 48px rgb(16 59 54 / 16%)` |
| Generic modal | `0 24px 100px rgb(16 59 54 / 16%)` |
| Open dropdown ring | `0 0 0 3px rgb(8 103 95 / 8%)` |

Generic dialog backdrops use `rgb(12 40 36 / 37%)` and 4px blur. The saved summary inherits the more specific personal-summary backdrop of `rgb(12 40 35 / 28%)` and 5px blur. Native dialogs and popovers enter the browser's top layer; avoid replacing them with arbitrary large z-index values.

The main header uses z-index 30. The full operation loader uses z-index 100 and a fixed viewport enclosure. The embedded request loader resets position and stacking to remain inside the request region. Opening a dialog locks body scrolling; its own scroll area remains usable.

## 26. Interaction state matrix

| Component | Resting | Hover or focus | Selected, complete or busy |
| --- | --- | --- | --- |
| Landing coverage action | Compact icon and descriptive label | 2px lift, outline emphasis and shadow | Active returns to baseline; activation opens creation |
| Form option | Label plus optional icon/helper | Outline emphasis; visible keyboard focus | Filled surface and inset outline; radio input stays checked |
| Plan card | Centered icon, title, description and adjustment | 2px lift over 180ms | Selected pill, inset outline and inverted icon-frame emphasis |
| Primary button | Strong filled action | Darker fill; keyboard outline | Disabled opacity and no shadow; busy state blocks repeat work |
| Dropdown | Trigger with label and chevron | Trigger emphasis and keyboard outline | Expanded panel, 180-degree chevron rotation and selected-row indicator |
| Calendar date | Compact day button | Date surface emphasis | Selected fill and weight; today inset indicator; unavailable dates opacity 0.32 |
| Sidebar answer | Existing value and saved indicator | Full-row focus/hover and pencil affordance | Route opens the relevant existing answer for editing |
| Request card | Product, coverage, members and compact footer | Subtle surface and elevation changes | Summary opens in dialog; follow-up buttons remain separate |
| Upload zone | Dashed target and Browse action | Drag surface emphasis | File-level uploading, confirmed or failed labels; controls disabled while busy |
| KYC step | Name, relationship and age | Subtle outline/surface emphasis | Completed filled tab; current outlined independently; no completion tick on tabs |
| Request progress | Upcoming marker | No navigation behaviour | Previous stages reached; one emphasized current marker |

Hover is an enhancement, not the only way to discover an action. Keep the label, full clickable target, cursor and keyboard state meaningful on touchscreens. Do not make read-only status trackers look like selectable form tabs.

## 27. Smoothness and layout stability

### Navigation and auto advance

Single-answer cover questions advance after a valid choice. The data update and route change happen without an artificial pause. `useRoute.ts` uses `flushSync` inside the browser View Transition callback so the new route is present in the captured incoming frame. A newer navigation skips an older pending transition.

Old and new root snapshots fade over 380ms with `ease-in-out` and `mix-blend-mode: plus-lighter`. The browser transition group has no separate animation. The `data-route-motion="crossfade"` attribute suppresses local editor, intro, hero and earlier detail-panel entrance effects after crossfade activation. This prevents the step appearing and then replaying an entrance animation.

The previous view remains available until the next exists. Do not implement smoothness by unmounting the form, waiting with `setTimeout`, and then mounting the next stage. Route scroll reset is immediate and heading focus uses `preventScroll`; the crossfade supplies visual continuity.

### Amounts and file reveal

The amount uses tabular numerals so changing digits keep consistent advances. Range endpoints stay intact while their wrapper may wrap on a narrow panel. Empty states remove the decorative track and badge rather than reserving the filled-state height. A new priced-person count can restart the animation even when the amount happens to be unchanged.

Document attachment reveal uses the row's bounds relative to the modal viewport and scrolls only the missing distance. It does not scroll the full page or reset the modal to its top. Keep the file queue mounted so users can see confirmation and failure states during retries.

### Spatial consistency

- Keep review cards stretched to their row height without filling them with irrelevant content.
- Let landing coverage cards size from copy and avoid minimum-height leftovers from older rules.
- Use shared baseline alignment for the AED prefix and both range amounts.
- Keep gross and charged premium typography identical; use placement and semantic emphasis to distinguish their roles.
- Keep the request loader in the card region and creation loader in its operation context.
- Use viewport-aware popover positioning, dynamic viewport heights and internal modal scrolling to avoid clipped controls.
- Preserve wrap rules for member names, translated labels, error text and long filenames.
- Avoid animating dimensions on core form layout; animate opacity or small transforms for short feedback.

The measurements and behavior in sections 3–20 remain part of this full specification. Together with the palette, borders and state definitions above, they describe the current design system rather than a collection of isolated screen mockups.

## 28. Manual entry and Emirates ID assisted entry

These screens precede the normal guided form. The source of their layout and states is `IdentityEntry.tsx` with `identity-entry.css`, loaded after the other application styles.

### Method-choice screen

| Element / selector | Implemented specification |
| --- | --- |
| Main `.identity-entry` container | Maximum width 1120px; centered; padding 46px 36px 64px |
| Method-choice container `.is-method-choice` | Maximum width 820px, retaining container padding |
| Heading block | Maximum width 720px; 28px bottom margin |
| Main heading | Heading family; `clamp(26px, 3vw, 37px)`; inherited weight 750; line height 1.2; tracking -1px; 12px vertical margins |
| Supporting paragraph | Body family; 14px; inherited normal weight; line height 1.8; muted text |
| Method grid | Two equal `minmax(0, 1fr)` columns; 20px gap |
| Method card | Flex column; 23px padding; 1px solid general border; 20px radius; surface background; leading text alignment |
| Illustration area | Full width; 135px height; centered; 18px bottom margin |
| Illustration image | `object-fit: contain`; width 100%; maximum width 185px; height 130px |
| Method title | Heading family; 18px; inherited weight 750; tracking -0.4px; 10px bottom margin |
| Method description | Body family; 13px / 400 / 1.8; maximum width 350px; 20px bottom margin |
| Card action row | Full-width flex row; 20px gap; automatic top margin; 17px top padding; 1px divider; 13px / 650; primary text |
| Return-home link | Inline flex; 7px gap; 24px top margin |

The manual illustration is `src/assets/Manual form entry with teal pen-2.png`. The ID illustration is `src/assets/Overlapping Emirates ID Cards-1.png`. These are illustrative images; plan and family components continue to use the app's icon library.

Hover raises the card by 3px and emphasizes its border and shadow over 180ms. Its illustration moves up 2px and scales to 1.025 over 220ms. Press returns the card itself to baseline. Reduced motion removes both transforms.

At up to 767px, outer padding becomes 30px 22px 45px, card padding becomes 18px, titles become 16px and the two-column gap becomes 14px. Only at up to 520px do method cards stack into one column with a 360px maximum grid width. Illustration areas become 112px high with 14px bottom margin; images become 110px high and maximum 160px wide.

### Initial ID upload screen

| Element | Specification |
| --- | --- |
| Screen grid | Flexible main area plus 250px aside; 24px gap; start alignment |
| People panel | 23px padding; 1px general outline; 20px radius; surface background |
| Panel heading row | Flex with wrapping; 10px gap; 20px bottom margin |
| Panel heading | 17px; inherited heading family and weight |
| Attached-count badge | 11px; 5px 9px padding; 7px radius; primary-soft surface |
| Person card grid | `repeat(auto-fit, minmax(min(100%, 235px), 1fr))`; 14px gap |
| Person card | 17px padding; 1px general outline; 14px radius; 18px scroll margin |
| Person heading | Flex row; 10px gap; 14px bottom margin |
| Person icon | 37 × 37px circle; primary glyph on primary-soft surface |
| Role caption | 10px / 1.5; muted |
| Person name | Heading family; 14px / 1.5; inherited weight 750; long names wrap |
| File target | Minimum height 115px; 17px 10px padding; 7px gap; 1px dashed `#A8C9BB` outline; 11px radius |
| File target label | Body family; 12px / 550 / 1.6; centered and wrapping |
| File target metadata | 10px / 1.6; muted |
| File actions | Flex row; 10px gap; 10px top margin; links 11px |
| Read/upload status | 11px / 1.6; 6px icon gap; 10px top margin |
| Add-member region | 20px top margin and padding; 1px top divider; 12px gap |
| Add-member button | Minimum height 40px; 12px text; aligned to leading side |
| Explanatory aside | 23px padding; 18px radius; 1px general border; primary-soft background |
| Aside title | 17px; 10px bottom margin |
| Aside description | 12px / 1.9; 14px bottom margin |
| Aside secondary text | 11px / 1.8; 14px top padding with divider |
| Footer | Flex row; 15px gap; 22px top margin; buttons 12px |

The file input covers the full upload target and remains focusable. Its focus-within outline is 3px with 3px offset. Disabled targets use opacity 0.7. Dragging, reading and uploading use primary outlines and `#F7FCFA` surfaces. Ready and uploaded use `#ABD5C3` outlines with `#F4FBF7` surfaces; failed cards use `#D8B693` outlines and warning-colored status text.

Use the single Add member action to open the relationship picker. Do not restore a permanently visible bank of relationship toggles. Relationship modal options are full-width rows with 15px padding, 12px gap, 12px radius and 1px general border. Their labels are 14px / 600; descriptions are 10px / 1.6 with 4px separation. Disabled options use opacity 0.45 and a not-allowed cursor.

The alternative to reading IDs belongs in the aside below a divider: 20px top margin, 16px top padding, 11px supporting text and an 11px action. It does not compete with the primary footer action. The current aside explains that IDs will be reviewed to autofill the form and that the user can check details before submitting.

At up to 767px, the upload screen stacks into one column with a 17px gap. The people panel uses 17px padding and the aside 18px. Footer content adapts through wrapping/column layout rather than a fixed-height bar.

### Follow-up per-person uploads and background notices

The Emirates ID Required dialog uses the shared follow-up shell and per-person ID cards. Each member's file state remains visible. Upload remains disabled until the required slots are filled; uploading and confirmation are shown per person. The initial request's nonblocking upload queue appears in expandable notices rather than replacing the request screen.

Background notice container: maximum width 1100px, centered, padding 15px 36px 0; mobile horizontal padding 22px. A notice uses 13px 16px padding, 12px radius, 1px general border and 10px bottom margin. Its summary is a 12px flex row with 9px gap; details use 11px / 1.7. Individual file rows use 12px vertical padding, 9px gap, a top divider and 10px top margin.

New person cards enter over 220ms from opacity 0.4 and a 5px vertical offset. Confirmed icons enter over 400ms from opacity 0 and scale 0.7, using `cubic-bezier(0.2, 0.8, 0.2, 1)`. Reduced motion disables both effects. These indicators reflect the actual operation state.

## 29. Exact form section outlines and sizing hierarchy

The following values describe the active CSS cascade, not generic design recommendations. Surface, field and focus outlines serve different purposes.

| Component / selector | Border | Radius | Padding / layout |
| --- | --- | --- | --- |
| `.editor-surface` | `1px solid #E7EFEA` | `var(--radius-card)` = 20px | Active inquiry override: 22px; compact inquiry rules: 18px |
| `.member-editor` | `1px solid #E7EFEA` | 20px | Later override: 20px; separate member header and fields |
| `.stage-review .review-content` | No enclosing extra outline | None | Two columns; 16px gap; stretch paired sections |
| `.stage-review .review-section` | `1px solid var(--health-border)` | 14px | 17px; `#FCFEFD` surface |
| `.form-actions` | Inherited outlined action enclosure | 14px | 12px 14px desktop; 16px top margin; normal document flow |
| `.choice-field` | 0 | None | Fieldset reset: zero padding/margin; no redundant outer frame |
| `.option` | `1px solid var(--health-control-border)` | 12px | Active compact default: 13px 14px; 12px gap; minimum height 62px |
| `.field > input` | `1px solid var(--health-control-border)` | 12px | Height 50px; padding 12px 14px; full width |
| `.date-control` | `1px solid var(--health-control-border)` | 12px | Height 50px; shared border around text input plus calendar button |
| `.custom-select-trigger` | `1px solid var(--health-control-border)` | 12px | Minimum height 48px; padding 12px 14px |
| `.request-summary-section` | `1px solid #E1EBE6` | 14px | 17px; white surface |
| `.request-summary-person` | `1px solid #E0EBE5` | 12px | 12px; 9px content gap |
| `.kyc-question` | `1px solid #E4ECE7` on top | None | 17px vertical padding; no additional enclosing card |
| `.kyc-answer-detail textarea` | `1px solid var(--health-control-border)` | 10px | Minimum height 86px; padding 11px 12px |
| `.identity-people-panel` | `1px solid var(--health-border)` | 20px | 23px desktop; 17px mobile |
| `.identity-person-slot` | `1px solid var(--health-border)` | 14px | 17px |

Review section headings are 14px in the active review override. Data rows use 11px text, 9px column gap, and `minmax(70px, .85fr) minmax(0, 1.15fr)` columns; rows are separated by a 10px grid gap. Review section titles have 17px bottom margin. Member avatars in review are 36px. At up to 767px, review becomes one column with a 12px gap. An earlier 16px review heading declaration is overridden and should not be copied as the current value.

Field labels have 10px bottom margin. Errors add 8px above their message; hints add 7px. Do not stack an extra card border around every label, error or fieldset. A selected tile adds an inset 1px primary shadow to its existing 1px primary border without changing the layout dimensions.

### Member editor internals

The member editor heading aligns title and Remove action at the top with a 16px gap and 24px bottom margin. Its title is 24px / 750 / 1.3 with -0.8px tracking before contextual mobile overrides. The role caption is 10px uppercase, 1px tracking, line height 1.4, 9px leading padding and a 3px leading accent. This small caption accent is distinct from a full-card decorative leading border.

The desktop member field grid has columns `1fr 1fr 1.05fr`, a 16px gap and top alignment. Its gender choices use a compact 8px grid gap. The current gender UI uses symbols, not character portraits; spouse gender remains a user-selectable value. Remove is an 11px text action with a minimum height of 32px and a 6px icon gap; hover uses the error color.

## 30. Control interaction and validation contract

### Text inputs

Text inputs use body typography, ink text, white surfaces and a 1px control outline. Their CSS line height is `normal`. The root placeholder is `#62786E` at full opacity. Resting borders become primary on hover over 160ms. Focus uses a 2px primary outline with 2px offset; the global focus-visible rule remains the fallback for other controls. Invalid inputs use the error border and a separately associated error message.

Error text is 11px / 1.5, with a 14px filled warning glyph, 5px gap and 8px top margin. Helper text is 10px / 1.5. Labels, hints and errors have real IDs and input associations in `TextField`; these are not floating labels. Typed mobile input text increases to 16px at the mobile breakpoint while compact metadata stays smaller.

### Dates

The displayed entry format is DD/MM/YYYY; the model uses an ISO date-only string. Input mode is numeric, maximum displayed length is 10, and date entry stays LTR. The input inside the shared date shell has no extra border or outline; focus belongs to the shell. The calendar trigger has minimum width 44px, 8px padding, a 20px glyph and trailing corner radius `0 12px 12px 0`.

The age tag is a noninteractive 10px / 1.5 badge with 5px 9px padding, 6px radius and 8px top margin. Opening an empty calendar shows the current month/year and outlines today without selecting it. Header controls allow year and month selection; year pages contain 12 years, and month/year grids contain three columns. Day buttons use seven columns. Future dates are disabled. Clear resets the value. Closing restores focus to the calendar trigger. Day arrow keys move within the displayed month; this is not a native browser date-picker UI.

### Choices, dropdowns and buttons

Choice cards retain native radios across the full tile, with opacity 0; checked state is represented by the tile and optional Selected pill. Radio focus produces a 3px outline with 3px offset around the tile. Marital-status labels are centered; the remaining ordinary option labels use their component's leading alignment. No visible top-right radio circle is required.

Custom dropdown triggers have their own hover, open, invalid and keyboard states. The panel uses a native popover and viewport-aware coordinates. Options and search belong inside the popover; do not replace it with a browser-native select solely for appearance. Search, highlighted option, committed selection and empty results are separate states. An open trigger gets a 3px translucent primary shadow; invalid state gets an error border.

Standard buttons use 14px / 600 / 1.4, 12px radius, minimum height 48px, padding 12px 20px and a 10px internal gap. Form footer overrides reduce these to minimum height 44px and 13px text. Primary uses filled teal and a small shadow; secondary uses white and a general outline. Hover, active, focus and disabled remain distinct. Standard disabled opacity is 0.6; follow-up footer buttons override this to 0.5. Busy operations block repeat activation. `PrimaryButton` defaults to `type="button"`; submission is explicit. Edit controls must remain non-submitting.

## 31. Spacing, density and overflow rules

There is no declared universal spacing-unit token or utility scale. Shared geometry is carried by classes and component-specific literals. The following are observed role values; they are not a claim that every component uses a single mathematical scale.

| Position | Owner and current spacing |
| --- | --- |
| Main form to quote panel | Inquiry container `gap: 32px`; tablet 22px; mobile column gap 24px |
| Label to control | Label `margin-bottom: 10px` |
| Two related fields | `.field-row` owns a 20px grid gap |
| Contact groups | `.contact-fields` owns a 22px gap |
| Member fields | Member grid owns a 16px gap |
| Question title to description | Description has 9px top margin |
| Description to choices | Later description rule gives 18px bottom margin |
| Question counter to content | Later progress rule gives 18px bottom margin |
| Editor to actions | Action bar owns 16px top margin |
| Review sections | Review grid owns 16px gap; mobile 12px |
| Saved summary sections | Body owns 18px gap; detail grid owns 14px gap |
| Member cards in summary | Grid owns 10px gap |
| Plan cards | Choice grid owns 14px gap; compact 9px |
| Initial ID slots | Person grid owns 14px gap |
| KYC tabs | Wrapping flex container owns 8px gap |

Prefer content-driven heights for coverage actions, metadata and summaries. Height 50px is a deliberate text-field dimension; a minimum height on an option is not a fixed card height. Plan cards keep minimum heights to align their content and badges. Do not apply those heights to unrelated request cards.

Grid children use `min-width: 0` and `minmax(0, 1fr)` where declared. Summary values, member names and file names wrap. The family switching strip deliberately scrolls horizontally and truncates its compact name line; expanded/read-only member cards instead allow wrapping. Modals and popovers constrain their height to the viewport, with internal scrolling where needed.

The page uses document scrolling rather than sticky create actions. The create sidebar is static in the current simplified layout. Modal body locking uses `body:has(dialog[open]) { overflow: hidden; }`. The global stable scrollbar gutter is disabled specifically while the landing is present, so the hero fills available width without a reserved blank strip.

## 32. Responsive and language details

Responsive rules are carried by component CSS. Desktop, tablet and phone are convenient descriptions, not device detection. Check all matching media rules because the project has accumulated historical overrides.

Additional assisted-entry breakpoints supplement section 19: 767px stacks the upload main/aside but retains two method cards; 520px stacks method cards. The saved summary has separate 760px, 560px and 540px changes; Plans has 600px and 440px changes. Do not merge these into one breakpoint without evaluating each component.

Fonts are local variable-font packages, with arbitrary weights used in the source rather than only 400/700. Latin heading and body stacks switch to Noto Sans Arabic first under `[dir='rtl']`. Use logical `margin-inline`, `padding-inline`, border-inline and inset-inline values as the source does. Brand text deliberately stays LTR. Explicit date and premium-row direction preserves numeric order. Directional arrows rotate, while person, shield, health and plan icons stay upright.

Most typography and geometry use px; fluid titles use `clamp()` with vw, while overlays use vw/dvh and container percentages. These px values are not a rem-based text scale. The document minimum width is 320px. Browser zoom can still scale the rendered interface.

## 33. Component and source map

| Source | Reusable design / UI responsibilities |
| --- | --- |
| `src/styles/global.css` | Semantic theme tokens, local font imports, global reset, typography inheritance, focus, scrollbars, RTL and global reduced motion |
| `src/styles/health-app.css` | Shared buttons, field shells, options, member editing, native dialog shell, calendar styles, landing/header, route crossfade |
| `src/features/health/requests/request-records.css` | Shared health loader and current review section grid, alongside earlier record-view CSS |
| `src/styles/customer-experience.css` | Current simplified form layout, live quote panel, request cards, summary modal, status progress and plan-card overrides |
| `src/features/health/requests/follow-ups.css` | Follow-up action buttons, dialog shell, upload feedback, editable/read-only KYC and responsive tabs |
| `src/features/health/identity/identity-entry.css` | Manual/ID cards, illustrations, member file slots, ID interaction states and background notices |
| `src/components/ui/CustomSelect.css` | Searchable custom dropdown trigger, panel, options and animation |
| `src/features/health/components/HealthFormControls.tsx` | TextField, DateField, ChoiceGroup, GenderGroup, Avatar, Status, ErrorText, Hint, Modal and PrimaryButton |
| `src/features/health/components/DateCalendar.tsx` | Year/month/day popover behavior, positioning, focus and date selection |
| `src/components/ui/CustomSelect.tsx` | Dropdown behavior, keyboard handling, search and positioning |
| `src/features/health/landing/LandingPage.tsx` | Brand/header composition and landing coverage entry actions |
| `src/components/layout/AccountMenu.tsx` | User trigger, account popover and My Requests entry |
| `src/features/health/inquiry/InquiryForm.tsx` | Guided cover, applicant, family, plans and final review composition |
| `src/features/health/inquiry/InquirySummary.tsx` | Your quote so far panel and editable answered rows |
| `src/features/health/inquiry/PremiumRange.tsx` | Estimated range formatting, animated count, priced-person badge and disclaimer |
| `src/features/health/requests/RequestList.tsx`, `src/features/health/requests/RequestSummaryModal.tsx` | Request cards and request-summary presentation |
| `src/features/health/requests/RequestProgress.tsx` | Read-only six-stage request progress |
| `src/features/health/requests/KycModal.tsx` | Member-based question steps, completion state, review and submitted answers |
| `src/features/health/requests/EmiratesIdModal.tsx` | Required per-person follow-up upload experience |
| `src/features/health/identity/IdentityEntry.tsx` | Entry method and initial per-person ID extraction experience |
| `src/components/ui/FilePreview.tsx` | Inline image/PDF document preview and blob lifecycle |
| `src/features/health/identity/useBackgroundIdentityUploads.tsx` | Expandable background upload progress notices |
| `src/components/ui/PageLoader.tsx` | Full operation and embedded loading variants |
| `src/app/routing/useRoute.ts` | Browser View Transition integration and route smoothness |
| `src/i18n/LanguageProvider.tsx`, `src/i18n/translations/identity.ts` | Localized interface copy; no external automatic translation service |

Design implementation uses React components, plain CSS, CSS custom properties, Flexbox, Grid, native dialog/popover APIs and Phosphor icons. There is no Tailwind, Bootstrap, Material UI, Ant Design, Framer Motion, external date-picker library or chart library implementing these components. Motion uses CSS animations/transitions, the browser View Transition API, native smooth scrolling and a small JavaScript premium-count timer. The font packages are `@fontsource-variable/inter`, `@fontsource-variable/manrope` and `@fontsource-variable/noto-sans-arabic`; the icon package is `@phosphor-icons/react`.

## 34. Reading this reference and keeping it current

This document records the source implementation reviewed on 26 November 2026. It is a code-derived design reference, not a new redesign, a browser-rendered measurement report or a WCAG conformance certification. Values described as inherited follow the applicable shared rule; do not assume an unstated line height, weight or spacing token.

`src/styles/global.css` remains the runtime token authority. `DESIGN.md` exists at the root and carries design context, but also contains historical revisions. This reference reconciles current active components and later overrides rather than treating every historical statement as current. Old table layouts, OTP screens, removed step rails and old portrait-based plan cards are not active specifications.

When a component changes, update its role, dimensions, font bundle, boundary, states, breakpoints and motion together. Preserve the difference between local completion and server confirmation. Keep loading, empty, invalid, disabled, selected, current, complete and failed states legible without relying on hover alone.

For future implementation checks, use the project's build and relevant focused UI checks. This documentation task does not modify runtime behavior, run a deployment or replace the existing technical/API guides.

