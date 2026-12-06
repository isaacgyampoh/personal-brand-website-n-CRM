/**
 * One-off: arranges the site's existing, verified content for the Editorial
 * design — portrait hero with a statement, recognition figures, about, her approach, services,
 * masterclasses, speaking, photographs, organisations, reviews, closing call.
 * Sections that leave the homepage are HIDDEN, not deleted, so they can be shown
 * again in Studio. Every change goes through the app's services (page history
 * + audit), so each page can be rolled back from Studio → Pages → History.
 *
 * It adds no new claims: figures, organisations, engagements and photographs all
 * come from what is already published or in the media library.
 *
 *   ACTOR_EMAIL=<owner account> ROLLBACK_DIR=/tmp tsx --tsconfig tsconfig.worker.json scripts/apply-editorial-layout.ts
 */
import { randomUUID } from "node:crypto";
import { writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { db, closePool } from "@/lib/database/pool";
import { loadSettings, saveSetting } from "@/features/settings/application/settings";
import { publishPage, saveDraft } from "@/features/website/application/pages";
import { requestRevalidation } from "@/features/automation/application/scheduled";

type Block = { type: string; props: Record<string, unknown> };
type Doc = { root: unknown; content: Block[] };
type PageRow = { id: string; seo: unknown; published_content: Doc | null; draft_content: Doc | null };

const HOME_ORDER = ["Hero", "Stats", "Influence", "ImageText", "Statement", "Services", "Events", "Speaking", "Gallery", "Logos", "Testimonials", "CallToAction"];

type Media = { url: string; alt: string; category: string; width: number | null; height: number | null };

async function page(slug: string) {
  return db.one<PageRow>("select id, seo, published_content, draft_content from pages where slug = $1", [slug]);
}

async function main() {
  // Changes are attributed to ACTOR_EMAIL (the client's owner account) when given; otherwise to the first active owner.
  const owner = (process.env.ACTOR_EMAIL ? await db.one<{ id: string }>("select id from users where role = 'owner' and status = 'active' and email = $1", [process.env.ACTOR_EMAIL]) : null)
    ?? await db.one<{ id: string }>("select id from users where role = 'owner' and status = 'active' order by created_at limit 1");
  if (!owner) throw new Error("No owner account");
  const actor = owner.id;
  const s = await loadSettings();

  // Settings keep no history: record the values this script replaces, so they can be put back exactly.
  // (Pages keep their own revisions: Studio → Pages → History, or restoreRevision.)
  const before = { theme: s.theme, navigation: s.navigation, takenAt: new Date().toISOString() };
  const file = join(process.env.ROLLBACK_DIR ?? tmpdir(), `editorial-layout-settings-before-${Date.now()}.json`);
  writeFileSync(file, JSON.stringify(before, null, 2), { mode: 0o600 });
  console.log(`previous theme + navigation saved to ${file}`);

  // Square corners; navigation ordered by what visitors come for; the header button drives the "Work with Esther" link.
  await saveSetting("theme", { ...s.theme, corners: "square" }, actor);
  await saveSetting("navigation", {
    ...s.navigation,
    header: [
      { label: "About", href: "/about" }, { label: "Masterclasses", href: "/masterclasses" }, { label: "Services", href: "/services" },
      { label: "Speaking", href: "/speaking" }, { label: "Portfolio", href: "/portfolio" },
      { label: "Newsletter", href: "/#newsletter" }, { label: "Contact", href: "/contact" },
    ],
    cta: { label: "Work with Esther", href: "/contact" },
    newsletterHeading: "Hear about the next *masterclass*",
  }, actor);
  console.log("settings: square corners; navigation reordered; header button → /contact");

  // Social media & influence: seeded ONCE from Esther's own "Social Media Presence" note (client
  // materials, copied 27 Nov 2026), and only while Studio has none — later edits are never overwritten.
  // Facebook's figure reads "2.,5k" in that note, so it is stored but hidden until she confirms it.
  if (!s.influence.platforms.length) {
    const asOf = "2026-11-27";
    const f = (value: number, plus: boolean, show = true) => ({ value, plus, show, updatedAt: asOf, source: "client" as const });
    const handle = (u: string, re: RegExp) => (u.match(re)?.[1] ?? "");
    await saveSetting("influence", {
      showCombined: true,
      platforms: [
        { platform: "linkedin", handle: s.profile.fullName || s.brand.name, hidden: false, followers: f(27200, true) },
        { platform: "instagram", handle: `@${handle(s.social.instagram, /instagram\.com\/([^/?#]+)/)}`.replace(/^@$/, ""), hidden: false, followers: f(1400, true) },
        { platform: "tiktok", handle: handle(s.social.tiktok, /tiktok\.com\/(@[^/?#]+)/), hidden: false, followers: f(149, false) },
        { platform: "facebook", handle: handle(s.social.facebook, /facebook\.com\/([^/?#]+)/), hidden: false, followers: f(2500, false, false), note: "Client note reads “2.,5k” — confirm before showing." },
      ].filter((p) => (s.social as Record<string, string>)[p.platform]),
    }, actor);
    console.log("influence: seeded from the client's Social Media Presence note (Facebook figure hidden until confirmed)");
  }

  // Photographs from the media library (never the hero portrait twice on one page).
  const media = await db.query<Media>(
    `select '/media/' || storage_key as url, alt_text as alt, category, width, height from media_assets
      where deleted_at is null and visibility = 'public' and derived_from is null and mime_type like 'image/%' order by created_at`,
  );
  const find = (needle: string) => media.find((m) => m.url.includes(needle));
  const img = (needle: string, caption?: string) => {
    const m = find(needle);
    return m ? [{ url: m.url, alt: m.alt, caption: caption ?? "" }] : [];
  };

  const home = await page("home");
  const doc = home?.published_content ?? home?.draft_content;
  if (!home || !doc) throw new Error("No home page");
  const byType = (t: string) => doc.content.find((b) => b.type === t);
  const hero = byType("Hero");
  if (!hero) throw new Error("Home page has no hero");

  // Recognition, exactly as recorded in the business profile.
  const stats: Block = {
    type: "Stats",
    props: {
      ...(byType("Stats")?.props ?? { id: `Stats-${randomUUID()}` }),
      eyebrow: "Recognition", heading: "", layout: "feature", tone: "paper",
      items: [
        { value: "No. 1", label: "Personal Branding & Thought Leadership, Ghana", note: "Favikon, 2026" },
        { value: "No. 23", label: "LinkedIn, Ghana", note: "Favikon, 2026" },
        { value: "2,000+", label: "Professionals trained", note: "" },
      ],
    },
  };

  // Her approach, in the words of her own biography (Studio → Profile → Long bio).
  const statement: Block = {
    type: "Statement",
    props: {
      ...(byType("Statement")?.props ?? { id: `Statement-${randomUUID()}` }),
      statement: "Clarity, consistency and *strategic networking*.",
      attribution: "Esther's approach", tone: "surface",
    },
  };

  // Shapes matched to frames: a landscape photo for the large frame, portraits for the tall ones.
  const gallery = [
    ...img("fz77cfaj81uk", "On a panel with a student"),
    ...img("z0lix9r_ehjd", "Stanbic Bank SB Incubator"),
    ...img("ot1w9jlco0yx", "Panel conversation"),
    ...img("ruurrp0t3tbm", "Receiving a citation from Get Your Answers Consult"),
    ...img("h677fr8_c3o4", "With participants"),
  ];

  // One plain closing call, shared by every page that ends with one.
  const closing = {
    eyebrow: "Next step", heading: "Work with *Esther*",
    body: "Book one-to-one coaching, bring Esther in to train your team, or invite her to speak at your event.",
  };

  // Social media & influence: live figures from Studio → Website → Social media & influence.
  const influenceBlock = (existing: Block | undefined, tone: string): Block => ({
    type: "Influence",
    props: { ...(existing?.props ?? { id: `Influence-${randomUUID()}` }), eyebrow: "Social media", heading: "Esther on *social media*", intro: "", tone, hidden: false },
  });

  const set: Record<string, (p: Record<string, unknown>) => Record<string, unknown>> = {
    Hero: (p) => ({
      ...p, variant: "editorial", tone: "ink",
      statement: "Be seen for your *value*",
      eyebrow: s.brand.professionalTitle || p.eyebrow || "",
      headline: s.profile.fullName || s.brand.name, emphasis: "",
      // Plain wording from her own short bio (Studio → Business profile).
      body: "I help professionals, founders and organisations communicate their value and use LinkedIn to grow.",
      badgeTitle: "Ranked No. 1 in Personal Branding & Thought Leadership, Ghana", badgeText: "Favikon, 2026",
      primaryCta: { label: "Work with Esther", href: "/contact" },
      secondaryCta: { label: "Upcoming masterclasses", href: "/masterclasses" },
    }),
    ImageText: (p) => ({ ...p, imageSide: "left", tone: "paper" }),
    Services: (p) => ({ ...p, source: "all", limit: 6, tone: "paper", eyebrow: "Services", heading: "Coaching and *training*", intro: "One-to-one coaching for professionals and founders, and tailored training for teams and organisations." }),
    Events: (p) => ({ ...p, tone: "ink", eyebrow: "Masterclasses", heading: "Upcoming *masterclasses*" }),
    Speaking: (p) => ({ ...p, tone: "paper" }),
    Gallery: (p) => ({ ...p, layout: "feature", tone: "surface", eyebrow: "Photographs", heading: "From recent *events*", images: gallery.length ? gallery : p.images }),
    Logos: (p) => ({ ...p, tone: "paper" }),
    Testimonials: (p) => ({ ...p, tone: "paper", eyebrow: "Kind words" }),
    CallToAction: (p) => ({ ...p, ...closing, tone: "ink" }),
  };

  const visible: Block[] = [];
  for (const t of HOME_ORDER) {
    const b = t === "Stats" ? stats : t === "Statement" ? statement : t === "Influence" ? influenceBlock(byType("Influence"), "ink") : byType(t);
    if (!b) continue;
    visible.push({ ...b, props: { ...(set[t]?.(b.props) ?? b.props), hidden: false } });
  }
  const rest = doc.content.filter((b) => !HOME_ORDER.includes(b.type)).map((b) => ({ ...b, props: { ...b.props, hidden: true } }));
  await saveDraft(home.id, { root: doc.root ?? { props: {} }, content: [...visible, ...rest] }, home.seo ?? {}, actor);
  await publishPage(home.id, actor, "Editorial layout");
  console.log(`home: ${visible.map((b) => b.type).join(" → ")}; hidden (kept in Studio): ${rest.map((b) => b.type).join(", ") || "none"}`);

  // About: page opener with a speaking photograph (the studio portrait stays with the biography).
  const about = await page("about");
  const aboutDoc = about?.published_content ?? about?.draft_content;
  const mic = find("yqlvn1oaodu0");
  if (about && aboutDoc) {
    const events = [...img("karbri8uqovy", "Workshop participants"), ...img("fjawekvsyc4_", "Training session audience"), ...img("2hsktz-ai9dp", "Training session"), ...img("s49xdvreiq4e", "SB Incubator")];
    const content = aboutDoc.content.map((b, i) => {
      if (b.type === "Hero" && i === 0) return { ...b, props: { ...b.props, variant: "banner", tone: "paper", ...(mic ? { imageUrl: mic.url, imageAlt: mic.alt } : {}) } };
      if (b.type === "Gallery") return { ...b, props: { ...b.props, layout: "row", tone: "surface", images: events.length ? events : b.props.images } };
      if (b.type === "CallToAction") return { ...b, props: { ...b.props, ...closing, tone: "ink" } };
      return b;
    });
    if (!content.some((b) => b.type === "Influence")) {
      const at = content.findIndex((b) => b.type === "Profile");
      content.splice(at >= 0 ? at + 1 : content.length, 0, influenceBlock(undefined, "ink"));
    }
    await saveDraft(about.id, { root: aboutDoc.root ?? { props: {} }, content }, about.seo ?? {}, actor);
    await publishPage(about.id, actor, "Editorial layout");
    console.log("about: speaking-photo opener, event photographs");
  }

  // Portfolio: recognition set large, photographs in the editorial layout, citation photo as opener.
  const portfolio = await page("portfolio");
  const pDoc = portfolio?.published_content ?? portfolio?.draft_content;
  const citation = find("ruurrp0t3tbm");
  if (portfolio && pDoc) {
    const content = pDoc.content.map((b, i) => {
      if (b.type === "Hero" && i === 0) return { ...b, props: { ...b.props, variant: "banner", tone: "paper", ...(citation ? { imageUrl: citation.url, imageAlt: citation.alt } : {}),
        ...(/moments from the work/.test(String(b.props.body ?? "")) ? { body: "Recognition, the organisations Esther has worked with, and photographs from her talks and classes." } : {}) } };
      if (b.type === "Stats") return { ...b, props: { ...stats.props, id: b.props.id } };
      if (b.type === "Gallery") return { ...b, props: { ...b.props, layout: "feature", tone: "surface", heading: "From recent *events*" } };
      if (b.type === "CallToAction") return { ...b, props: { ...b.props, ...closing, tone: "ink" } };
      return b;
    });
    if (!content.some((b) => b.type === "Influence")) {
      const at = content.findIndex((b) => b.type === "Stats");
      content.splice(at >= 0 ? at + 1 : 1, 0, influenceBlock(undefined, "ink"));
    }
    await saveDraft(portfolio.id, { root: pDoc.root ?? { props: {} }, content }, portfolio.seo ?? {}, actor);
    await publishPage(portfolio.id, actor, "Editorial layout");
    console.log("portfolio: recognition feature, citation-photo opener");
  }

  await requestRevalidation(["settings", "pages"]).catch((e) => console.warn("Cache refresh failed — restart the web app:", (e as Error).message));
}

main().catch((e) => { console.error("apply-editorial-layout failed:", (e as Error).message); process.exitCode = 1; }).finally(() => closePool());
