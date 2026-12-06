# Editorial redesign — rebuild report (December 2026)

Branch: `redesign/editorial`. Production still runs release `0419d68`, and
nothing has been deployed. This redesign replaces the earlier "Japa" direction
entirely. Design system: [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md).

## References studied

- **kasiasiwosz.com (primary):** studied in a browser at 1440 and 390px.
  - Principles adopted:
    - A centred portrait under a giant uppercase statement.
    - A thin professional line, centred wordmark and Menu in the header.
    - A full-screen numbered menu.
    - "( 05 )" section markers in a left column, with content starting about
      a third of the way across the grid.
    - Statement paragraphs whose words deepen on scroll.
    - Numbered process/index rows with huge numerals and thin rules.
    - A square fixed consultation button.
    - A logo wall.
    - A dark footer with CTA, columns and a giant name.
  - Nothing was copied: no code, text, logos or photographs.
- **CSSDA award page for the same site** (UI 8.05, UX 7.75, Innovation 7.95)
  and **themossstudio.ca:** monochrome restraint, strong typography and a
  numbered full-screen menu.
- **bozomasaintjohn.com (secondary):** blocked automated browsing with a
  "confirm you are human" check. It was not bypassed. Personality and
  storytelling principles come from the brief only.
- **Behance project:** returned HTTP 403 and was not retried.

## What was rebuilt

**Design system and components:**
- `app/theme.css` public section: tokens, type scale, 12-column editorial
  grid, tones, buttons, forms, index rows, hero, menu, motion and
  reduced-motion handling.
- Header (with the full-screen menu and fixed booking button), footer, page
  header and empty states.
- Every website-builder block renderer: `blocks-static.tsx`, `blocks.tsx`.
- Service rows, event rows (whole flyer), posters, course, product, article
  and review layouts (`cards.tsx`).
- The pop-up's appearance (`popup.css`, `popup-view.tsx`) and its reminder
  tab (`popup-reminder.css`).

**Pages, all on the new system:**
- Home, About (Studio page), Portfolio (Studio page).
- Services list and service detail.
- Masterclasses list and detail (registration panel).
- Speaking (topics, engagements, invitation form).
- Contact.
- Book (list) and booking detail.
- Insights list and article.
- Academy list and course detail.
- Testimonials and share a review.
- Case studies, media and shop (shared components).
- Link-in-bio (`/links`).
- Legal pages (builder pages).
- A new branded 404 and a new error page. Neither existed before.
- Studio and the client portal keep their own interface; sign-in uses the
  shared tokens.

**Removed:**
- The photo page banner (`PhotoBanner`).
- The rounded card grids and the old header drawer.
- The IntersectionObserver reveal (replaced by CSS).
- Off-palette amber notices (now brand cream with a gold rule).

**Backend, database, payments, auth and integrations: unchanged.** Schema
changes are additive and optional:
- `Hero.statement`
- `Stats.layout`
- An optional `width`/`height` on the pop-up image (read from the media
  library)

## Content arrangement (verified content only)

`scripts/apply-editorial-layout.ts` applies the content arrangement through the
app's services, so pages get revisions and an audit trail. It has been applied
to the preview copy only.

- **Homepage order:**
  1. Portrait hero: "Be seen for your *value*" (from Esther's own call to
     action; "value" in italic gold), her name, title, "Work with Esther"
     and "Upcoming masterclasses", and the Favikon credential line.
  2. Recognition: No. 1 and No. 23 (Favikon 2026), 27.2k+ followers, 2,000+
     trained. These are exactly as recorded in her profile.
  3. About.
  4. Her approach, set large on cream: "Clarity, consistency and strategic
     networking." This is taken from her own long bio (Studio → Profile).
  5. Services: all four, each linked to its booking or enquiry flow.
  6. Masterclasses: the 360 flyer, whole.
  7. Engagements.
  8. Photographs.
  9. Organisations.
  10. Reviews (hidden while there are none).
  11. Closing call: "Work with Esther" (the same plain closing on About and
      Portfolio).
- "What are you looking for?" is hidden, not deleted, so it can be shown again
  in Studio.
- **Photography:**
  - The studio portrait appears once per page.
  - About opens with a speaking photo, Portfolio with the citation photo.
  - Gallery frames are matched to each photo's shape: a landscape photo in
    the large frame, portraits in the tall frames.
- **Settings:**
  - Square corners.
  - Navigation reordered.
  - Header button "Work with Esther" → `/contact`.
  - The previous theme and navigation values are saved to a rollback file
    before anything changes.

## Verification (measured on the production build, local preview)

| Check | Result |
| --- | --- |
| TypeScript | Pass |
| ESLint | 0 errors (19 warnings, mostly pre-existing, outside the public site) |
| Unit and integration tests (vitest) | 148 / 148 passed |
| End-to-end (Playwright, desktop + mobile, throwaway demo database) | 48 / 48 passed. The mobile-menu test was updated for the new markup (button "Menu", `#site-menu`); the behaviour checked is unchanged. |
| Accessibility (axe, WCAG 2.0/2.1/2.2 A + AA) | 0 violations on 20 public pages at 1440px and at 390px, plus the e2e demo pages |
| Internal links | 29 pages crawled, 54 internal URLs, 0 broken |
| Horizontal overflow at 320/375/768 | Pass (e2e) |

Lighthouse 12 results, as performance / accessibility / best practices / SEO.
SEO shows 66–69 only because the preview is deliberately `noindex`; the one
failing audit is `is-crawlable`. Production keeps its current indexing
setting.

| Page | Mobile (devtools throttling) | Mobile LCP | Mobile (simulated) | Simulated LCP | Desktop | Desktop LCP | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Home | 96/100/100 | 2.1 s | 91 | 3.4 s | 100/100/100 | 0.8 s | 0 |
| About | 95/100/100 | 2.1 s | 92 | 3.3 s | 100 | 0.8 s | 0 |
| Services | 93/100/100 | 1.8 s | 94 | 3.1 s | 100 | 0.7 s | 0 |
| Masterclasses | 93/100/100 | 2.7 s | 91 | 3.5 s | 100 | 0.7 s | 0 |
| 360 Masterclass | 95/100/100 | 2.7 s | 90 | 3.6 s | 100 | 0.8 s | 0 |
| Speaking | 94/100/100 | 2.4 s | 89 | 3.7 s | 100 | 0.8 s | 0 |
| Portfolio | 95/100/100 | 2.2 s | 90 | 3.6 s | 100 | 0.8 s | 0 |
| Contact | 93/100/100 | 1.6 s | 94 | 3.1 s | 100 | 0.7 s | 0 |
| Links | 99/100/100 | 1.7 s | 94 | 3.0 s | 100 | 0.7 s | 0 |

**Against the targets:**
- Desktop ≥95: met on every page (100).
- CLS <0.1: met (0 everywhere).
- Accessibility: 100.
- Mobile ≥90 and LCP ≤2.5 s:
  - With devtools throttling: met on every page except Masterclasses and
    the 360 page. Their LCP is 2.7 s; the LCP element is the flyer
    (1024×1280).
  - With Lighthouse's simulated throttling: performance is 89–94 and LCP is
    3.0–3.7 s, so the LCP target is not met. On a fast local server that
    model counts every script as preceding LCP.
  - The current live site measured the same way scores 83–85 with LCP
    4.3–4.5 s.
- These are local measurements. They should be repeated on the deployed
  preview or production (behind Cloudflare) before being quoted as final.

**Defects found and fixed during verification:**
- **Pop-up loading:** the pop-up's flyer loaded after the card opened, which
  caused CLS 0.373 and made the flyer the LCP element at 7.9 s under real
  throttling. The image now has dimensions, and the image and code load
  during the pop-up's delay.
- **Pop-up flyer on mobile:** the flyer was cropped. The card now scrolls
  instead, with the Register button kept in view.
- **Pop-up reminder:** the reminder tab was unstyled on pages where the
  pop-up hadn't opened (also on the live site). It also appeared above the
  open menu.
- **Scroll reveals and contrast:**
  - The scroll reveals faded text, which failed contrast. Reveals are now
    motion-only.
  - Index numerals and the word fade now meet 3:1 and 4.5:1.
- **Hero layout:**
  - The statement overlapping the portrait was hard to read over the
    patterned dress, so it now sits below the portrait.
  - Hero proportions now follow the viewport's height, so the statement is
    in the first screen at 1920×900.
- **Header and menu:**
  - The header stayed transparent over dark sections.
  - The full name was truncated on phones; it now reads "Esther Karikari".
  - The menu CTA was invisible on the dark panel.

## Screenshots and comparisons

These are stored outside the repository, in `.data/preview/screens/`
(gitignored), because they contain the client's photographs.
- `desktop/`, `mobile/`: full pages of 16 routes at 1440 and 390 px.
- `widths/`: the homepage opening at 320, 375, 390, 430, 768, 1024, 1440 and
  1920 px.
- `states/`: pop-up (desktop, mobile, short laptop), reminder tab, open menu.
- `compare/`: reference vs current live vs redesign, desktop and mobile; hero
  at all widths.

## Deployment plan (only after approval of the preview)

1. Merge `redesign/editorial` into `main`.
2. Deploy as usual from a clean tree:
   `SERVER=esther-deploy@169.58.120.116 DEST=/srv/esther deployment/push-to-server.sh`.
   - `deploy.sh` takes an encrypted pre-deploy database backup to `/backups`.
   - It then switches the release symlink and checks health.
   - Other Contabo apps and the shared central-caddy are not touched; no
     caddy restart is needed.
3. Arrange the content:
   `docker compose exec -T -e ROLLBACK_DIR=/tmp -e ACTOR_EMAIL=<Esther's owner account> worker npx tsx --tsconfig /app/tsconfig.worker.json /app/scripts/apply-editorial-layout.ts`.
   - It prints where the previous theme and navigation values were saved.
   - Copy that file out of the container (`docker compose cp`) before
     removing the container.
4. Check the live pages, pop-up, booking, registration (Selar link) and
   Studio.
5. Live payments and indexing stay exactly as currently approved.

## Rollback

- **Code:** redeploy the previous release, `RELEASE=0419d68 ./deploy.sh` in
  `/srv/esther/current/deployment`. The release directory is still on the
  server.
- **Pages:** Studio → Pages → History restores the previous revision of Home,
  About and Portfolio. Each change by the script is a revision.
- **Settings:** restore `theme` and `navigation` from the saved JSON file.
- **Database:** the encrypted pre-deploy backup in `/backups` is the last
  resort. Restore it to a separate database first; never test a restore
  against the live database.

## Blockers and client materials needed

- **Photography:**
  - Only one studio portrait exists. A second studio portrait (a different
    outfit or pose) and one landscape portrait would let the hero and About
    page use different images and would strengthen the editorial pages.
  - Upload them through Studio → Media.
- **Reviews:** there are no approved reviews yet, so the section is hidden
  until there are. The share-a-review page is live.
- **Insights and Academy:** no articles or courses yet. Their pages show
  editorial empty states.
- **Bozoma Saint John reference:** could not be studied (human-verification
  check). Behance returned 403.
- **Still open from earlier work:**
  - Esther's own sign-in link.
  - Disabling the staging placeholder owner.
  - The Paystack test, webhook and refund, plus approval before live
    payments.
  - Final policy texts.
