import Link from "next/link";
import type { BlockProps } from "@/features/website-builder/domain/blocks";
import { Emphasis, Paragraphs } from "./emphasis";
import { NewsletterForm } from "./newsletter-form";

/**
 * Presentational website blocks with no server dependencies. Used by the
 * public renderer AND the visual editor canvas, so previews match the site.
 */

/* Shared bits ------------------------------------------------------------ */

export const toneClass = (tone?: string) => `tone-${tone ?? "paper"}`;

export function Cta({ cta, variant = "primary" }: { cta?: { label: string; href: string }; variant?: "primary" | "outline" | "link" | "accent" }) {
  if (!cta?.label || !cta.href) return null;
  const external = cta.href.startsWith("http");
  return (
    <Link href={cta.href} className={`btn btn-${variant}`} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {cta.label}
    </Link>
  );
}

export function Eyebrow({ text }: { text?: string }) {
  return text ? <p className="eyebrow eyebrow-rule">{text}</p> : null;
}

/** Responsive candidates for uploaded images, filled in server-side by RenderBlocks (features/media/application/srcset.ts). */
export type SrcSets = Record<string, string>;

export function Img({ src, alt, className = "", priority = false, srcSet, sizes }: { src: string; alt: string; className?: string; priority?: boolean; srcSet?: string; sizes?: string }) {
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

export function SectionHead({ eyebrow, heading, intro, cta, align = "split" }: { eyebrow?: string; heading?: string; intro?: string; cta?: { label: string; href: string }; align?: "split" | "left" }) {
  if (!heading && !eyebrow) return null;
  return (
    <div className={`reveal mb-14 grid gap-8 md:mb-20 ${align === "split" ? "md:grid-cols-12 md:items-end" : ""}`}>
      <div className="md:col-span-7">
        <Eyebrow text={eyebrow} />
        {heading && <h2 className="display-lg mt-5"><Emphasis text={heading} /></h2>}
      </div>
      {(intro || cta?.label) && (
        <div className="md:col-span-4 md:col-start-9">
          {intro && <p className="lede">{intro}</p>}
          {cta?.label && <div className="mt-6"><Cta cta={cta} variant="link" /></div>}
        </div>
      )}
    </div>
  );
}


export function Hero(p: BlockProps<"Hero">) {
  if (!p.headline) return null;
  const embed = p.videoUrl ? videoEmbed(p.videoUrl) : null;
  const headline = (
    <h1 className="display-xl">
      <Emphasis text={p.headline} />
      {p.emphasis && <> <em>{p.emphasis}</em></>}
    </h1>
  );
  const actions = (p.primaryCta.label || p.secondaryCta.label) && (
    <div className="mt-9 grid gap-3 sm:flex sm:flex-wrap sm:items-center sm:gap-4">
      <Cta cta={p.primaryCta} variant="primary" />
      <Cta cta={p.secondaryCta} variant="outline" />
    </div>
  );

  const srcSet = (p as { imageSrcSet?: string }).imageSrcSet;
  // Rounded photo card with the introduction over the photo (homepage opener).
  if (p.variant === "photo-card" && p.imageUrl) {
    return (
      <section className="px-3 pb-6 pt-3 md:px-6 md:pt-4">
        <div className="relative isolate flex min-h-[78svh] items-end overflow-hidden rounded-[1.5rem] text-white md:min-h-[84svh] md:rounded-[1.75rem]">
          <Img src={p.imageUrl} alt={p.imageAlt} priority srcSet={srcSet} sizes="100vw" className="absolute inset-0 -z-10 size-full object-cover object-[70%_18%]" />
          <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,color-mix(in_oklab,var(--deep)_88%,transparent)_0%,color-mix(in_oklab,var(--deep)_55%,transparent)_45%,transparent_80%)] max-md:bg-[linear-gradient(0deg,color-mix(in_oklab,var(--deep)_92%,transparent)_15%,color-mix(in_oklab,var(--deep)_35%,transparent)_60%,transparent)]" />
          <div className="w-full max-w-2xl px-6 pb-12 pt-40 md:px-14 md:pb-20">
            {p.eyebrow && <p className="eyebrow !text-white/85">{p.eyebrow}</p>}
            <h1 className="display-lg mt-4 !leading-[1.04] text-white">{p.headline}{p.emphasis && <> <em className="!text-[var(--highlight)]">{p.emphasis}</em></>}</h1>
            {p.body && <p className="mt-6 max-w-xl text-[1.02rem] leading-relaxed text-white/90 md:text-[1.08rem]">{p.body}</p>}
            {(p.primaryCta.label || p.secondaryCta.label) && (
              <div className="mt-8 flex flex-wrap gap-3">
                {p.primaryCta.label && <Link href={p.primaryCta.href} className="btn btn-outline !border-white !text-white hover:!bg-white hover:!text-[var(--deep)]">{p.primaryCta.label}</Link>}
                {p.secondaryCta.label && <Link href={p.secondaryCta.href} className="btn btn-link !text-white">{p.secondaryCta.label}</Link>}
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  // Full-width photo banner with a centred title (inner pages).
  if (p.variant === "banner" && p.imageUrl) {
    return <PhotoBanner image={p.imageUrl} imageAlt={p.imageAlt} srcSet={srcSet} eyebrow={p.eyebrow} title={p.headline} intro={p.body}>
      {(p.primaryCta.label || p.secondaryCta.label) && <div className="mt-8 flex flex-wrap justify-center gap-3"><Cta cta={p.primaryCta} variant="primary" /><Cta cta={p.secondaryCta} variant="outline" /></div>}
    </PhotoBanner>;
  }

  if (p.variant === "statement" || (!p.imageUrl && !embed)) {
    return (
      <section className={`${toneClass(p.tone)} relative overflow-hidden`}>
        <div className="site-container pb-20 pt-16 md:pb-32 md:pt-28">
          <div className="max-w-5xl">
            {p.eyebrow && <p className="eyebrow mb-8">{p.eyebrow}</p>}
            {headline}
            <div className="mt-10 grid gap-10 md:grid-cols-12">
              {p.body && <p className="lede md:col-span-6">{p.body}</p>}
              <div className="md:col-span-5 md:col-start-8 md:self-end">{actions}</div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (p.variant === "portrait-full" && p.imageUrl) {
    return (
      <section className="relative isolate min-h-[88svh] overflow-hidden text-[var(--paper)]">
        <Img src={p.imageUrl} alt={p.imageAlt} priority srcSet={(p as { imageSrcSet?: string }).imageSrcSet} sizes="100vw" className="absolute inset-0 -z-10 size-full object-cover object-[60%_20%]" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/75 via-black/30 to-black/10" aria-hidden />
        <div className="site-container flex min-h-[88svh] flex-col justify-end pb-16 pt-32 md:pb-24">
          <div className="max-w-3xl [--muted-ink:rgba(255,255,255,.8)] [&_.btn-primary]:bg-[var(--paper)] [&_.btn-primary]:text-[var(--ink)]">
            {p.eyebrow && <p className="eyebrow mb-6">{p.eyebrow}</p>}
            {headline}
            {p.body && <p className="mt-8 max-w-xl text-lg leading-relaxed opacity-90">{p.body}</p>}
            {actions}
          </div>
        </div>
      </section>
    );
  }

  // Editorial split (default). On a dark tone it becomes a full-height feature opening.
  const deep = p.tone === "ink";
  const badge = p.badgeTitle ? (
    <div className="hero-badge">
      <strong>{p.badgeTitle}</strong>
      {p.badgeText && <span>{p.badgeText}</span>}
    </div>
  ) : null;
  return (
    <section className={`${toneClass(p.tone)} relative overflow-hidden`}>
      <div className={`site-container grid items-center gap-9 lg:grid-cols-12 lg:gap-10 ${deep ? "pb-14 pt-6 md:py-20 lg:min-h-[calc(100svh-84px)] lg:py-16" : "pb-16 pt-6 md:pb-24 md:pt-12"}`}>
        <div className="lg:col-span-6">
          {p.eyebrow && <p className="eyebrow mb-6 md:mb-8">{p.eyebrow}</p>}
          {headline}
          {p.body && <p className="lede mt-7 max-w-xl md:mt-8">{p.body}</p>}
          {actions}
        </div>
        <div className="relative order-first lg:order-none lg:col-span-5 lg:col-start-8">
          {embed ? (
            <div className="img-frame aspect-video">
              <iframe src={embed} title={p.imageAlt || "Introduction video"} className="absolute inset-0 size-full" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" />
            </div>
          ) : (
            <div className="relative mx-auto max-w-[30rem] lg:max-w-none">
              <div className="img-frame aspect-[5/4] shadow-[0_40px_80px_-40px_rgb(0_0_0/.55)] sm:aspect-[4/5]">
                <Img src={p.imageUrl} alt={p.imageAlt} priority srcSet={(p as { imageSrcSet?: string }).imageSrcSet} sizes="(min-width: 1024px) 40vw, 90vw" className="absolute inset-0 size-full object-cover object-[50%_20%]" />
              </div>
              {badge}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/** Full-width photo banner with a centred title — the opener of every inner page. */
export function PhotoBanner({ image, imageAlt = "", srcSet, eyebrow, title, intro, children }: { image: string; imageAlt?: string; srcSet?: string; eyebrow?: string; title: string; intro?: string; children?: React.ReactNode }) {
  return (
    <section className="photo-banner relative isolate flex min-h-[min(72svh,46rem)] items-center justify-center overflow-hidden text-center text-white">
      <Img src={image} alt={imageAlt} priority srcSet={srcSet} sizes="100vw" className="absolute inset-0 -z-10 size-full object-cover object-[50%_22%]" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[color-mix(in_oklab,var(--deep)_68%,transparent)]" />
      <div className="site-container max-w-3xl py-24 md:py-32">
        {eyebrow && <p className="eyebrow !text-white/85">{eyebrow}</p>}
        <h1 className="display-lg mt-4 text-white"><Emphasis text={title} /></h1>
        {intro && <p className="mx-auto mt-6 max-w-2xl text-[1.02rem] leading-relaxed text-white/90 md:text-[1.1rem]">{intro}</p>}
        {children}
      </div>
    </section>
  );
}

/** "What are you looking for?" — stacked choices, each linking to the page that serves it. */
export function Pathways(p: BlockProps<"Pathways">) {
  const items = p.items.filter((i) => i.title && i.href);
  if (!items.length) return null;
  return (
    <section className={`${toneClass(p.tone)} section-y`}>
      <div className="site-container max-w-2xl text-center">
        {p.eyebrow && <p className="eyebrow">{p.eyebrow}</p>}
        {p.heading && <h2 className="display-md mt-4"><Emphasis text={p.heading} /></h2>}
        {p.intro && <p className="mx-auto mt-4 max-w-lg leading-relaxed text-[var(--muted-ink)]">{p.intro}</p>}
        <ul className="mt-10 space-y-3 text-left">
          {items.map((i, n) => (
            <li key={n}>
              <Link href={i.href} className="block rounded-xl border border-[var(--line)] bg-[var(--paper)] px-5 py-4 transition hover:border-[var(--brand-accent)] hover:shadow-[0_10px_30px_-22px_rgb(0_0_0/.45)] md:px-6 md:py-5">
                <span className="block font-semibold">{i.title}</span>
                {i.description && <span className="mt-1 block text-sm leading-relaxed text-[var(--muted-ink)]">{i.description}</span>}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Introduction(p: BlockProps<"Introduction">) {
  if (!p.heading && !p.body) return null;
  return (
    <section className={`${toneClass(p.tone)} section-y`}>
      <div className="site-container grid gap-12 lg:grid-cols-12">
        {p.imageUrl && (
          <div className="reveal lg:col-span-4">
            <div className="img-frame aspect-[3/4]"><Img src={p.imageUrl} alt={p.imageAlt} srcSet={(p as { imageSrcSet?: string }).imageSrcSet} sizes="(min-width: 1024px) 40vw, 90vw" className="absolute inset-0 size-full object-cover" /></div>
          </div>
        )}
        <div className={`reveal ${p.imageUrl ? "lg:col-span-7 lg:col-start-6" : "lg:col-span-8 lg:col-start-3"}`}>
          <Eyebrow text={p.eyebrow} />
          {p.heading && <h2 className="display-lg mt-5"><Emphasis text={p.heading} /></h2>}
          {p.body && <Paragraphs text={p.body} className="prose-site mt-8 text-[color-mix(in_oklab,currentColor_85%,transparent)]" />}
          {p.signature && <p className="mt-10 font-display text-3xl italic">{p.signature}</p>}
          {p.cta.label && <div className="mt-10"><Cta cta={p.cta} variant="outline" /></div>}
        </div>
      </div>
    </section>
  );
}

export function Statement(p: BlockProps<"Statement">) {
  if (!p.statement) return null;
  return (
    <section className={`${toneClass(p.tone)} section-y`}>
      <figure className="site-container reveal max-w-5xl text-center">
        <span aria-hidden className="font-display text-7xl leading-none text-[var(--brand-accent)]">“</span>
        <blockquote className="display-md -mt-4"><Emphasis text={p.statement} /></blockquote>
        {p.attribution && <figcaption className="eyebrow mt-10">{p.attribution}</figcaption>}
      </figure>
    </section>
  );
}

export function EditorialText(p: BlockProps<"EditorialText">) {
  if (!p.heading && !p.body) return null;
  return (
    <section className={`${toneClass(p.tone)} section-y`}>
      <div className={`site-container ${p.layout === "centered" ? "max-w-3xl text-center" : "grid gap-12 lg:grid-cols-12"}`}>
        <div className={p.layout === "centered" ? "" : "reveal lg:col-span-4"}>
          <Eyebrow text={p.eyebrow} />
          {p.heading && <h2 className="display-md mt-5"><Emphasis text={p.heading} /></h2>}
        </div>
        <div className={p.layout === "centered" ? "mt-8" : "reveal lg:col-span-7 lg:col-start-6"}>
          {p.body && <Paragraphs text={p.body} className="prose-site" />}
          {p.layout === "with-aside" && p.aside && (
            <aside className="mt-10 border-l-2 border-[var(--brand-accent)] pl-6 font-display text-2xl italic leading-snug">{p.aside}</aside>
          )}
        </div>
      </div>
    </section>
  );
}

export function ImageText(p: BlockProps<"ImageText">) {
  if (!p.heading && !p.body) return null;
  const image = p.imageUrl && (
    <div className="reveal lg:col-span-6">
      <div className="img-frame aspect-[5/6]"><Img src={p.imageUrl} alt={p.imageAlt} srcSet={(p as { imageSrcSet?: string }).imageSrcSet} sizes="(min-width: 1024px) 45vw, 90vw" className="absolute inset-0 size-full object-cover" /></div>
    </div>
  );
  return (
    <section className={`${toneClass(p.tone)} section-y`}>
      <div className="site-container grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
        {p.imageSide === "left" && image}
        <div className={`reveal ${p.imageUrl ? "lg:col-span-5" : "lg:col-span-8"} ${p.imageSide === "left" ? "lg:col-start-8" : ""}`}>
          <Eyebrow text={p.eyebrow} />
          {p.heading && <h2 className="display-lg mt-5"><Emphasis text={p.heading} /></h2>}
          {p.body && <Paragraphs text={p.body} className="prose-site mt-8" />}
          {p.cta.label && <div className="mt-10"><Cta cta={p.cta} variant="outline" /></div>}
        </div>
        {p.imageSide === "right" && <div className="lg:col-start-7 lg:col-span-6">{image}</div>}
      </div>
    </section>
  );
}

export function Stats(p: BlockProps<"Stats">) {
  const items = p.items.filter((i) => i.value && i.label);
  if (!items.length) return null;
  return (
    <section className={`${toneClass(p.tone)} section-y-sm`}>
      <div className="site-container">
        <SectionHead eyebrow={p.eyebrow} heading={p.heading} align="left" />
        <dl className={`grid grid-cols-2 gap-x-6 gap-y-8 md:gap-x-8 md:gap-y-10 [&>div:last-child:nth-child(odd)]:col-span-2 ${items.length === 3 ? "lg:grid-cols-3 lg:[&>div:last-child:nth-child(odd)]:col-span-1" : "lg:grid-cols-4"}`}>
          {items.map((i, n) => (
            <div key={n} className="reveal border-t-[3px] border-[var(--highlight)] pt-6">
              <dt className="sr-only">{i.label}</dt>
              <dd className="font-display text-[clamp(2.3rem,5.4vw,4.2rem)] leading-none tracking-[-0.03em] text-[var(--brand-accent)] [.tone-ink_&]:text-[var(--highlight)]">{i.value}</dd>
              <dd className="mt-4 text-sm font-semibold">{i.label}</dd>
              {i.note && <dd className="mt-1 text-sm text-[var(--muted-ink)]">{i.note}</dd>}
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export function Logos(p: BlockProps<"Logos">) {
  const items = p.items.filter((i) => i.name);
  if (!items.length) return null;
  return (
    <section className={`${toneClass(p.tone)} section-y-sm`}>
      <div className="site-container">
        {p.heading && <p className="eyebrow mb-8 text-center md:mb-10">{p.heading}</p>}
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8">
          {items.map((i, n) => {
            const inner = i.logoUrl
              ? <Img src={i.logoUrl} alt={i.name} className="max-h-12 w-auto max-w-[80%] object-contain md:max-h-14" />
              : <span className="px-2 text-center font-display text-lg">{i.name}</span>;
            return (
              <li key={n} className="flex aspect-[3/2] items-center justify-center rounded-[calc(var(--site-radius)*2)] border border-[var(--line)] bg-white transition hover:-translate-y-0.5 hover:shadow-[0_12px_30px_-18px_rgb(0_0_0/.35)]">
                {i.href ? <a href={i.href} target="_blank" rel="noopener noreferrer" className="flex size-full items-center justify-center" aria-label={i.name}>{inner}</a> : inner}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export function Timeline(p: BlockProps<"Timeline">) {
  const items = p.items.filter((i) => i.title);
  if (!items.length) return null;
  return (
    <section className={`${toneClass(p.tone)} section-y`}>
      <div className="site-container grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4"><div className="lg:sticky lg:top-32"><Eyebrow text={p.eyebrow} />{p.heading && <h2 className="display-md mt-5"><Emphasis text={p.heading} /></h2>}</div></div>
        <ol className="lg:col-span-7 lg:col-start-6">
          {items.map((i, n) => (
            <li key={n} className="reveal grid grid-cols-[5.5rem_1fr] gap-6 border-t border-[var(--line)] py-8 md:grid-cols-[8rem_1fr]">
              <span className="font-display text-2xl text-[var(--brand-accent)]">{i.year}</span>
              <div><h3 className="text-lg font-semibold">{i.title}</h3>{i.body && <p className="mt-2 leading-relaxed text-[var(--muted-ink)]">{i.body}</p>}</div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Speaking(p: BlockProps<"Speaking">) {
  if (!p.heading && !p.items.length) return null;
  return (
    <section className={`${toneClass(p.tone)} section-y`}>
      <div className="site-container grid gap-12 lg:grid-cols-12">
        <div className="reveal lg:col-span-5">
          <Eyebrow text={p.eyebrow} />
          {p.heading && <h2 className="display-lg mt-5"><Emphasis text={p.heading} /></h2>}
          {p.body && <p className="lede mt-8">{p.body}</p>}
          {p.cta.label && <div className="mt-10"><Cta cta={p.cta} /></div>}
        </div>
        {p.items.length > 0 && (
          <ul className="lg:col-span-6 lg:col-start-7">
            {p.items.map((i, n) => (
              <li key={n} className="reveal flex items-baseline justify-between gap-6 border-b border-[var(--line)] py-6">
                <span className="display-sm">{i.title}</span><span className="text-right text-sm text-[var(--muted-ink)]">{i.detail}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export function Gallery(p: BlockProps<"Gallery">) {
  const images = p.images.filter((i) => i.url);
  if (!images.length) return null;
  const head = (p.heading || p.eyebrow) && (
    <div className="reveal mb-8 flex flex-col gap-3 md:mb-10 md:flex-row md:items-end md:justify-between">
      <div>
        {p.eyebrow && <p className="eyebrow">{p.eyebrow}</p>}
        {p.heading && <h2 className="display-md mt-3"><Emphasis text={p.heading} /></h2>}
      </div>
      {p.caption && <p className="text-sm text-[var(--muted-ink)] md:max-w-sm md:text-right">{p.caption}</p>}
    </div>
  );
  if (p.layout === "feature") {
    const [first, ...more] = images;
    // Rows always fill: 1–5 photos sit in one row, 6–7 in rows of three, 8 in rows of four.
    const rest = more.slice(0, more.length === 7 ? 6 : 8);
    const cols = ["", "md:grid-cols-1", "md:grid-cols-2", "md:grid-cols-3", "md:grid-cols-4", "md:grid-cols-5", "md:grid-cols-3", "", "md:grid-cols-4"][rest.length];
    return (
      <section className={`${toneClass(p.tone)} section-y`}>
        <div className="site-container">
          {head}
          <figure className="reveal">
            <div className="img-frame aspect-[16/10] md:aspect-[16/9]"><Img src={first.url} alt={first.alt} className="absolute inset-0 size-full object-cover" /></div>
            {first.caption && <figcaption className="mt-3 text-sm text-[var(--muted-ink)]">{first.caption}</figcaption>}
          </figure>
          {rest.length > 0 && (
            <div className={`mt-4 grid grid-cols-2 gap-3 md:mt-6 md:gap-4 ${cols}`}>
              {rest.map((i, n) => (
                <figure key={n} className={`reveal ${rest.length % 2 && n === rest.length - 1 ? "col-span-2 md:col-span-1" : ""}`}>
                  <div className="img-frame aspect-square"><Img src={i.url} alt={i.alt} className="absolute inset-0 size-full object-cover" /></div>
                  {i.caption && <figcaption className="mt-2 text-xs leading-snug text-[var(--muted-ink)]">{i.caption}</figcaption>}
                </figure>
              ))}
            </div>
          )}
        </div>
      </section>
    );
  }
  // Small sets (2 or 4 photos) use an even grid so no photo sits alone on a row.
  const even = p.layout === "row" || images.length === 2 || images.length === 4;
  return (
    <section className={`${toneClass(p.tone)} section-y`}>
      <div className="site-container">
        {head}
        <div className={even ? `grid gap-4 sm:grid-cols-2 md:gap-6 ${images.length === 4 ? "lg:grid-cols-4" : images.length === 2 ? "" : "lg:grid-cols-3"}` : "columns-1 gap-4 sm:columns-2 md:gap-6 lg:columns-3"}>
          {images.map((i, n) => (
            <figure key={n} className={`reveal ${even ? "" : "mb-4 break-inside-avoid md:mb-6"}`}>
              <div className={`img-frame ${even ? "aspect-[4/5]" : ""}`}><Img src={i.url} alt={i.alt} className={even ? "absolute inset-0 size-full object-cover" : "w-full"} /></div>
              {i.caption && <figcaption className="mt-3 text-sm text-[var(--muted-ink)]">{i.caption}</figcaption>}
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Video(p: BlockProps<"Video">) {
  const src = p.url ? videoEmbed(p.url) : null;
  if (!src) return null;
  return (
    <section className={`${toneClass(p.tone)} section-y`}>
      <div className="site-container max-w-5xl">
        {p.heading && <h2 className="display-md reveal mb-10"><Emphasis text={p.heading} /></h2>}
        <div className="img-frame aspect-video"><iframe src={src} title={p.heading || "Video"} loading="lazy" className="absolute inset-0 size-full" allow="encrypted-media; picture-in-picture; fullscreen" /></div>
        {p.caption && <p className="mt-4 text-sm text-[var(--muted-ink)]">{p.caption}</p>}
      </div>
    </section>
  );
}

export function Faq(p: BlockProps<"Faq">) {
  const items = p.items.filter((i) => i.question && i.answer);
  if (!items.length) return null;
  return (
    <section className={`${toneClass(p.tone)} section-y`}>
      <div className="site-container grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4"><Eyebrow text={p.eyebrow} />{p.heading && <h2 className="display-md mt-5"><Emphasis text={p.heading} /></h2>}</div>
        <div className="divide-y divide-[var(--line)] border-y border-[var(--line)] lg:col-span-7 lg:col-start-6">
          {items.map((i, n) => (
            <details key={n} className="group py-2">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 py-4 text-lg font-medium">
                {i.question}<span aria-hidden className="text-2xl transition-transform group-open:rotate-45">+</span>
              </summary>
              <Paragraphs text={i.answer} className="prose-site pb-6 text-[var(--muted-ink)]" />
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Pricing(p: BlockProps<"Pricing">) {
  const tiers = p.tiers.filter((t) => t.name);
  if (!tiers.length) return null;
  return (
    <section className={`${toneClass(p.tone)} section-y`}>
      <div className="site-container">
        <SectionHead eyebrow={p.eyebrow} heading={p.heading} intro={p.intro} />
        <div className={`grid gap-6 md:grid-cols-2 ${tiers.length >= 3 ? "lg:grid-cols-3" : ""}`}>
          {tiers.map((t, n) => (
            <div key={n} className={`reveal flex flex-col p-8 md:p-10 ${t.highlighted ? "tone-ink" : "card-frame"}`}>
              <p className="eyebrow">{t.name}</p>
              <p className="mt-6 font-display text-5xl">{t.price}<span className="ml-2 font-body text-sm opacity-70">{t.period}</span></p>
              {t.description && <p className="mt-4 opacity-80">{t.description}</p>}
              <ul className="mt-8 flex-1 space-y-3 text-[0.95rem]">
                {t.features.filter((f) => f.text).map((f, k) => <li key={k} className="flex gap-3"><span aria-hidden className="text-[var(--brand-accent)]">—</span>{f.text}</li>)}
              </ul>
              {t.cta.label && <div className="mt-10"><Cta cta={t.cta} variant={t.highlighted ? "accent" : "primary"} /></div>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Newsletter(p: BlockProps<"Newsletter">) {
  return (
    <section className={`${toneClass(p.tone)} section-y`}>
      <div className="site-container grid gap-10 lg:grid-cols-12 lg:items-end">
        <div className="reveal lg:col-span-6">
          <Eyebrow text={p.eyebrow} />
          <h2 className="display-lg mt-5"><Emphasis text={p.heading || "Join the newsletter"} /></h2>
          {p.body && <p className="lede mt-6">{p.body}</p>}
        </div>
        <div className="reveal lg:col-span-5 lg:col-start-8"><NewsletterForm source="newsletter-block" buttonLabel={p.buttonLabel || undefined} /></div>
      </div>
    </section>
  );
}

export function CallToAction(p: BlockProps<"CallToAction">) {
  if (!p.heading) return null;
  return (
    <section className={`${toneClass(p.tone)} section-y`}>
      <div className="site-container reveal max-w-5xl text-center">
        <Eyebrow text={p.eyebrow} />
        <h2 className="display-xl mt-6"><Emphasis text={p.heading} /></h2>
        {p.body && <p className="lede mx-auto mt-8 max-w-2xl">{p.body}</p>}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
          <Cta cta={p.primaryCta} variant={p.tone === "ink" ? "accent" : "primary"} />
          <Cta cta={p.secondaryCta} variant="link" />
        </div>
      </div>
    </section>
  );
}

export function Assessment(p: BlockProps<"Assessment">) {
  if (!p.heading) return null;
  return (
    <section className={`${toneClass(p.tone)} section-y`}>
      <div className="site-container reveal grid gap-10 md:grid-cols-12 md:items-end">
        <div className="md:col-span-7"><Eyebrow text={p.eyebrow} /><h2 className="display-lg mt-5"><Emphasis text={p.heading} /></h2>{p.body && <p className="lede mt-6">{p.body}</p>}</div>
        <div className="md:col-span-4 md:col-start-9"><Cta cta={p.cta.label ? p.cta : { label: "Take the assessment", href: p.assessmentSlug ? `/assessment/${p.assessmentSlug}` : "/assessment" }} /></div>
      </div>
    </section>
  );
}

export function Spacer(p: BlockProps<"Spacer">) {
  const h = { sm: "h-10", md: "h-20", lg: "h-32" }[p.size];
  return <div className={`site-container ${h} flex items-center`}>{p.divider && <hr className="rule w-full" />}</div>;
}
