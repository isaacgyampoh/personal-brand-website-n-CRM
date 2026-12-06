import Link from "next/link";
import type { Block, BlockProps } from "@/features/website-builder/domain/blocks";
import {
  getPublicArticles, getPublicCourses, getPublicEvents, getPublicServices, getPublicTestimonials, type PublicTestimonial,
} from "@/features/website/application/public-queries";
import { InfluenceSection } from "./influence";
import { ArticleCard, CourseCard, EventRow, ServiceRow, priceLabel } from "./cards";
import { Emphasis, Paragraphs } from "./emphasis";
import { getPublicSettings } from "@/lib/cache";
import { srcSetsFor } from "@/features/media/application/srcset";
import { Img, Marker, SectionHead, Words, toneClass, Pathways, Hero, Introduction, Statement, EditorialText, ImageText, Stats, Logos, Timeline, Speaking, Gallery, Video, Faq, Pricing, Newsletter, CallToAction, Assessment, Spacer } from "./blocks-static";

/* Data-backed blocks (server only) ---------------------------------------- */

type N = { _n?: number };

/** Ways to work together: a numbered index — each row goes to the service's own booking or enquiry page. */
async function Services(p: BlockProps<"Services"> & N) {
  const all = await getPublicServices();
  const list = (p.source === "featured" ? all.filter((s) => s.featured) : all).slice(0, p.limit);
  const items = list.length ? list : all.slice(0, p.limit);
  if (!items.length) return null;
  return (
    <section className={`${toneClass(p.tone)} section-y`}>
      <div className="site-container">
        <SectionHead n={p._n} eyebrow={p.eyebrow} heading={p.heading} intro={p.intro} cta={p.cta} />
        <ol>{items.map((s, i) => <ServiceRow key={s.id} s={s} index={i} />)}</ol>
      </div>
    </section>
  );
}

/** The next masterclasses, each with its whole flyer, facts and registration. Hidden when none are open. */
async function Events(p: BlockProps<"Events"> & N) {
  const now = Date.now();
  const items = (await getPublicEvents()).filter((e) => e.status === "published" && Date.parse(e.endsAt) > now).slice(0, p.limit);
  if (!items.length) return null;
  const sets = await srcSetsFor(items.map((e) => e.flyerUrl || e.coverUrl).filter((u): u is string => Boolean(u))).catch(() => ({} as Record<string, string>));
  return (
    <section className={`${toneClass(p.tone)} section-y`}>
      <div className="site-container">
        <SectionHead n={p._n} eyebrow={p.eyebrow} heading={p.heading} intro={p.intro} cta={p.cta} size="lg" />
        {items.map((e) => <EventRow key={e.id} e={e} live={Date.parse(e.startsAt) <= now} srcSet={sets[(e.flyerUrl || e.coverUrl) ?? ""]} />)}
      </div>
    </section>
  );
}

async function Courses(p: BlockProps<"Courses"> & N) {
  const items = (await getPublicCourses()).filter((c) => c.visibility === "public").slice(0, p.limit);
  if (!items.length) return null;
  return (
    <section className={`${toneClass(p.tone)} section-y`}>
      <div className="site-container">
        <SectionHead n={p._n} eyebrow={p.eyebrow} heading={p.heading} intro={p.intro} cta={p.cta} />
        <div className="grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((c) => <div key={c.id} className="rise"><CourseCard c={c} /></div>)}
        </div>
      </div>
    </section>
  );
}

/** Insights as a publication: a lead story, then a ruled list. */
async function Articles(p: BlockProps<"Articles"> & N) {
  const items = await getPublicArticles({ limit: p.limit, featuredOnly: p.featuredOnly });
  if (!items.length) return null;
  const [lead, ...rest] = items;
  return (
    <section className={`${toneClass(p.tone)} section-y`}>
      <div className="site-container">
        <SectionHead n={p._n} eyebrow={p.eyebrow} heading={p.heading} cta={p.cta} />
        <div className="ed-grid gap-y-12">
          <div className="rise col-span-12 md:col-span-7"><ArticleCard a={lead} large /></div>
          <div className="col-span-12 md:col-span-4 md:col-start-9">
            {rest.map((a) => <div key={a.id} className="rise border-t border-[var(--line)] py-8 first:pt-0 first:border-t-0"><ArticleCard a={{ ...a, coverUrl: null }} /></div>)}
          </div>
        </div>
      </div>
    </section>
  );
}

/** A genuine review: quote first, then the person. "Verified purchase" only when the CRM proves a purchase. */
export function ReviewCard({ t }: { t: PublicTestimonial }) {
  const when = t.date ? new Date(t.date).toLocaleDateString("en-GB", { month: "long", year: "numeric" }) : "";
  return (
    <figure className="flex h-full flex-col border-t border-[var(--line)] pt-7">
      {t.rating && <p className="t-label text-[var(--ink)]" aria-label={`${t.rating} out of 5`}><span aria-hidden>{"★".repeat(t.rating)}<span className="opacity-30">{"★".repeat(5 - t.rating)}</span></span></p>}
      <blockquote className="mt-4 flex-1 font-display text-[clamp(1.2rem,1.6vw,1.5rem)] leading-snug">“{t.quote}”</blockquote>
      <figcaption className="mt-7 flex items-center gap-4">
        {t.photoUrl && <Img src={t.photoUrl} alt="" className="size-12 object-cover grayscale" />}
        <span className="text-[0.88rem]">
          <span className="block">{t.authorName}{t.verifiedPurchase && <span className="t-label ml-2 text-[var(--brand-accent)]">Verified purchase</span>}</span>
          <span className="block text-[var(--muted-ink)]">{[t.authorTitle, t.company, when].filter(Boolean).join(" · ")}</span>
        </span>
      </figcaption>
    </figure>
  );
}

/** Testimonials: one quote set large, the rest beside it. Only approved, consented reviews; hidden if none. */
async function Testimonials(p: BlockProps<"Testimonials"> & N) {
  const all = await getPublicTestimonials();
  const items = (p.featuredOnly ? all.filter((t) => t.featured) : all).slice(0, p.limit);
  if (!items.length) return null;
  const [lead, ...rest] = items;
  return (
    <section className={`${toneClass(p.tone)} section-y`}>
      <div className="site-container ed-grid gap-y-12">
        <Marker n={p._n} text={p.eyebrow || "In their words"} className="col-span-12 md:col-span-3 md:pt-3" />
        <figure className="rise col-span-12 md:col-span-9">
          <blockquote className="t-statement">“<Words text={lead.quote} />”</blockquote>
          <figcaption className="mt-8 text-[0.9rem]">{lead.authorName}<span className="text-[var(--muted-ink)]">{[lead.authorTitle, lead.company].filter(Boolean).length ? ` — ${[lead.authorTitle, lead.company].filter(Boolean).join(", ")}` : ""}</span>
            {lead.verifiedPurchase && <span className="t-label ml-3 text-[var(--brand-accent)]">Verified purchase</span>}</figcaption>
        </figure>
        {rest.length > 0 && (
          <div className="col-span-12 grid gap-x-6 gap-y-10 md:col-span-9 md:col-start-4 md:grid-cols-2">
            {rest.slice(0, 4).map((t) => <div key={t.id} className="rise"><ReviewCard t={t} /></div>)}
          </div>
        )}
        <p className="col-span-12 md:col-span-9 md:col-start-4"><Link href="/testimonials" className="link-u text-[0.9rem]">All reviews</Link></p>
      </div>
    </section>
  );
}

async function BookingCard(p: BlockProps<"BookingCard"> & N) {
  const service = (await getPublicServices()).find((s) => s.slug === p.serviceSlug);
  if (!service) return null;
  return (
    <section className={`${toneClass(p.tone)} section-y-sm`}>
      <div className="site-container ed-grid gap-y-8 border-y border-[var(--line)] py-12">
        <Marker n={p._n} text={`${service.durationMinutes} minutes · ${priceLabel(service.priceMinor, service.currency, service.priceDisplay)}`} className="col-span-12 md:col-span-3" />
        <div className="col-span-12 md:col-span-6">
          <h2 className="display-md">{p.heading || service.name}</h2>
          <p className="mt-4 text-[var(--muted-ink)]">{p.body || service.summary}</p>
        </div>
        <div className="col-span-12 md:col-span-3 md:self-end md:text-right">
          <Link href={`/book/${service.slug}`} className="btn btn-primary">Choose a time</Link>
        </div>
      </div>
    </section>
  );
}

const lines = (t: string) => t.split("\n").map((l) => l.replace(/^[-•*]\s*/, "").trim()).filter(Boolean);

/** Biography rendered live from Studio → Business profile: portrait, story, then the record (recognition, expertise). */
/** Where Esther publishes, with the verified figures kept in Studio. Hidden when no profile links exist. */
async function Influence(p: BlockProps<"Influence"> & N) {
  const s = await getPublicSettings();
  return <InfluenceSection settings={s} n={p._n} eyebrow={p.eyebrow} heading={p.heading} intro={p.intro} tone={p.tone} />;
}

async function Profile(p: BlockProps<"Profile"> & N) {
  const s = await getPublicSettings();
  const bio = s.profile.longBio || s.brand.shortBio;
  if (!bio) return null;
  const lists = [
    p.showAchievements && { title: "Recognition", items: lines(s.profile.achievements) },
    p.showExpertise && { title: "Expertise", items: lines(s.profile.expertise) },
    p.showQualifications && { title: "Qualifications", items: lines(s.profile.qualifications) },
  ].filter((x): x is { title: string; items: string[] } => Boolean(x && x.items.length));
  const image = p.imageUrl || s.brand.portraitUrl;
  const srcSet = image ? (await srcSetsFor([image]).catch(() => ({} as Record<string, string>)))[image] : undefined;
  const [first, ...more] = bio.split(/\n{2,}/);
  return (
    <section className={`${toneClass(p.tone)} section-y`}>
      <div className="site-container ed-grid gap-y-12">
        <Marker n={p._n} text={p.eyebrow} className="col-span-12" />
        {image && (
          <div className="col-span-12 md:col-span-4">
            <div className="md:sticky md:top-[calc(var(--header-h)+2rem)]">
              <div className="img-frame aspect-[3/4]"><Img src={image} alt={p.imageAlt || s.brand.portraitAlt || s.profile.fullName || s.brand.name} srcSet={srcSet} sizes="(min-width: 768px) 32vw, 92vw" className="absolute inset-0 size-full object-cover object-top" /></div>
              {p.heading && <h2 className="display-sm mt-6"><Emphasis text={p.heading} /></h2>}
            </div>
          </div>
        )}
        <div className={`col-span-12 ${image ? "md:col-span-7 md:col-start-6" : "md:col-span-9 md:col-start-4"}`}>
          <p className="t-statement"><Words text={first} /></p>
          {more.length > 0 && <Paragraphs text={more.join("\n\n")} className="prose-site mt-12" />}
          {p.showMission && (s.profile.mission || s.profile.vision) && (
            <div className="mt-16 grid gap-10 border-t border-[var(--line)] pt-10 md:grid-cols-2">
              {s.profile.mission && <div><p className="t-label">Mission</p><p className="mt-4 font-display text-[clamp(1.3rem,1.8vw,1.7rem)] leading-snug">{s.profile.mission}</p></div>}
              {s.profile.vision && <div><p className="t-label">Vision</p><p className="mt-4 font-display text-[clamp(1.3rem,1.8vw,1.7rem)] leading-snug">{s.profile.vision}</p></div>}
            </div>
          )}
          {lists.map((l) => (
            <div key={l.title} className="mt-16">
              <p className="t-label">{l.title}</p>
              <ol className="mt-5">
                {l.items.map((i, k) => (
                  <li key={i} className="grid grid-cols-[2.5rem_1fr] gap-3 border-t border-[var(--line)] py-4 last:border-b">
                    <span className="text-[0.75rem] tabular-nums text-[var(--muted-ink)]">{String(k + 1).padStart(2, "0")}</span><span>{i}</span>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* Registry --------------------------------------------------------------- */

const RENDERERS: { [K in Block["type"]]: (p: BlockProps<K>) => React.ReactNode | Promise<React.ReactNode> } = {
  Hero, Pathways, Introduction, Statement, EditorialText, ImageText, Services, Events, Courses, Articles, Testimonials, Stats, Logos,
  Timeline, Speaking, Gallery, Video, Faq, Pricing, Newsletter, CallToAction, BookingCard, Assessment, Spacer, Profile, Influence,
};

/** Live sections with nothing to show right now (so they are skipped, and numbering has no gaps). */
async function emptyLiveSections(blocks: Block[]): Promise<Set<string>> {
  const has = (t: string) => blocks.some((b) => b.type === t && !(b.props as { hidden?: boolean }).hidden);
  const out = new Set<string>();
  const now = Date.now();
  await Promise.all([
    has("Events") && getPublicEvents().then((l) => { if (!l.some((e) => e.status === "published" && Date.parse(e.endsAt) > now)) out.add("Events"); }),
    has("Testimonials") && getPublicTestimonials().then((l) => { if (!l.length) out.add("Testimonials"); }),
    has("Articles") && getPublicArticles({ limit: 1 }).then((l) => { if (!l.length) out.add("Articles"); }),
    has("Courses") && getPublicCourses().then((l) => { if (!l.some((c) => c.visibility === "public")) out.add("Courses"); }),
    has("Services") && getPublicServices().then((l) => { if (!l.length) out.add("Services"); }),
  ].filter(Boolean));
  return out;
}

export async function RenderBlocks({ blocks }: { blocks: Block[] }) {
  // Responsive image candidates for uploaded photos (phones get the 480/960 px versions).
  let count = 0;
  const empty = await emptyLiveSections(blocks);
  // The first visible section on a page is above the fold: its photograph loads eagerly.
  const firstShown = blocks.findIndex((b) => !(b.props as { hidden?: boolean }).hidden && !empty.has(b.type));
  const sets = await srcSetsFor(blocks.map((b) => (b.props as { imageUrl?: string }).imageUrl ?? "")).catch(() => ({} as Record<string, string>));
  return (
    <>
      {blocks.map((b, i) => {
        if ((b.props as { hidden?: boolean }).hidden) return null;
        const Component = RENDERERS[b.type] as (p: unknown) => React.ReactNode;
        const url = (b.props as { imageUrl?: string }).imageUrl;
        // Sections after the opener are numbered (01, 02…) in their marker column.
        if (empty.has(b.type)) return null;
        const n = b.type === "Hero" || b.type === "Spacer" ? undefined : ++count;
        const props = { ...b.props, _n: n, _first: i === firstShown, ...(url && sets[url] ? { imageSrcSet: sets[url] } : {}) };
        return Component ? <Component key={(b.props as { id?: string }).id ?? i} {...props} /> : null;
      })}
    </>
  );
}
