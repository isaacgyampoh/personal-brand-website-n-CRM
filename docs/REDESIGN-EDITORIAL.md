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

## Final polish: social media, real-device testing (December 2026)

### Social media and influence

- **Public section.**
  - The section ("Esther on social media") is on Home, after the
    recognition figures, and on About and Portfolio.
  - Speaking has a one-line summary that links to it.
  - `/links` has a single-column list.
  - Each platform shows its official logo, account name, main figure and a
    Follow link.
  - "Figures as of" shows the date of the oldest figure.
- **Honest figures** (`features/influence/domain/influence.ts`, unit-tested):
  - Figures are rounded down, never up (27,249 → "27.2k").
  - "+" appears when a figure is a lower bound or when rounding dropped
    digits.
  - "Combined followers" adds follower counts only, never likes, page likes,
    subscribers or views.
  - It needs at least two platforms, and it is labelled as counted on each
    platform, not unique people.
  - Hidden platforms, platforms without a link and figures switched off are
    never shown.
- **Studio → Website → Social media & influence**
  (`/admin/website/social`).
  - Per platform: add, remove, reorder or hide it; set the link and account
    name.
  - Per figure: the exact number, "at least", whether to show it publicly,
    an "as of" date and a source note.
  - A combined-followers switch shows a live preview of the result.
  - The page also has a live preview of `/links`.
  - It needs the `website:edit` permission.
- **Automatic updates, free official APIs only.**
  - YouTube Data API v3 (API key and channel ID).
  - Meta Graph API: Instagram professional account `followers_count`, and
    Facebook Page `followers_count` / `fan_count`.
  - Credentials are entered in the Integration Centre, under the new
    category "Social media". They are stored encrypted like the other
    integrations and never sent to the browser.
  - The daily worker job is `cron.social_metrics`. The Studio page also has
    an "Update now" button, limited to one run every 10 minutes.
  - A failed, missing or zero result never replaces a stored figure.
  - LinkedIn, TikTok and X have no free official follower API for this kind
    of account, so they stay manual. No scraping and no paid or third-party
    services are used.
  - Neither integration is configured. Nothing runs until Esther's own
    credentials are added.
- **Migration** `20261206000013_social_integrations.sql` allows the
  `youtube` and `meta` providers. The worker applies it during deploy.
- **Figures seeded** from the client file "Social Media Presence.txt",
  copied on 27 Nov 2026 and dated as of that day:

| Platform | Account | Figure shown | Source |
| --- | --- | --- | --- |
| LinkedIn | Esther Adwoa Gyanwah Karikari | 27.2k+ followers | Client file |
| Instagram | @adwoa_gyanwah | 1.4k+ followers | Client file |
| TikTok | @adwoagyanwah4 | 149 followers | Client file |
| Facebook | adwoa.gyanwah.5 | Not shown | The client file reads "2.,5k". Hidden until Esther confirms it. |

  - Combined followers: 28.7k+ across LinkedIn, Instagram and TikTok.
  - The "27.2k+ LinkedIn followers" figure was removed from the stats strip,
    because it now appears in the social section.
- **Profile links**, checked in real Chrome on the phone (page title only):
  - Facebook: "Adwoa Gyanwah (@adwoa.gyanwah.5)".
  - TikTok: "Esther Adwoa Gyanwah Karikari (@adwoagyanwah4)".
  - Instagram: the profile path opens.
  - LinkedIn: shows a security check to automated visits, so it needs one
    manual tap to confirm. The URL is from the client file.
- **Logos:**
  - Simple Icons paths (CC0): simple-icons 9.21.0 for LinkedIn, 16.40.0
    for Threads.
  - Each logo is shown unaltered in one colour, next to the platform's name,
    and links to Esther's own profile. This is the use the platforms' brand
    guidelines allow.

### Real-device testing (Google Pixel 9 Pro XL, Android 17, Chrome 158)

- **Method.**
  - Real Chrome was driven over USB through its DevTools socket, in one test
    tab only. The phone's other tabs were not touched.
  - Taps were real touchscreen input (`adb shell input tap`).
  - Screenshots were taken from the phone's screen (`adb exec-out
    screencap`).
- **Page audit, 15 pages.**
  - No horizontal overflow, no broken images, CLS 0.
  - No visible text clipped. The only items reported were screen-reader-only
    labels.
- **Defects found on the phone and fixed:**
  - The masterclass reminder tab covered the hero buttons on first load. It
    now steps aside while the opening section and the footer are on screen.
    It also has a thin gold edge, so it doesn't blend into dark sections.
  - Android Back with an overlay open used to leave the page. Now Back
    closes the menu, or a pop-up opened by the visitor, and stays on the
    page.
    - A menu link followed by Back returns to the previous page, with no
      dead step.
    - A pop-up that opened on its own leaves Back alone, so Back goes to the
      previous page as normal. Chrome skips history entries added before a
      visitor has interacted with the page, so adding one would make Back
      skip a page.
- **Keyboard.** On the contact form, the keyboard opens, the focused message
  field stays visible above it, typing works, and nothing floats over the
  form.
- **Larger text.**
  - Chrome applies the system font size only after Chrome restarts. To
    avoid disturbing the phone's open tabs, the same layout was checked by
    applying Chrome's page zoom in the test tab.
  - At 130%: no overflow and no clipping on 7 key pages.
  - At 200% (224 CSS px, below the 320 px WCAG reflow width): small
    overflows. At 320 px nothing overflows. The `/links` masterclass card
    now stacks below 360 px.

### Performance cause (Contact page variance)

- Time to first byte is about 10 ms in fast and slow runs alike. The
  variation was render delay, not the server.
- Two unused web fonts (about 108 KB) were preloaded at high priority on
  every page, including the live site. They are no longer preloaded
  (`lib/fonts.ts`).
- The HTML is sent uncompressed, because `Cache-Control: no-transform`
  stops Cloudflare Email Obfuscation from rewriting email links, which
  breaks hydration.
  - Turning Email Obfuscation off in Cloudflare (free; Scrape Shield) would
    allow removing `no-transform` and compressing the HTML.
  - That is a dashboard setting for the owner to approve. It is not changed
    here.

### Final regression (6 Dec 2026, on the final build)

| Check | Result |
| --- | --- |
| TypeScript | Pass |
| ESLint | 0 errors (19 warnings, pre-existing) |
| Unit and integration tests (vitest) | 154 / 154 passed, including 6 new tests for the social figures |
| End-to-end (Playwright) | 48 / 48 passed |
| Accessibility (axe, WCAG A + AA) | 0 violations on 20 public pages at each of 1440, 768 and 390 px |
| Internal links | 29 pages crawled, 54 URLs checked, 0 broken |
| Real phone (Pixel 9 Pro XL) | 15 pages: no overflow, no broken images, CLS 0. Back button, keyboard and 130% zoom checks pass. |

Lighthouse 12, mobile with simulated throttling, median of 5 runs (local):

| Page | Score | LCP | CLS |
| --- | --- | --- | --- |
| Contact | 97 (97 on all five runs; before: 87–94, alternating) | 2.49 s | 0 |
| Home | 94 | 2.94 s | 0 |
| Links | 97 | 2.65 s | 0 |

- **Studio preview:** the public site sends `X-Frame-Options: DENY`, so
  Studio cannot show it in a frame. The Social media page now renders its
  preview inline instead, with the same component the link-in-bio page
  uses. The security header is unchanged.
- **Local preview owner:** the owner account in the local preview database
  was enrolled in two-step sign-in through the normal flow. Its secret is
  in the gitignored `.data/preview` folder. Production accounts are
  untouched.

## Motion (December 2026)

All motion works in every browser, including iPhone Safari. The previous scroll effects ran in
Chrome only. Engine: `components/website/motion.ts`; styles: the "Motion" part of `app/theme.css`.

- **Homepage hero:**
  - the portrait settles from a gentle zoom;
  - the gold frame opens out around it;
  - the statement rises word by word;
  - the name, title, intro and buttons follow.
- **Scroll reveals:**
  - sections fade and rise as they arrive, one after another;
  - photographs open like a curtain, then settle;
  - the social media rows wipe in from the left.
- **Figures:** the recognition figures and follower counts count up to their exact published
  text.
- **Safety rules:**
  - The script hides only content below the first screen, and only on its way to revealing it.
    Without JavaScript, with "reduce motion" on, or for anything already on screen, content is
    shown straight away. Nothing flashes, and the largest paint is not delayed.
  - Text always ends fully opaque.
  - Count-ups hold each figure's width, so nothing moves.
- **Checks:**
  - CLS 0.
  - Lighthouse mobile medians unchanged: Home 94 (LCP 2.95 s), Contact 97, About 94.
  - axe: 0 issues on 13 pages at 1440 and 390 px, before and after scrolling.
  - e2e: 48/48 passed.
  - WebKit (iPhone 14) over HTTPS: 36 reveals, none left hidden.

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
