import Link from "next/link";
import type { Block, BlockProps } from "@/features/website-builder/domain/blocks";
import {
  getPublicArticles, getPublicCourses, getPublicEvents, getPublicServices, getPublicTestimonials, type PublicTestimonial,
} from "@/features/website/application/public-queries";
import { ArticleCard, CourseCard, EventCard, ServiceCard, priceLabel } from "./cards";
import { Emphasis, Paragraphs } from "./emphasis";
import { getPublicSettings } from "@/lib/cache";
import { srcSetsFor } from "@/features/media/application/srcset";
import { Eyebrow, Img, SectionHead, toneClass, Pathways, Hero, Introduction, Statement, EditorialText, ImageText, Stats, Logos, Timeline, Speaking, Gallery, Video, Faq, Pricing, Newsletter, CallToAction, Assessment, Spacer } from "./blocks-static";

/* Data-backed blocks (server only) ---------------------------------------- */

async function Services(p: BlockProps<"Services">) {
  const all = await getPublicServices();
  const list = (p.source === "featured" ? all.filter((s) => s.featured) : all).slice(0, p.limit);
  const items = list.length ? list : all.slice(0, p.limit);
  if (!items.length) return null;
  return (
    <section className={`${toneClass(p.tone)} section-y`}>
      <div className="site-container">
        <SectionHead eyebrow={p.eyebrow} heading={p.heading} intro={p.intro} cta={p.cta} />
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {items.map((s, i) => <div key={s.id} className="reveal h-full"><ServiceCard s={s} index={i} /></div>)}
        </div>
      </div>
    </section>
  );
}

async function Events(p: BlockProps<"Events">) {
  const now = Date.now();
  const items = (await getPublicEvents()).filter((e) => e.status === "published" && Date.parse(e.endsAt) > now).slice(0, p.limit);
  if (!items.length) return null;
  const [first, ...rest] = items;
  return (
    <section className={`${toneClass(p.tone)} section-y`}>
      <div className="site-container">
        <SectionHead eyebrow={p.eyebrow} heading={p.heading} intro={p.intro} cta={p.cta} />
        <div className="reveal"><EventCard e={first} featured /></div>
        {rest.length > 0 && (
          <div className="mt-20 grid gap-14 border-t border-[var(--line)] pt-14 md:grid-cols-2">
            {rest.map((e) => <div key={e.id} className="reveal"><EventCard e={e} /></div>)}
          </div>
        )}
      </div>
    </section>
  );
}

async function Courses(p: BlockProps<"Courses">) {
  const items = (await getPublicCourses()).filter((c) => c.visibility === "public").slice(0, p.limit);
  if (!items.length) return null;
  return (
    <section className={`${toneClass(p.tone)} section-y`}>
      <div className="site-container">
        <SectionHead eyebrow={p.eyebrow} heading={p.heading} intro={p.intro} cta={p.cta} />
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-3">
          {items.map((c) => <div key={c.id} className="reveal"><CourseCard c={c} /></div>)}
        </div>
      </div>
    </section>
  );
}

async function Articles(p: BlockProps<"Articles">) {
  const items = await getPublicArticles({ limit: p.limit, featuredOnly: p.featuredOnly });
  if (!items.length) return null;
  const [lead, ...rest] = items;
  return (
    <section className={`${toneClass(p.tone)} section-y`}>
      <div className="site-container">
        <SectionHead eyebrow={p.eyebrow} heading={p.heading} cta={p.cta} />
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="reveal lg:col-span-7"><ArticleCard a={lead} large /></div>
          <div className="space-y-12 lg:col-span-4 lg:col-start-9">
            {rest.map((a) => <div key={a.id} className="reveal border-t border-[var(--line)] pt-8"><ArticleCard a={a} /></div>)}
          </div>
        </div>
      </div>
    </section>
  );
}

/** A genuine review card: initials, name, verified badge only when the CRM proves a purchase, date, stars, quote. */
export function ReviewCard({ t }: { t: PublicTestimonial }) {
  const initials = t.authorName.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  const when = t.date ? new Date(t.date).toLocaleDateString("en-GB", { month: "short", year: "numeric" }) : "";
  return (
    <figure className="flex h-full flex-col rounded-xl border border-[var(--line)] bg-[var(--paper)] p-6 md:p-7">
      <figcaption className="flex items-center gap-3">
        {t.photoUrl
          ? <Img src={t.photoUrl} alt="" className="size-11 rounded-full object-cover" />
          : <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-[var(--brand-accent)] text-sm font-semibold text-[var(--brand-accent-ink)]">{initials}</span>}
        <span className="min-w-0">
          <span className="flex flex-wrap items-center gap-x-2 text-sm font-semibold">{t.authorName}
            {t.verifiedPurchase && <span className="text-xs font-normal text-[var(--brand-accent)]">• Verified purchase</span>}</span>
          <span className="block text-xs text-[var(--muted-ink)]">{[t.authorTitle || t.company, when].filter(Boolean).join(" · ")}</span>
        </span>
      </figcaption>
      {t.rating && <p className="mt-4 text-[var(--highlight)]" aria-label={`${t.rating} out of 5`}>{"★".repeat(t.rating)}<span className="text-[var(--line)]">{"★".repeat(5 - t.rating)}</span></p>}
      <blockquote className="mt-3 flex-1 leading-relaxed">“{t.quote}”</blockquote>
    </figure>
  );
}

async function Testimonials(p: BlockProps<"Testimonials">) {
  const all = await getPublicTestimonials();
  const items = (p.featuredOnly ? all.filter((t) => t.featured) : all).slice(0, p.limit);
  if (!items.length) return null; // only genuine, approved reviews — never placeholders
  return (
    <section className={`${toneClass(p.tone)} section-y`}>
      <div className="site-container">
        <div className="mb-8 flex flex-col gap-3 md:mb-10 md:flex-row md:items-end md:justify-between">
          <div><Eyebrow text={p.eyebrow} />{p.heading && <h2 className="display-md mt-3"><Emphasis text={p.heading} /></h2>}</div>
          <Link href="/testimonials" className="text-sm font-semibold text-[var(--brand-accent)] underline decoration-[1.5px] underline-offset-4">See all reviews</Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {items.slice(0, 3).map((t) => <div key={t.id} className="reveal"><ReviewCard t={t} /></div>)}
        </div>
      </div>
    </section>
  );
}

async function BookingCard(p: BlockProps<"BookingCard">) {
  const service = (await getPublicServices()).find((s) => s.slug === p.serviceSlug);
  if (!service) return null;
  return (
    <section className={`${toneClass(p.tone)} section-y-sm`}>
      <div className="site-container">
        <div className="reveal card-frame grid gap-8 p-8 md:grid-cols-12 md:items-center md:p-12">
          <div className="md:col-span-7">
            <p className="eyebrow">{service.durationMinutes} minutes · {priceLabel(service.priceMinor, service.currency, service.priceDisplay)}</p>
            <h2 className="display-md mt-4">{p.heading || service.name}</h2>
            <p className="mt-4 text-[var(--muted-ink)]">{p.body || service.summary}</p>
          </div>
          <div className="md:col-span-4 md:col-start-9 md:text-right">
            <Link href={`/book/${service.slug}`} className="btn btn-primary">Choose a time</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

const lines = (t: string) => t.split("\n").map((l) => l.replace(/^[-•*]\s*/, "").trim()).filter(Boolean);

/** Biography rendered live from Studio → Business profile. Empty parts are not shown. */
async function Profile(p: BlockProps<"Profile">) {
  const s = await getPublicSettings();
  const bio = s.profile.longBio || s.brand.shortBio;
  if (!bio) return null;
  const lists = [
    p.showExpertise && { title: "Areas of expertise", items: lines(s.profile.expertise) },
    p.showAchievements && { title: "Recognition", items: lines(s.profile.achievements) },
    p.showQualifications && { title: "Qualifications", items: lines(s.profile.qualifications) },
  ].filter((x): x is { title: string; items: string[] } => Boolean(x && x.items.length));
  const image = p.imageUrl || s.brand.portraitUrl;
  const srcSet = image ? (await srcSetsFor([image]).catch(() => ({} as Record<string, string>)))[image] : undefined;
  const cards = [
    ...(p.showMission && s.profile.mission ? [{ title: "Mission", body: s.profile.mission }] : []),
    ...(p.showMission && s.profile.vision ? [{ title: "Vision", body: s.profile.vision }] : []),
  ];
  return (
    <section className={`${toneClass(p.tone)} section-y`}>
      <div className="site-container max-w-4xl">
        <div className="reveal flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-8">
          {image && <Img src={image} alt={p.imageAlt || s.brand.portraitAlt || s.profile.fullName || s.brand.name} srcSet={srcSet} sizes="128px" className="size-24 shrink-0 rounded-full object-cover object-top md:size-32" />}
          <div>
            <Eyebrow text={p.eyebrow} />
            {p.heading && <h2 className="display-md mt-3"><Emphasis text={p.heading} /></h2>}
          </div>
        </div>
        <Paragraphs text={bio} className="prose-site reveal mt-10" />
        {(cards.length > 0 || lists.length > 0) && (
          <div className="mt-12 grid gap-4 md:grid-cols-2">
            {cards.map((c) => (
              <div key={c.title} className="reveal rounded-xl bg-[var(--surface)] p-6 md:p-7">
                <p className="eyebrow">{c.title}</p>
                <p className="mt-3 leading-relaxed">{c.body}</p>
              </div>
            ))}
            {lists.map((l) => (
              <div key={l.title} className="reveal rounded-xl border border-[var(--line)] p-6 md:p-7">
                <p className="eyebrow">{l.title}</p>
                <ul className="mt-4 space-y-2.5">{l.items.map((i) => <li key={i} className="flex gap-3 leading-relaxed"><span aria-hidden className="mt-[0.65em] size-1.5 shrink-0 rounded-full bg-[var(--highlight)]" />{i}</li>)}</ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/* Registry --------------------------------------------------------------- */

const RENDERERS: { [K in Block["type"]]: (p: BlockProps<K>) => React.ReactNode | Promise<React.ReactNode> } = {
  Hero, Pathways, Introduction, Statement, EditorialText, ImageText, Services, Events, Courses, Articles, Testimonials, Stats, Logos,
  Timeline, Speaking, Gallery, Video, Faq, Pricing, Newsletter, CallToAction, BookingCard, Assessment, Spacer, Profile,
};

export async function RenderBlocks({ blocks }: { blocks: Block[] }) {
  // Responsive image candidates for uploaded photos (phones get the 480/960 px versions).
  const sets = await srcSetsFor(blocks.map((b) => (b.props as { imageUrl?: string }).imageUrl ?? "")).catch(() => ({} as Record<string, string>));
  return (
    <>
      {blocks.map((b, i) => {
        if ((b.props as { hidden?: boolean }).hidden) return null;
        const Component = RENDERERS[b.type] as (p: unknown) => React.ReactNode;
        const url = (b.props as { imageUrl?: string }).imageUrl;
        const props = url && sets[url] ? { ...b.props, imageSrcSet: sets[url] } : b.props;
        return Component ? <Component key={(b.props as { id?: string }).id ?? i} {...props} /> : null;
      })}
    </>
  );
}
