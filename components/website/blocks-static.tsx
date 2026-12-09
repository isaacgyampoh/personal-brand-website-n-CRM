import Link from "next/link";
import { preload } from "react-dom";
import type { BlockProps } from "@/features/website-builder/domain/blocks";
import { Emphasis, Paragraphs, RisingWords } from "./emphasis";
import { NewsletterForm } from "./newsletter-form";

/**
 * Presentational website blocks with no server dependencies. Used by the
 * public renderer AND the visual editor canvas, so previews match the site.
 *
 * Editorial system (docs/design-system.md): a 12-column grid whose left
 * columns hold a quiet section marker; display type in Times set large and
 * tight; square geometry; each block has its own composition.
 */

/* Shared bits ------------------------------------------------------------ */

export const toneClass = (tone?: string) => `tone-${tone ?? "paper"}`;
/** Section number injected by RenderBlocks (visible sections only). */
type Numbered = { _n?: number; /** first section on the page (above the fold) */ _first?: boolean };
const num = (n?: number) => (n ? String(n).padStart(2, "0") : "");

export function Cta({ cta, variant = "primary" }: { cta?: { label: string; href: string }; variant?: "primary" | "outline" | "link" | "accent" }) {
  if (!cta?.label || !cta.href) return null;
  const external = cta.href.startsWith("http");
  return (
    <Link href={cta.href} className={`btn btn-${variant}`} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {cta.label}
    </Link>
  );
}

/** Section marker for the left column: "(03)  Ways to work together". */
export function Marker({ n, text, className = "" }: { n?: number; text?: string; className?: string }) {
  if (!text && !n) return null;
  return <p className={`marker ${className}`}>{n ? <b>({num(n)})</b> : null}{text && <span>{text}</span>}</p>;
}

/** Kept for pages that show a single small label. */
export function Eyebrow({ text }: { text?: string }) {
  return text ? <p className="eyebrow">{text}</p> : null;
}

/** Responsive candidates for uploaded images, filled in server-side by RenderBlocks (features/media/application/srcset.ts). */
export type SrcSets = Record<string, string>;

export function Img({ src, alt, className = "", priority = false, srcSet, sizes }: { src: string; alt: string; className?: string; priority?: boolean; srcSet?: string; sizes?: string }) {
  // Above-the-fold photographs are requested from the document head, before CSS and layout.
  if (priority) preload(src, { as: "image", fetchPriority: "high", ...(srcSet ? { imageSrcSet: srcSet, imageSizes: sizes ?? "100vw" } : {}) });
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={className} loading={priority ? "eager" : "lazy"} decoding="async" {...(srcSet ? { srcSet, sizes: sizes ?? "100vw" } : {})} {...(priority ? { fetchPriority: "high" as const } : {})} />;
}

export function videoEmbed(url: string): string | null {
  const yt = /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/.exec(url);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0`;
  const vm = /vimeo\.com\/(?:video\/)?(\d+)/.exec(url);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}?dnt=1`;
  return null;
}

/** Statement text split into words, so each can darken as it scrolls into view (CSS only). */
export function Words({ text }: { text: string }) {
  const parts = text.split(/(\*[^*]+\*)/g).filter(Boolean);
  return (
    <span className="words">
      {parts.flatMap((p, i) => {
        const em = p.startsWith("*") && p.endsWith("*") && p.length > 2;
        const words = (em ? p.slice(1, -1) : p).split(/(\s+)/).filter(Boolean);
        return words.map((w, j) => (/^\s+$/.test(w) ? w : <span key={`${i}-${j}`}>{em ? <em>{w}</em> : w}</span>));
      })}
    </span>
  );
}

/** Editorial section head: marker in the left columns, heading across the rest. */
export function SectionHead({ n, eyebrow, heading, intro, cta, size = "lg" }: { n?: number; eyebrow?: string; heading?: string; intro?: string; cta?: { label: string; href: string }; size?: "xl" | "lg" | "md"; align?: string }) {
  if (!heading && !eyebrow) return null;
  return (
    <div className="ed-grid rise mb-12 gap-y-6 md:mb-20">
      <Marker n={n} text={eyebrow} className="col-span-12 md:col-span-3 md:pt-3" />
      <div className="col-span-12 md:col-span-9">
        {heading && <h2 className={`display-${size} max-w-[16ch]`}><Emphasis text={heading} /></h2>}
        {(intro || cta?.label) && (
          <div className="mt-8 grid gap-6 md:grid-cols-9">
            {intro && <p className="lede md:col-span-5">{intro}</p>}
            {cta?.label && <div className="md:col-span-3 md:col-start-7 md:self-end md:justify-self-end"><Cta cta={cta} variant="link" /></div>}
          </div>
        )}
      </div>
    </div>
  );
}

/* Hero -------------------------------------------------------------------- */

export function Hero(p: BlockProps<"Hero"> & Numbered) {
  if (!p.headline) return null;
  const srcSet = (p as { imageSrcSet?: string }).imageSrcSet;
  const embed = p.videoUrl ? videoEmbed(p.videoUrl) : null;
  const actions = (p.primaryCta.label || p.secondaryCta.label) && (
    <div className="flex flex-wrap items-center gap-3">
      <Cta cta={p.primaryCta} variant="primary" />
      <Cta cta={p.secondaryCta} variant="outline" />
    </div>
  );

  // Page opener with a photograph (About, Portfolio…): title across the page, photo and text staggered below.
  if (p.variant === "banner") {
    return (
      <header className={`${toneClass(p.tone === "ink" ? "paper" : p.tone)}`}>
        <div className="site-container ed-grid gap-y-10 pb-16 pt-[clamp(2.5rem,7vw,7rem)] md:pb-24">
          <Marker text={p.eyebrow} className="hero-in col-span-12" />
          <h1 className="display-xl hero-in col-span-12 lg:col-span-11"><Emphasis text={p.headline} />{p.emphasis && <> <em>{p.emphasis}</em></>}</h1>
          {p.imageUrl ? (
            <>
              <div className="col-span-12 md:col-span-5 md:mt-6">
                <div className="img-frame zoom-in aspect-[4/5]"><Img src={p.imageUrl} alt={p.imageAlt} priority srcSet={srcSet} sizes="(min-width: 768px) 40vw, 92vw" className="absolute inset-0 size-full object-cover object-[50%_25%]" /></div>
              </div>
              <div className="col-span-12 md:col-span-6 md:col-start-7 md:self-end">
                {p.body && <p className="t-statement"><Words text={p.body} /></p>}
                {actions && <div className="mt-10">{actions}</div>}
              </div>
            </>
          ) : (
            <div className="col-span-12 md:col-span-8 md:col-start-5 lg:col-span-6 lg:col-start-7">
              {p.body && <p className="lede">{p.body}</p>}
              {actions && <div className="mt-8">{actions}</div>}
            </div>
          )}
        </div>
      </header>
    );
  }

  // Typographic opener (no photograph).
  if (p.variant === "statement" || (!p.imageUrl && !embed)) {
    return (
      <section className={`${toneClass(p.tone)} ${p.tone === "ink" ? "-mt-[var(--header-h)] pt-[var(--header-h)]" : ""}`} data-header-tone={p.tone === "ink" ? "dark" : undefined}>
        <div className="site-container ed-grid gap-y-10 pb-20 pt-[clamp(3rem,8vw,8rem)] md:pb-28">
          <Marker text={p.eyebrow} className="hero-in col-span-12" />
          <h1 className="t-giant hero-in col-span-12"><Emphasis text={p.headline} />{p.emphasis && <> <em>{p.emphasis}</em></>}</h1>
          <div className="col-span-12 md:col-span-6 md:col-start-7">
            {p.body && <p className="lede">{p.body}</p>}
            {actions && <div className="mt-8">{actions}</div>}
          </div>
        </div>
      </section>
    );
  }

  // Homepage: portrait centred on deep brown, the statement set across it.
  const statement = p.statement || p.headline;
  return (
    <section className="on-dark hero-ed -mt-[var(--header-h)] overflow-hidden" data-header-tone="dark">
      <div className="hero-ed__stage site-container pb-16 md:pb-24">
        <div className="hero-ed__photo hero-in">
          {embed ? (
            <iframe src={embed} title={p.imageAlt || "Introduction video"} className="absolute inset-0 size-full" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" />
          ) : (
            <Img src={p.imageUrl} alt={p.imageAlt} priority srcSet={srcSet} sizes="(min-width: 768px) 30vw, 66vw" />
          )}
        </div>
        <div className="relative" style={{ ["--clip-bottom" as string]: "calc(100% + var(--hs) * var(--overlap))" }}>
          <p className="hero-ed__title" aria-hidden={statement === p.headline ? true : undefined}><RisingWords text={statement} /></p>
          <div className="hero-ed__ink" aria-hidden><p className="hero-ed__title"><RisingWords text={statement} /></p></div>
        </div>
        <div className="ed-grid mt-8 gap-y-10 md:mt-14">
          <div className="hero-follow col-span-12 text-center md:col-span-8 md:col-start-3 lg:col-span-6 lg:col-start-4">
            <h1 className="font-display text-[clamp(1.45rem,2.1vw,2.1rem)] leading-tight">{p.headline}{p.emphasis && <> <em className="text-[var(--highlight)]">{p.emphasis}</em></>}</h1>
            {p.eyebrow && <p className="t-label mt-3">{p.eyebrow}</p>}
            {p.body && <p className="lede mx-auto mt-6 max-w-[36rem]">{p.body}</p>}
            {actions && <div className="mt-9 flex justify-center [&>div]:justify-center">{actions}</div>}
          </div>
          {p.badgeTitle && (
            <p className="col-span-12 border-t border-[var(--line)] pt-5 text-center text-[0.78rem] tracking-[0.04em] text-[var(--muted-ink)] md:col-span-6 md:col-start-4">
              <span className="text-white">{p.badgeTitle}</span>{p.badgeText && <> · {p.badgeText}</>}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

/* Text sections ----------------------------------------------------------- */

/** "Where would you like to start?" — a numbered index of choices, each linking to the page that serves it. */
export function Pathways(p: BlockProps<"Pathways"> & Numbered) {
  const items = p.items.filter((i) => i.title && i.href);
  if (!items.length) return null;
  return (
    <section className={`${toneClass(p.tone)} section-y`}>
      <div className="site-container">
        <SectionHead n={p._n} eyebrow={p.eyebrow} heading={p.heading} intro={p.intro} size="lg" />
        <ol className="ed-grid">
          {items.map((i, n) => (
            <li key={n} className="col-span-12 md:col-span-9 md:col-start-4">
              <Link href={i.href} className="index-row grid grid-cols-[3rem_1fr] items-baseline gap-4 py-6 md:grid-cols-[4rem_1fr_1fr] md:py-7">
                <span className="text-[0.75rem] tabular-nums text-[var(--muted-ink)]">{num(n + 1)}</span>
                <span className="display-sm">{i.title}</span>
                {i.description && <span className="col-start-2 text-[0.9rem] text-[var(--muted-ink)] md:col-start-3">{i.description}</span>}
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Introduction(p: BlockProps<"Introduction"> & Numbered) {
  if (!p.heading && !p.body) return null;
  return (
    <section className={`${toneClass(p.tone)} section-y`}>
      <div className="site-container ed-grid gap-y-12">
        <Marker n={p._n} text={p.eyebrow} className="col-span-12" />
        {p.imageUrl && (
          <div className="col-span-12 md:col-span-4">
            <div className="img-frame zoom-in aspect-[3/4]"><Img src={p.imageUrl} alt={p.imageAlt} srcSet={(p as { imageSrcSet?: string }).imageSrcSet} sizes="(min-width: 768px) 33vw, 92vw" className="absolute inset-0 size-full object-cover" /></div>
          </div>
        )}
        <div className={`rise col-span-12 ${p.imageUrl ? "md:col-span-7 md:col-start-6" : "md:col-span-9 md:col-start-4"}`}>
          {p.heading && <h2 className="display-lg"><Emphasis text={p.heading} /></h2>}
          {p.body && <Paragraphs text={p.body} className="prose-site mt-10" />}
          {p.signature && <p className="mt-10 font-display text-3xl italic">{p.signature}</p>}
          {p.cta.label && <div className="mt-10"><Cta cta={p.cta} variant="link" /></div>}
        </div>
      </div>
    </section>
  );
}

/** A positioning statement, set large; its words darken as they scroll into view. */
export function Statement(p: BlockProps<"Statement"> & Numbered) {
  if (!p.statement) return null;
  return (
    <section className={`${toneClass(p.tone)} section-y`}>
      <figure className="site-container ed-grid gap-y-8">
        <Marker n={p._n} text={p.attribution ? undefined : ""} className="col-span-12 md:col-span-3 md:pt-4" />
        <blockquote className="t-statement col-span-12 md:col-span-9"><Words text={p.statement} /></blockquote>
        {p.attribution && <figcaption className="t-label col-span-12 md:col-span-9 md:col-start-4">{p.attribution}</figcaption>}
      </figure>
    </section>
  );
}

export function EditorialText(p: BlockProps<"EditorialText"> & Numbered) {
  if (!p.heading && !p.body) return null;
  if (p.layout === "centered") {
    return (
      <section className={`${toneClass(p.tone)} section-y`}>
        <div className="site-container max-w-3xl text-center">
          <Marker n={p._n} text={p.eyebrow} className="justify-center" />
          {p.heading && <h2 className="display-lg mt-6"><Emphasis text={p.heading} /></h2>}
          {p.body && <Paragraphs text={p.body} className="prose-site mx-auto mt-8" />}
        </div>
      </section>
    );
  }
  return (
    <section className={`${toneClass(p.tone)} section-y`}>
      <div className="site-container ed-grid gap-y-10">
        <div className="col-span-12 md:col-span-4">
          <div className="md:sticky md:top-[calc(var(--header-h)+2rem)]">
            <Marker n={p._n} text={p.eyebrow} />
            {p.heading && <h2 className="display-md mt-6"><Emphasis text={p.heading} /></h2>}
          </div>
        </div>
        <div className="col-span-12 md:col-span-7 md:col-start-6">
          {p.body && <Paragraphs text={p.body} className="prose-site" />}
          {p.layout === "with-aside" && p.aside && (
            <aside className="mt-12 border-t border-[var(--line)] pt-8 font-display text-[clamp(1.5rem,2.3vw,2.2rem)] italic leading-snug">{p.aside}</aside>
          )}
        </div>
      </div>
    </section>
  );
}

/** Story section: a tall photograph and the text staggered beside it. */
export function ImageText(p: BlockProps<"ImageText"> & Numbered) {
  if (!p.heading && !p.body) return null;
  const left = p.imageSide !== "right";
  const [lead, ...rest] = (p.body || "").split(/\n{2,}/);
  return (
    <section className={`${toneClass(p.tone)} section-y`}>
      <div className="site-container ed-grid gap-y-12">
        {p.imageUrl && (
          <div className={`col-span-12 md:col-span-5 ${left ? "" : "md:order-2 md:col-start-8"}`}>
            <figure className="img-frame zoom-in aspect-[4/5]"><Img src={p.imageUrl} alt={p.imageAlt} priority={Boolean(p._first)} srcSet={(p as { imageSrcSet?: string }).imageSrcSet} sizes="(min-width: 768px) 42vw, 92vw" className="absolute inset-0 size-full object-cover" /></figure>
          </div>
        )}
        <div className={`rise col-span-12 flex flex-col md:col-span-6 ${p.imageUrl ? (left ? "md:col-start-7" : "md:order-1 md:col-start-1") : "md:col-span-9 md:col-start-4"} md:pt-[6vw]`}>
          <Marker n={p._n} text={p.eyebrow} />
          {p.heading && <h2 className="display-lg mt-6"><Emphasis text={p.heading} /></h2>}
          {lead && <p className="lede mt-10">{lead}</p>}
          {rest.length > 0 && <Paragraphs text={rest.join("\n\n")} className="prose-site mt-5 text-[var(--muted-ink)]" />}
          {p.cta.label && <div className="mt-10"><Cta cta={p.cta} variant="link" /></div>}
        </div>
      </div>
    </section>
  );
}

/* Proof ------------------------------------------------------------------- */

/** Recognition: one figure set very large, the rest as a ruled list (or a row of figures). */
export function Stats(p: BlockProps<"Stats"> & Numbered) {
  const items = p.items.filter((i) => i.value && i.label);
  if (!items.length) return null;
  if (p.layout === "feature" && items.length > 0) {
    const [lead, ...rest] = items;
    return (
      <section className={`${toneClass(p.tone)} section-y`}>
        <div className="site-container ed-grid gap-y-10">
          <Marker n={p._n} text={p.eyebrow || "Recognition"} className="col-span-12" />
          <p className="rise col-span-12 font-display text-[clamp(6rem,24vw,26rem)] leading-[.78] tracking-[-0.06em] md:col-span-7"><span data-count>{lead.value}</span></p>
          <div className="rise col-span-12 md:col-span-5 md:self-end md:pb-[2vw]">
            <p className="display-md">{lead.label}</p>
            {lead.note && <p className="t-label mt-4">{lead.note}</p>}
          </div>
          {p.heading && <h2 className="display-sm col-span-12 mt-10 md:col-span-9 md:col-start-4"><Emphasis text={p.heading} /></h2>}
          {rest.length > 0 && (
            <dl className="col-span-12 mt-6 md:col-span-9 md:col-start-4">
              {rest.map((i, n) => (
                <div key={n} className="rise grid grid-cols-[minmax(6.5rem,auto)_1fr] items-baseline gap-x-6 border-t border-[var(--line)] py-5 last:border-b md:grid-cols-[12rem_1fr_auto] md:py-6">
                  <dt className="sr-only">{i.label}</dt>
                  <dd className="font-display text-[clamp(1.8rem,3vw,3rem)] leading-none tracking-[-0.02em]"><span data-count>{i.value}</span></dd>
                  <dd className="text-[0.95rem]">{i.label}</dd>
                  {i.note && <dd className="t-label col-start-2 md:col-start-3">{i.note}</dd>}
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>
    );
  }
  return (
    <section className={`${toneClass(p.tone)} section-y-sm`}>
      <div className="site-container">
        <SectionHead n={p._n} eyebrow={p.eyebrow} heading={p.heading} size="md" />
        <dl className={`grid grid-cols-2 border-t border-[var(--line)] ${items.length >= 4 ? "lg:grid-cols-4" : "md:grid-cols-3"}`}>
          {items.map((i, n) => (
            <div key={n} className="rise border-b border-[var(--line)] py-8 pr-6 md:border-b-0 md:py-10">
              <dt className="sr-only">{i.label}</dt>
              <dd className="font-display text-[clamp(2.6rem,5.5vw,5.6rem)] leading-none tracking-[-0.04em]"><span data-count>{i.value}</span></dd>
              <dd className="mt-5 text-[0.92rem]">{i.label}</dd>
              {i.note && <dd className="t-label mt-2">{i.note}</dd>}
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/** Organisations: a ruled wall of logos (quiet until hovered). */
export function Logos(p: BlockProps<"Logos"> & Numbered) {
  const items = p.items.filter((i) => i.name);
  if (!items.length) return null;
  return (
    <section className={`${toneClass(p.tone)} section-y`}>
      <div className="site-container ed-grid gap-y-10">
        <Marker n={p._n} text="Organisations" className="col-span-12 md:col-span-3 md:pt-2" />
        {p.heading && <h2 className="display-md col-span-12 max-w-[20ch] md:col-span-9"><Emphasis text={p.heading} /></h2>}
        <ul className="col-span-12 grid grid-cols-2 gap-px border border-[var(--line)] bg-[var(--line)] sm:grid-cols-4 md:col-span-9 md:col-start-4">
          {items.map((i, n) => {
            const inner = (
              <>
                {i.logoUrl
                  ? <span className="flex flex-1 items-center justify-center"><Img src={i.logoUrl} alt="" className="h-[clamp(4.5rem,8vw,7rem)] w-[72%] object-contain opacity-85 grayscale transition duration-500 group-hover:opacity-100 group-hover:grayscale-0" /></span>
                  : <span className="flex flex-1 items-center justify-center px-3 text-center font-display text-xl">{i.name}</span>}
                <span className="t-label block w-full px-4 pb-3 text-left normal-case leading-snug tracking-[0.02em]">{i.name}</span>
              </>
            );
            return (
              <li key={n} className="group flex aspect-[4/3] flex-col bg-[var(--paper)] [.tone-surface_&]:bg-[var(--surface)]">
                {i.href ? <a href={i.href} target="_blank" rel="noopener noreferrer" className="flex size-full flex-col">{inner}</a> : inner}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export function Timeline(p: BlockProps<"Timeline"> & Numbered) {
  const items = p.items.filter((i) => i.title);
  if (!items.length) return null;
  return (
    <section className={`${toneClass(p.tone)} section-y`}>
      <div className="site-container">
        <SectionHead n={p._n} eyebrow={p.eyebrow} heading={p.heading} size="md" />
        <ol className="ed-grid">
          {items.map((i, n) => (
            <li key={n} className="index-row rise col-span-12 grid grid-cols-[6rem_1fr] gap-6 py-8 md:col-span-9 md:col-start-4 md:grid-cols-[10rem_1fr]">
              <span className="font-display text-3xl">{i.year}</span>
              <div><h3 className="display-sm">{i.title}</h3>{i.body && <p className="mt-3 text-[var(--muted-ink)]">{i.body}</p>}</div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Engagements as a numbered, ruled programme listing. */
export function Speaking(p: BlockProps<"Speaking"> & Numbered) {
  if (!p.heading && !p.items.length) return null;
  return (
    <section className={`${toneClass(p.tone)} section-y`}>
      <div className="site-container">
        <SectionHead n={p._n} eyebrow={p.eyebrow} heading={p.heading} intro={p.body} cta={p.cta} />
        {p.items.length > 0 && (
          <ol className="ed-grid">
            {p.items.map((i, n) => (
              <li key={n} className="index-row rise col-span-12 grid grid-cols-[2.5rem_1fr] gap-x-4 gap-y-2 py-6 md:col-span-9 md:col-start-4 md:grid-cols-[4rem_1.4fr_1fr] md:py-7">
                <span className="pt-1 text-[0.75rem] tabular-nums text-[var(--muted-ink)]">{num(n + 1)}</span>
                <span className="display-sm">{i.title}</span>
                <span className="col-start-2 text-[0.88rem] text-[var(--muted-ink)] md:col-start-3 md:pt-1">{i.detail}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}

/** Photographs, art-directed: a large lead image, then staggered frames. "row" = an even row. */
export function Gallery(p: BlockProps<"Gallery"> & Numbered) {
  const images = p.images.filter((i) => i.url);
  if (!images.length) return null;
  const head = (p.heading || p.eyebrow) && (
    <div className="ed-grid mb-12 gap-y-6 md:mb-16">
      <Marker n={p._n} text={p.eyebrow} className="col-span-12 md:col-span-3 md:pt-3" />
      {p.heading && <h2 className="display-lg col-span-12 md:col-span-6"><Emphasis text={p.heading} /></h2>}
      {p.caption && <p className="col-span-12 text-[0.9rem] text-[var(--muted-ink)] md:col-span-3 md:self-end">{p.caption}</p>}
    </div>
  );
  const frame = (i: (typeof images)[number], ratio: string, sizes: string, k: number, cls = "") => (
    <figure key={k} className={`rise ${cls}`}>
      <div className={`img-frame zoom-in ${ratio}`}><Img src={i.url} alt={i.alt} sizes={sizes} className="absolute inset-0 size-full object-cover" /></div>
      {i.caption && <figcaption className="t-label mt-3 normal-case tracking-[0.02em]">{i.caption}</figcaption>}
    </figure>
  );
  if (p.layout === "row") {
    return (
      <section className={`${toneClass(p.tone)} section-y`}>
        <div className="site-container">
          {head}
          <div className={`grid grid-cols-2 gap-3 md:gap-5 ${images.length >= 4 ? "lg:grid-cols-4" : images.length === 3 ? "md:grid-cols-3" : ""}`}>
            {images.map((i, k) => frame(i, "aspect-[4/5]", "(min-width: 1024px) 25vw, 50vw", k))}
          </div>
        </div>
      </section>
    );
  }
  // Editorial: [large 7 cols + small 4 cols set low], then rows of three with staggered tops.
  const [a, b, ...rest] = images;
  const offsets = ["md:mt-0", "md:mt-[6vw]", "md:mt-[2.5vw]"];
  return (
    <section className={`${toneClass(p.tone)} section-y`}>
      <div className="site-container">
        {head}
        <div className="ed-grid gap-y-8">
          {frame(a, "aspect-[4/3] md:aspect-[5/4]", "(min-width: 768px) 58vw, 92vw", 0, "col-span-12 md:col-span-7")}
          {b && frame(b, "aspect-[4/5]", "(min-width: 768px) 33vw, 92vw", 1, "col-span-12 md:col-span-4 md:col-start-9 md:mt-[8vw]")}
          {rest.map((i, k) => frame(i, "aspect-[4/5]", "(min-width: 768px) 30vw, 46vw", k + 2, `col-span-6 md:col-span-4 ${offsets[k % 3]}`))}
        </div>
      </div>
    </section>
  );
}

export function Video(p: BlockProps<"Video"> & Numbered) {
  const src = p.url ? videoEmbed(p.url) : null;
  if (!src) return null;
  return (
    <section className={`${toneClass(p.tone)} section-y`}>
      <div className="site-container ed-grid gap-y-8">
        <Marker n={p._n} text="Watch" className="col-span-12 md:col-span-3" />
        {p.heading && <h2 className="display-md col-span-12 md:col-span-9"><Emphasis text={p.heading} /></h2>}
        <div className="col-span-12 md:col-span-9 md:col-start-4">
          <div className="img-frame aspect-video"><iframe src={src} title={p.heading || "Video"} loading="lazy" className="absolute inset-0 size-full" allow="encrypted-media; picture-in-picture; fullscreen" /></div>
          {p.caption && <p className="t-label mt-4 normal-case tracking-[0.02em]">{p.caption}</p>}
        </div>
      </div>
    </section>
  );
}

export function Faq(p: BlockProps<"Faq"> & Numbered) {
  const items = p.items.filter((i) => i.question && i.answer);
  if (!items.length) return null;
  return (
    <section className={`${toneClass(p.tone)} section-y`}>
      <div className="site-container">
        <SectionHead n={p._n} eyebrow={p.eyebrow || "Questions"} heading={p.heading} size="md" />
        <div className="ed-grid">
          <div className="col-span-12 border-t border-[var(--line)] md:col-span-9 md:col-start-4">
            {items.map((i, n) => (
              <details key={n} className="group border-b border-[var(--line)]">
                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-5 font-display text-[clamp(1.15rem,1.6vw,1.5rem)] leading-snug">
                  {i.question}<span aria-hidden className="text-2xl font-light transition-transform duration-500 group-open:rotate-45">+</span>
                </summary>
                <Paragraphs text={i.answer} className="prose-site pb-8 text-[var(--muted-ink)]" />
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Pricing(p: BlockProps<"Pricing"> & Numbered) {
  const tiers = p.tiers.filter((t) => t.name);
  if (!tiers.length) return null;
  return (
    <section className={`${toneClass(p.tone)} section-y`}>
      <div className="site-container">
        <SectionHead n={p._n} eyebrow={p.eyebrow} heading={p.heading} intro={p.intro} />
        <div className={`grid border-t border-[var(--line)] md:grid-cols-2 ${tiers.length >= 3 ? "lg:grid-cols-3" : ""}`}>
          {tiers.map((t, n) => (
            <div key={n} className={`rise flex flex-col border-b border-[var(--line)] p-7 md:border-r md:p-10 ${t.highlighted ? "on-dark" : ""}`}>
              <p className="t-label">{t.name}</p>
              <p className="mt-8 font-display text-[clamp(2.6rem,4vw,4rem)] leading-none">{t.price}<span className="ml-2 font-body text-sm text-[var(--muted-ink)]">{t.period}</span></p>
              {t.description && <p className="mt-5 text-[var(--muted-ink)]">{t.description}</p>}
              <ul className="mt-8 flex-1 space-y-3 text-[0.92rem]">
                {t.features.filter((f) => f.text).map((f, k) => <li key={k} className="border-t border-[var(--line)] pt-3">{f.text}</li>)}
              </ul>
              {t.cta.label && <div className="mt-10"><Cta cta={t.cta} variant="primary" /></div>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Newsletter(p: BlockProps<"Newsletter"> & Numbered) {
  return (
    <section className={`${toneClass(p.tone)} section-y`}>
      <div className="site-container ed-grid gap-y-10">
        <Marker n={p._n} text={p.eyebrow || "Newsletter"} className="col-span-12 md:col-span-3" />
        <div className="col-span-12 md:col-span-9 lg:col-span-5">
          <h2 className="display-md"><Emphasis text={p.heading || "Join the newsletter"} /></h2>
          {p.body && <p className="lede mt-6">{p.body}</p>}
        </div>
        <div className="col-span-12 md:col-span-9 md:col-start-4 lg:col-span-4 lg:col-start-9 lg:self-end"><NewsletterForm source="newsletter-block" buttonLabel={p.buttonLabel || undefined} /></div>
      </div>
    </section>
  );
}

/** Closing invitation: the heading set in capitals across the page. */
export function CallToAction(p: BlockProps<"CallToAction"> & Numbered) {
  if (!p.heading) return null;
  const dark = p.tone === "ink" || p.tone === "accent";
  return (
    <section className={`${toneClass(p.tone)} section-y overflow-hidden`}>
      <div className="site-container ed-grid gap-y-10">
        <Marker n={p._n} text={p.eyebrow} className="col-span-12" />
        <h2 className="t-giant rise col-span-12"><Emphasis text={p.heading} /></h2>
        <div className="col-span-12 md:col-span-6 md:col-start-7">
          {p.body && <p className="lede">{p.body}</p>}
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Cta cta={p.primaryCta} variant="primary" />
            <Cta cta={p.secondaryCta} variant={dark ? "outline" : "outline"} />
          </div>
        </div>
      </div>
    </section>
  );
}

export function Assessment(p: BlockProps<"Assessment"> & Numbered) {
  if (!p.heading) return null;
  return (
    <section className={`${toneClass(p.tone)} section-y`}>
      <div className="site-container ed-grid gap-y-8">
        <Marker n={p._n} text={p.eyebrow} className="col-span-12 md:col-span-3" />
        <div className="col-span-12 md:col-span-6"><h2 className="display-lg"><Emphasis text={p.heading} /></h2>{p.body && <p className="lede mt-6">{p.body}</p>}</div>
        <div className="col-span-12 md:col-span-3 md:self-end"><Cta cta={p.cta.label ? p.cta : { label: "Take the assessment", href: p.assessmentSlug ? `/assessment/${p.assessmentSlug}` : "/assessment" }} /></div>
      </div>
    </section>
  );
}

export function Spacer(p: BlockProps<"Spacer">) {
  const h = { sm: "h-10", md: "h-20", lg: "h-32" }[p.size];
  return <div className={`site-container ${h} flex items-center`}>{p.divider && <hr className="rule w-full" />}</div>;
}
