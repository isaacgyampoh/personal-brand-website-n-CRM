import Link from "next/link";
import { formatMoney } from "@/lib/money";
import { formatInZone } from "@/lib/time";
import type { PublicArticle, PublicCourse, PublicEvent, PublicProduct, PublicService } from "@/features/website/application/public-queries";

export function priceLabel(minor: number, currency: string, display?: string) {
  if (display) return display;
  return minor === 0 ? "Complimentary" : formatMoney(minor, currency);
}

const pad = (n: number) => String(n).padStart(2, "0");

function Cover({ src, alt, label, ratio = "aspect-[4/5]", contain = false }: { src: string | null; alt: string; label: string; ratio?: string; contain?: boolean }) {
  return (
    <div className={`img-frame ${ratio}`}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} loading="lazy" decoding="async" className={`absolute inset-0 size-full ${contain ? "img-contain" : "object-cover"}`} />
      ) : (
        <div aria-hidden className="cover-type absolute inset-0 flex flex-col justify-end p-[8%]">
          <span className="font-display text-[clamp(1.5rem,3vw,2.4rem)] leading-[1.02] tracking-[-0.02em] [text-wrap:balance]">{label.replace(/\s*\(Demo\)\s*/g, "")}</span>
        </div>
      )}
    </div>
  );
}

function eventPrice(e: PublicEvent) {
  return e.fromPriceMinor === null ? null : e.fromPriceMinor === 0 ? "Free to attend" : `From ${formatMoney(e.fromPriceMinor, e.currency)}`;
}

/** A service as a numbered index row: the number large and quiet, the title, the terms, and the way in. */
export function ServiceRow({ s, index }: { s: PublicService; index: number }) {
  const where = s.locationType === "online" ? "Online" : s.locationType === "phone" ? "Phone" : "In person";
  const action = s.bookingMode === "instant" ? "Book a time" : s.bookingMode === "enquiry" ? "Enquire" : "Details";
  return (
    <li className="index-row rise">
      <Link href={`/services/${s.slug}`} className="ed-grid gap-y-4 py-8 md:py-10">
        <span className="index-num col-span-12 md:col-span-3" aria-hidden>{pad(index + 1)}</span>
        <span className="col-span-12 md:col-span-5">
          <span className="display-md block">{s.name}</span>
          <span className="mt-4 block max-w-[46ch] text-[0.94rem] text-[var(--muted-ink)]">{s.summary}</span>
        </span>
        <span className="col-span-12 flex flex-wrap items-end justify-between gap-4 md:col-span-3 md:col-start-10 md:flex-col md:items-end md:justify-between md:text-right">
          <span className="t-label">{s.durationMinutes} min · {where}<br />{priceLabel(s.priceMinor, s.currency, s.priceDisplay)}</span>
          <span className="link-u text-[0.9rem]">{action}</span>
        </span>
      </Link>
    </li>
  );
}

/** Compact service tile (used where several services sit side by side). */
export function ServiceCard({ s, index }: { s: PublicService; index?: number }) {
  return (
    <Link href={`/services/${s.slug}`} className="group flex h-full flex-col border-t border-[var(--line)] pt-6">
      {index !== undefined && <span className="t-label">{pad(index + 1)}</span>}
      <h3 className="display-sm mt-4">{s.name}</h3>
      <p className="mt-3 flex-1 text-[0.94rem] text-[var(--muted-ink)]">{s.summary}</p>
      <span className="mt-6 flex items-center justify-between gap-4 text-[0.88rem]">
        <span>{priceLabel(s.priceMinor, s.currency, s.priceDisplay)}</span>
        <span className="link-u">Details</span>
      </span>
    </Link>
  );
}

export function EventCard({ e, featured = false }: { e: PublicEvent; featured?: boolean }) {
  const start = new Date(e.startsAt);
  const date = formatInZone(start, e.timezone, { day: "numeric", month: "long", year: "numeric" });
  const past = new Date(e.endsAt) < new Date();
  const img = e.flyerUrl || e.coverUrl;
  return (
    <Link href={`/masterclasses/${e.slug}`} className={`group grid gap-6 ${featured ? "md:grid-cols-2 md:items-end md:gap-12" : ""}`}>
      <Cover src={img} alt="" label={e.title} ratio="aspect-[4/5]" contain={Boolean(e.flyerUrl)} />
      <div>
        <p className="t-label">{date} · <span className="capitalize">{e.format.replace("_", " ")}</span></p>
        <h3 className={`${featured ? "display-md" : "display-sm"} mt-3`}>{e.title}</h3>
        {e.summary && <p className="mt-3 text-[var(--muted-ink)]">{e.summary}</p>}
        <p className="mt-5 text-[0.9rem]">{e.status === "cancelled" ? "Cancelled" : past ? "Completed" : eventPrice(e) ?? "Details"}</p>
      </div>
    </Link>
  );
}

/**
 * A masterclass at full presence: the whole flyer (never cropped) beside the
 * facts — date, time, place, fee — and the way to register.
 */
export function EventRow({ e, live = false, index, eager = false, srcSet }: { e: PublicEvent; live?: boolean; index?: number; eager?: boolean; srcSet?: string }) {
  const start = new Date(e.startsAt);
  const date = formatInZone(start, e.timezone, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const time = formatInZone(start, e.timezone, { hour: "2-digit", minute: "2-digit", timeZoneName: "short" });
  const price = eventPrice(e);
  const img = e.flyerUrl || e.coverUrl;
  const closes = e.registrationClosesAt ? formatInZone(new Date(e.registrationClosesAt), e.timezone, { day: "numeric", month: "long" }) : null;
  return (
    <article className="ed-grid gap-y-10 border-t border-[var(--line)] py-12 md:py-16">
      <div className="col-span-12 md:col-span-5">
        <Link href={`/masterclasses/${e.slug}`} tabIndex={-1} aria-hidden className="block bg-[var(--surface)] p-[6%] [.tone-ink_&]:bg-[color-mix(in_oklab,#fff_7%,var(--deep))]">
          {img ? (
            // A fixed frame (no layout shift); the flyer is contained, never cropped.
            <span className="relative block aspect-[4/5] max-h-[44rem] w-full">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img} alt="" {...(srcSet ? { srcSet, sizes: "(min-width: 768px) 36vw, 88vw" } : {})} loading={eager ? "eager" : "lazy"} {...(eager ? { fetchPriority: "high" as const } : {})} decoding="async" className="absolute inset-0 size-full object-contain" />
            </span>
          ) : <Cover src={null} alt="" label={e.title} />}
        </Link>
      </div>
      <div className="col-span-12 flex flex-col md:col-span-6 md:col-start-7">
        <p className="marker">{index !== undefined && <b>({pad(index + 1)})</b>}<span>{live ? "Happening now" : "Registration open"} · <span className="capitalize">{e.format.replace("_", " ")}</span></span></p>
        <h3 className="display-lg mt-6"><Link href={`/masterclasses/${e.slug}`} className="hover:text-[var(--brand-accent)] [.tone-ink_&]:hover:text-[var(--highlight)]">{e.title}</Link></h3>
        {e.subtitle && <p className="mt-4 font-display text-[clamp(1.2rem,1.6vw,1.5rem)] italic">{e.subtitle}</p>}
        <dl className="mt-10 border-t border-[var(--line)] text-[0.92rem]">
          {[["Date", date], ["Time", time], ["Where", e.venueName || (e.format === "online" ? "Online" : "")], ["Fee", price], ["Registration closes", closes]]
            .filter(([, v]) => v)
            .map(([k, v]) => (
              <div key={k} className="grid grid-cols-[9.5rem_1fr] gap-4 border-b border-[var(--line)] py-3.5">
                <dt className="t-label pt-0.5">{k}</dt><dd>{v}</dd>
              </div>
            ))}
        </dl>
        {e.summary && <p className="mt-8 max-w-[52ch] text-[var(--muted-ink)]">{e.summary}</p>}
        <div className="mt-auto flex flex-wrap items-center gap-6 pt-10">
          <Link href={`/masterclasses/${e.slug}`} className="btn btn-primary">Register now</Link>
          <Link href={`/masterclasses/${e.slug}#details`} className="link-u text-[0.9rem]">Full programme</Link>
        </div>
      </div>
    </article>
  );
}

/** Past programme: the flyer (or cover) with its title — a record, not a promotion. */
export function EventPoster({ e }: { e: PublicEvent }) {
  const img = e.flyerUrl || e.coverUrl;
  const date = formatInZone(new Date(e.startsAt), e.timezone, { month: "long", year: "numeric" });
  return (
    <Link href={`/masterclasses/${e.slug}`} className="group block">
      <Cover src={img} alt="" label={e.title} ratio="aspect-[4/5]" contain={Boolean(e.flyerUrl)} />
      <p className="t-label mt-4">{date}</p>
      <h3 className="mt-1 font-display text-xl leading-snug">{e.title}</h3>
    </Link>
  );
}

export function CourseCard({ c }: { c: PublicCourse }) {
  return (
    <Link href={`/academy/${c.slug}`} className="group block">
      <Cover src={c.coverUrl} alt="" label={c.title} ratio="aspect-[4/5]" />
      <p className="t-label mt-5">{c.category} · {c.lessonCount} lessons</p>
      <h3 className="display-sm mt-2">{c.title}</h3>
      {c.summary && <p className="mt-2 line-clamp-3 text-[var(--muted-ink)]">{c.summary}</p>}
      <p className="mt-4 text-[0.9rem]">{priceLabel(c.priceMinor, c.currency)}</p>
    </Link>
  );
}

export function ProductCard({ p }: { p: PublicProduct }) {
  return (
    <Link href={`/shop/${p.slug}`} className="group block">
      <Cover src={p.coverUrl} alt="" label={p.title} ratio="aspect-[3/4]" />
      <p className="t-label mt-5 capitalize">{p.kind}</p>
      <h3 className="display-sm mt-2">{p.title}</h3>
      <p className="mt-3 text-[0.9rem]">{p.isLeadMagnet ? "Free download" : priceLabel(p.priceMinor, p.currency)}</p>
    </Link>
  );
}

/** Publication-style article entry: date and section, title set large, a short standfirst. */
export function ArticleCard({ a, large = false }: { a: PublicArticle; large?: boolean }) {
  const date = new Date(a.publishedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  return (
    <Link href={`/insights/${a.slug}`} className="group block">
      {(a.coverUrl || large) && <Cover src={a.coverUrl} alt="" label={a.title} ratio={large ? "aspect-[16/10]" : "aspect-[3/2]"} />}
      <p className="t-label mt-6"><time dateTime={a.publishedAt}>{date}</time> · {a.categoryName ?? "Insight"} · {a.readingMinutes} min</p>
      <h3 className={`${large ? "display-md" : "display-sm"} mt-3 group-hover:text-[var(--brand-accent)]`}>{a.title}</h3>
      {a.excerpt && <p className="mt-3 line-clamp-3 text-[var(--muted-ink)]">{a.excerpt}</p>}
    </Link>
  );
}
