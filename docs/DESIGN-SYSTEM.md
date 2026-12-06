# Editorial design system — public website

The public website (everything under `app/(website)`, plus `/links`) uses one
design system, defined in `app/theme.css` (section "Editorial") and the shared
components in `components/website/`. Studio and the client portal keep their
own interface styles (top of `theme.css`); they are not affected.

Direction: a digital magazine and a personal brand platform in one. Esther is at
the centre, with authority, elegance, African identity and international
credibility. Typography carries the design. Photography is used where it tells
the story, not as decoration. Layouts use asymmetric grids, generous negative
space, thin rules and numbered sections, with no card grids.

## Palette

Every colour comes from Studio → Website → Theme (`settings.theme`), so the
client can adjust it without code. The defaults come from the 360 Masterclass
flyer.

| Token (Studio field) | CSS variable | Default | Used for |
| --- | --- | --- | --- |
| Ink | `--ink` | `#432102` | Body text, footer background |
| Deep | `--deep` | `#522607` | Hero, dark sections, primary buttons, the menu |
| Accent | `--brand-accent` | `#7F3D0E` | Italic emphasis, links on light backgrounds, hover states |
| Highlight | `--highlight` | `#F3AA14` | Gold buttons and rules on dark backgrounds |
| Surface | `--surface` | `#FBF3E4` | Cream sections, flyer mounts, registration panels |
| Paper | `--paper` | `#FFFFFF` | Page background |
| Muted | `--muted-ink` | `#6E5440` | Secondary text and labels |

No other colours are used on public pages. The one exception is red, which is
reserved for form error messages (a functional status colour).

Measured contrast (WCAG 2.2):

| Pair | Ratio | Use |
| --- | --- | --- |
| Ink on white / cream | 14.41 / 13.07 | Body text |
| Deep on white | 12.81 | Headings, primary buttons |
| Accent on white / cream | 8.15 / 7.39 | Emphasis, links |
| Muted on white / cream | 6.99 / 6.34 | Labels, secondary text |
| White on deep / ink | 12.81 / 14.41 | Dark sections |
| Deep on gold (gold button) | 6.45 | Buttons on dark sections |
| Gold on white | 1.99 | Never used for text — rules and fills only |

## Typography

- **Headings:** Times New Roman. **Body:** Verdana. Both are system fonts, so
  nothing is downloaded and nothing is paid for. Selected in Studio as Theme →
  Typography → "Classic system" (`fontPair: "system"`). The other pairs remain
  available as optional alternatives in Studio.
- **Display scale** (viewport-scaled, line-height about 0.9, tight tracking):
  `.t-giant` (statement and 404 headings, uppercase), `.display-xl` (page
  titles), `.display-lg`, `.display-md`, `.display-sm`.
- **`.t-statement`:** large paragraph type for the lead sentence of a section.
  Wrapped in `Words`, each word deepens in tone as it scrolls into view. The
  starting tone already meets 4.5:1.
- **`.t-label` / `.eyebrow`:** Verdana at 0.7rem, uppercase, 0.16em tracking.
  Used for metadata, dates and table labels.
- **`.marker`:** the section marker in the left column, "(03) SERVICES".
  `RenderBlocks` numbers sections automatically.
- **Emphasis:** text wrapped in `*asterisks*` in Studio renders as italic
  accent (`Emphasis`).

## Grid and spacing

- `.site-container` is at most 1560px wide, with a gutter of
  `clamp(1.25rem, 3.2vw, 3rem)`.
- `.ed-grid` has 12 columns. Section markers sit in columns 1–3 and content
  starts at column 4 or 5, which gives the asymmetric magazine layout.
- Section padding:
  - `.section-y` is `clamp(4.5rem, 8.5vw, 8.5rem)`.
  - `.section-y-sm` is smaller.
  - Two sections of the same tone in a row share a single gap.
- Tones: `.tone-paper`, `.tone-surface` (cream) and `.tone-ink` (deep brown,
  white type, gold buttons). Every section's tone is chosen in Studio.
- Square geometry throughout (Theme → Corners: "square"). There are no pill
  buttons, shadows, gradients or glass effects.

## Components (public)

| Component | File | Notes |
| --- | --- | --- |
| Header | `site-header.tsx` | <ul><li>Professional line on the left, wordmark in the centre ("Esther Karikari" on phones), and a Menu button.</li><li>From 768px the header also carries the "Work with Esther" button (Studio → Navigation → Header button); from 1536px, up to 3 quick links as well.</li><li>There is no floating button: on phones it covered body text. Phones reach the same link from the hero, the menu, the closing call and the footer.</li><li>Turns white over dark sections and becomes solid after scrolling.</li></ul> |
| Menu | `site-header.tsx` | <ul><li>Full-screen numbered menu (`role=dialog`).</li><li>Focus is trapped, Escape closes it, and page scrolling is locked.</li></ul> |
| Social profiles | `social-links.tsx`, `brand-icons.ts` | <ul><li>Each platform's own logo (Simple Icons, CC0) with its name: footer, contact page, link-in-bio; logos only in the menu.</li><li>Single colour, following the text colour. Profiles come from Studio → Social.</li></ul> |
| Footer | `site-footer.tsx` | <ul><li>Newsletter band, CTA, link columns (Studio → Navigation), social logos and legal links.</li><li>Large name wordmark.</li></ul> |
| Page header | `page-header.tsx` | Marker, title in `display-xl`, introduction set in the right-hand columns. |
| Hero (homepage) | `blocks-static.tsx` → `Hero` | <ul><li>Centred portrait in a gold hairline mount on deep brown, with the statement in large uppercase underneath; `*emphasis*` in the statement is set in italic gold.</li><li>Name, title, CTAs and a verified credential line.</li><li>`--overlap` in `theme.css` can set the statement across the photo, but this is off because the portrait is too busy behind type.</li></ul> |
| Hero (page opener) | `Hero` (`variant: banner`) | Title and lead paragraph with a 4:5 photograph. |
| Recognition | `Stats` (`layout: feature`) | The first figure is set very large; the rest follow as ruled rows. |
| Services | `ServiceRow` (`cards.tsx`) | Numbered index rows showing the title, summary, terms and the real action: <ul><li>"Book a time" → `/book/<slug>`</li><li>"Enquire" → `/services/<slug>` → `/contact?service=`</li></ul> |
| Masterclasses | `EventRow` | <ul><li>The whole flyer in a fixed 4:5 frame (`object-contain`, never cropped).</li><li>A facts table: date, time, place, fee, registration closing date.</li><li>Register / Full programme.</li></ul> |
| Engagements, topics | `Speaking`, `/speaking` | Numbered ruled rows. |
| Gallery | `Gallery` | <ul><li>Editorial: a large landscape photo, a portrait set lower, then a staggered row.</li><li>"Even row" layout also available.</li></ul> |
| Organisations | `Logos` | Ruled grid of greyscale logos with a name caption; colour on hover. |
| Reviews | `Testimonials`, `ReviewCard` | Shows only approved reviews; "Verified purchase" only when matched. |
| Pop-up | `popup-view.tsx`, `popup.css` | <ul><li>Flyer layout with a ruled facts list and a square reminder tab.</li><li>The reminder is one slim line on phones, steps aside while the footer is on screen, and is not shown on the masterclass pages.</li><li>The engine (targeting, frequency, countdown, analytics) is unchanged.</li></ul> |

## Writing

- Plain, specific wording taken from Esther's own profile and bio. No stock phrases, no emoji.
- Text arrows (← → ↗) are drawn as SVG (`arrow.tsx`), because phones can render them as emoji.

## Motion

- CSS only (scroll-driven animations where supported). No animation library,
  no scroll hijacking.
- Sections rise 28px as they enter. They are never faded or hidden, so text
  stays at full contrast.
- Photographs settle from a 1.12 scale.
- Statement words deepen in tone as they scroll into view.
- Openers move in on load without fading from invisible, so LCP is not
  delayed.
- `prefers-reduced-motion: reduce` turns all of it off.

## Studio

Everything stays editable in Studio:
- Theme colours, corners and typography.
- Navigation and the header button.
- Every page's sections, with their order, tone, layout, images and copy.
- Services, events, the pop-up, reviews and the profile.

Schema changes are additive, so existing pages remain valid:
- `Hero.statement` (optional text).
- `Stats.layout` (`row` | `feature`, default `row`).
- Gallery layout labels.
