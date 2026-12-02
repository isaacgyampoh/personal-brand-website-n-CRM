/**
 * One-off: arranges the site in the "pathways" layout — photo-card hero,
 * "What are you looking for?" choices, About, photos, reviews — using only the
 * site's existing content. Sections that leave the homepage are HIDDEN, not
 * deleted, so they can be shown again in Studio. Also builds a Portfolio page
 * from the site's own published sections, sets the header navigation, and shows
 * event pop-ups as full flyers. Runs through the app's services (history + audit).
 *
 *   tsx --tsconfig tsconfig.worker.json scripts/apply-pathways-layout.ts
 */
import { randomUUID } from "node:crypto";
import { db, closePool } from "@/lib/database/pool";
import { loadSettings, saveSetting } from "@/features/settings/application/settings";
import { createPage, publishPage, saveDraft } from "@/features/website/application/pages";
import { requestRevalidation } from "@/features/automation/application/scheduled";
import { audit } from "@/lib/audit";

type Block = { type: string; props: Record<string, unknown> };
type Doc = { root: unknown; content: Block[] };
type PageRow = { id: string; seo: unknown; published_content: Doc | null; draft_content: Doc | null };

const SERVICE_SLUGS = "select slug from services where is_active";
const HOME_ORDER = ["Hero", "Pathways", "ImageText", "Gallery", "Testimonials"];

async function page(slug: string) {
  return db.one<PageRow>("select id, seo, published_content, draft_content from pages where slug = $1", [slug]);
}

async function main() {
  const owner = await db.one<{ id: string }>("select id from users where role = 'owner' and email = 'pathpro23@gmail.com'")
    ?? await db.one<{ id: string }>("select id from users where role = 'owner' order by created_at limit 1");
  if (!owner) throw new Error("No owner account");
  const actor = owner.id;
  const s = await loadSettings();

  // Header: plain text links, no header button (the footer carries "Book a call").
  await saveSetting("navigation", {
    ...s.navigation,
    header: [
      { label: "Home", href: "/" }, { label: "Portfolio", href: "/portfolio" }, { label: "About", href: "/about" },
      { label: "Masterclasses", href: "/masterclasses" }, { label: "1-on-1", href: "/services" }, { label: "Speaking", href: "/speaking" },
      { label: "Newsletter", href: "/#newsletter" }, { label: "Contact", href: "/contact" },
    ],
    cta: { label: "", href: "" },
  }, actor);
  console.log("navigation: 8 links, no header button");

  // Service choices link to the real service pages when they are published; otherwise to the 1-on-1 list.
  const svc = new Set((await db.query<{ slug: string }>(SERVICE_SLUGS)).map((r) => r.slug));
  const service = (slug: string) => (svc.has(slug) ? `/services/${slug}` : "/services");

  const home = await page("home");
  const doc = home?.published_content ?? home?.draft_content;
  if (!home || !doc) throw new Error("No home page");
  const byType = (t: string) => doc.content.find((b) => b.type === t);
  const hero = byType("Hero");
  if (!hero) throw new Error("Home page has no hero");

  const pathways: Block = byType("Pathways") ?? {
    type: "Pathways",
    props: {
      id: `Pathways-${randomUUID()}`, eyebrow: "Offerings", heading: "What are you looking for?",
      intro: "Choose where you'd like to start.", tone: "paper", hidden: false,
      items: [
        { title: "Join a LinkedIn masterclass", description: "Live classes and group programmes — online and in person.", href: "/masterclasses" },
        { title: "Get my LinkedIn profile optimised", description: "A profile that shows who you are and what you offer.", href: service("linkedin-profile-optimisation") },
        { title: "One-on-one coaching", description: "Personal guidance to build visibility and credibility on LinkedIn.", href: service("linkedin-visibility-coaching") },
        { title: "Training for my team or organisation", description: "LinkedIn training for staff, leaders and members.", href: service("corporate-linkedin-training") },
        { title: "Book Esther to speak", description: "Keynotes, panels and workshops for your event.", href: "/speaking" },
        { title: "Weekly LinkedIn tips", description: "Join the newsletter for practical updates.", href: "/#newsletter" },
        { title: "I'm not sure yet", description: "Send a message and get pointed in the right direction.", href: "/contact" },
      ],
    },
  };

  const heroProps = {
    ...hero.props, variant: "photo-card", tone: "paper",
    eyebrow: s.brand.professionalTitle || hero.props.eyebrow || "",
    headline: s.brand.name, emphasis: "",
    primaryCta: { label: "View portfolio", href: "/portfolio" }, secondaryCta: { label: "", href: "" },
  };
  const visible: Block[] = [];
  for (const t of HOME_ORDER) {
    const b = t === "Hero" ? { ...hero, props: heroProps } : t === "Pathways" ? pathways : byType(t);
    if (!b) continue;
    const props: Record<string, unknown> = { ...b.props, hidden: false };
    if (t === "Gallery") Object.assign(props, { layout: "feature", tone: "surface", eyebrow: props.eyebrow || "Moments", heading: props.heading || "Classes, talks & events" });
    if (t === "ImageText") Object.assign(props, { imageSide: "left", tone: "paper" });
    if (t === "Testimonials") Object.assign(props, { tone: "paper", eyebrow: props.eyebrow || "Reviews" });
    visible.push({ ...b, props });
  }
  const rest = doc.content.filter((b) => !HOME_ORDER.includes(b.type)).map((b) => ({ ...b, props: { ...b.props, hidden: true } }));
  await saveDraft(home.id, { root: doc.root ?? { props: {} }, content: [...visible, ...rest] }, home.seo ?? {}, actor);
  await publishPage(home.id, actor, "Pathways layout");
  console.log(`home: ${visible.map((b) => b.type).join(" → ")}; hidden (kept in Studio): ${rest.map((b) => b.type).join(", ") || "none"}`);

  // About: same content, photo banner opening.
  const about = await page("about");
  const aboutDoc = about?.published_content ?? about?.draft_content;
  if (about && aboutDoc) {
    const content = aboutDoc.content.map((b, i) => (b.type === "Hero" && i === 0 ? { ...b, props: { ...b.props, variant: "banner" } } : b));
    await saveDraft(about.id, { root: aboutDoc.root ?? { props: {} }, content }, about.seo ?? {}, actor);
    await publishPage(about.id, actor, "Pathways layout: banner opening");
    console.log("about: banner opening");
  }

  // Portfolio: built from the site's own published proof sections (copies; the homepage keeps its own).
  if (!(await page("portfolio"))) {
    const pick = (t: string) => doc.content.find((b) => b.type === t);
    const copy = (b: Block | undefined, extra: Record<string, unknown> = {}) =>
      b ? [{ type: b.type, props: { ...b.props, ...extra, id: `${b.type}-${randomUUID()}`, hidden: false } }] : [];
    const content: Block[] = [
      { type: "Hero", props: { id: `Hero-${randomUUID()}`, variant: "banner", eyebrow: s.brand.professionalTitle || "", headline: "Portfolio", emphasis: "", body: "Recognition, organisations, talks and moments from the work.", primaryCta: { label: "", href: "" }, secondaryCta: { label: "", href: "" }, imageUrl: hero.props.imageUrl ?? "", imageAlt: hero.props.imageAlt ?? "", videoUrl: "", badgeTitle: "", badgeText: "", tone: "ink", hidden: false } },
      ...copy(pick("Stats"), { tone: "paper" }),
      ...copy(pick("Logos"), { tone: "surface" }),
      ...copy(pick("Speaking"), { tone: "paper" }),
      ...copy(pick("Gallery"), { layout: "feature", tone: "surface" }),
      ...copy(pick("Testimonials"), { tone: "paper" }),
    ];
    const id = await createPage({ title: "Portfolio", slug: "portfolio", kind: "standard", actorId: actor });
    await saveDraft(id, { root: { props: {} }, content }, { title: "Portfolio", description: `Recognition, organisations, speaking and moments from ${s.brand.name}'s work.` }, actor);
    await publishPage(id, actor, "Portfolio page");
    console.log(`portfolio: created with ${content.map((b) => b.type).join(", ")}`);
  } else console.log("portfolio: already exists — left unchanged");

  // Event pop-ups: full flyer layout (registration, countdown data, payments and tracking unchanged).
  const ups = await db.query<{ id: string }>("update site_popups set layout = 'flyer' where kind = 'event' and layout <> 'flyer' returning id");
  for (const u of ups) await audit({ actorId: actor, action: "popup.update", entityType: "popup", entityId: u.id });
  console.log(`popups: ${ups.length} event pop-up(s) set to the flyer layout`);

  await requestRevalidation(["settings", "pages", "popups"]).catch((e) => console.warn("Cache refresh failed — restart the web app:", (e as Error).message));
}

main().catch((e) => { console.error("apply-pathways-layout failed:", (e as Error).message); process.exitCode = 1; }).finally(() => closePool());
