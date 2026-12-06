import { shareImage } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getEventPreview, getPublicEvent } from "@/features/website/application/public-queries";
import { srcSetsFor } from "@/features/media/application/srcset";
import { getCurrentUser } from "@/lib/auth/session";
import { eventRepo } from "@/features/events/infrastructure/repository";
import { publicTickets } from "@/features/events/application/registration";
import { registrationState } from "@/features/events/domain/rules";
import { paymentsReady } from "@/features/payments/application/gateway";
import { formatInZone } from "@/lib/time";
import { formatMoney } from "@/lib/money";
import { RichText } from "@/components/shared/rich-text";
import { EventRegistration } from "@/components/website/event-registration";
import { WaitlistForm } from "@/components/website/waitlist-form";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ preview?: string }> };

/** Published event, or — for staff with ?preview=1 — the draft. */
async function load(slug: string, preview: boolean) {
  const e = await getPublicEvent(slug);
  if (e || !preview) return { e, isPreview: false };
  const user = await getCurrentUser();
  if (!user?.isStaff || !user.permissions.has("events:view")) return { e: null, isPreview: false };
  return { e: await getEventPreview(slug), isPreview: true };
}
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const e = await getPublicEvent((await params).slug);
  if (!e) return { robots: { index: false } };
  const image = e.flyerUrl ?? e.coverUrl;
  const abs = image ? new URL(shareImage(image)!, process.env.APP_URL).toString() : undefined; // JPEG for LinkedIn previews
  return {
    title: e.seo.title || e.title,
    description: e.seo.description || e.summary,
    alternates: { canonical: `/masterclasses/${e.slug}` },
    // Without a flyer, omit `images` entirely so the site-wide default OG image still applies.
    openGraph: { type: "website", title: e.title, description: e.summary, url: `/masterclasses/${e.slug}`, ...(abs ? { images: [{ url: abs, alt: e.title }] } : {}) },
    ...(abs ? { twitter: { card: "summary_large_image", title: e.title, description: e.summary, images: [abs] } } : {}),
  };
}

export default async function EventPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { e, isPreview } = await load(slug, (await searchParams).preview === "1");
  if (!e) notFound();
  const row = await eventRepo.bySlug(slug);
  const tickets = row ? await publicTickets(row) : [];
  const state = row ? registrationState(row) : "closed";
  const start = new Date(e.startsAt);
  const end = new Date(e.endsAt);
  const date = formatInZone(start, e.timezone, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const time = `${formatInZone(start, e.timezone, { hour: "2-digit", minute: "2-digit" })} – ${formatInZone(end, e.timezone, { hour: "2-digit", minute: "2-digit", timeZoneName: "short" })}`;
  const onSale = tickets.filter((t) => t.onSale);
  const soldOut = onSale.length > 0 && onSale.every((t) => t.remaining === 0);
  const canPay = await paymentsReady();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: e.title,
    description: e.summary,
    startDate: e.startsAt,
    endDate: e.endsAt,
    eventStatus: e.status === "cancelled" ? "https://schema.org/EventCancelled" : "https://schema.org/EventScheduled",
    eventAttendanceMode: e.format === "online" ? "https://schema.org/OnlineEventAttendanceMode" : e.format === "hybrid" ? "https://schema.org/MixedEventAttendanceMode" : "https://schema.org/OfflineEventAttendanceMode",
    location: e.format === "online" ? { "@type": "VirtualLocation", url: `${process.env.APP_URL}/masterclasses/${e.slug}` } : { "@type": "Place", name: e.venueName, address: e.venueAddress },
    image: e.coverUrl ? [e.coverUrl] : undefined,
    performer: e.speakers.map((s) => ({ "@type": "Person", name: s.name })),
    offers: tickets.map((t) => ({ "@type": "Offer", name: t.name, price: (t.price_minor / 100).toFixed(2), priceCurrency: t.currency, availability: t.remaining === 0 ? "https://schema.org/SoldOut" : "https://schema.org/InStock", url: `${process.env.APP_URL}/masterclasses/${e.slug}` })),
  };

  const flyer = (e.flyerUrl || e.coverUrl) ?? null;
  const flyerSet = flyer ? (await srcSetsFor([flyer]).catch(() => ({} as Record<string, string>)))[flyer] : undefined;

  return (
    <article>
      {isPreview && <div role="note" className="border-b-2 border-[var(--highlight)] bg-[var(--surface)] px-4 py-2 text-center text-sm text-[var(--ink)]">Preview — this masterclass is not published yet. Only staff can see this page.</div>}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="site-container ed-grid gap-y-10 pb-16 pt-[clamp(2rem,5vw,5rem)] md:pb-24">
        <nav aria-label="Breadcrumb" className="marker col-span-12"><Link href="/masterclasses" className="link-u">Masterclasses</Link> <span aria-hidden>/</span> <span className="capitalize">{e.kind.replace("_", " ")}</span></nav>
        <div className={`col-span-12 ${e.flyerUrl || e.coverUrl ? "md:col-span-6 md:order-2 md:col-start-7" : "md:col-span-9"} flex flex-col`}>
          {e.status === "cancelled" && <p className="t-label mb-6 self-start bg-red-800 px-3 py-1 text-white">Cancelled</p>}
          <h1 className="display-xl hero-in">{e.title}</h1>
          {e.subtitle && <p className="mt-6 font-display text-[clamp(1.25rem,1.9vw,1.8rem)] italic leading-snug">{e.subtitle}</p>}
          <dl className="mt-10 border-t border-[var(--line)] text-[0.92rem]">
            {[["Date", date], ["Time", time], ["Format", e.format.replace("_", " ")], ["Where", e.format === "online" ? "Live online" : e.venueName || "To be confirmed"]].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[8rem_1fr] gap-4 border-b border-[var(--line)] py-3.5"><dt className="t-label pt-0.5">{k}</dt><dd className="capitalize">{v}</dd></div>
            ))}
          </dl>
          {e.status === "published" && Date.parse(e.endsAt) > Date.now() && <div className="mt-10"><a href="#register" className="btn btn-primary">Register</a></div>}
        </div>
        {(e.flyerUrl || e.coverUrl) && (
          <div className="col-span-12 md:col-span-5 md:order-1">
            {/* The flyer is shown whole: its dates, prices and links are never cropped. */}
            <div className="bg-[var(--surface)] p-[5%]">
              <div className="relative mx-auto aspect-[4/5] max-h-[80svh]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={(e.flyerUrl || e.coverUrl)!} {...(flyerSet ? { srcSet: flyerSet, sizes: "(min-width: 768px) 38vw, 90vw" } : {})} alt={e.flyerUrl ? `${e.title} — event flyer` : ""} fetchPriority="high" className="absolute inset-0 size-full object-contain" />
              </div>
            </div>
          </div>
        )}
      </header>

      <div id="details" className="site-container grid scroll-mt-24 gap-16 border-t border-[var(--line)] pb-28 pt-16 lg:grid-cols-12">
        <div className="lg:col-span-7">
          {e.summary && <p className="display-sm mb-10">{e.summary}</p>}
          <RichText doc={e.description} />
          {e.sessions.length > 1 && (
            <section className="mt-16" aria-labelledby="sessions">
              <h2 id="sessions" className="t-label mb-6">Sessions</h2>
              <ol className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
                {e.sessions.map((s, i) => (
                  <li key={i} className="flex justify-between gap-6 py-4"><span className="font-semibold">{s.title}</span><span className="text-right text-sm text-[var(--muted-ink)]">{formatInZone(new Date(s.startsAt), e.timezone, { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span></li>
                ))}
              </ol>
            </section>
          )}
          {e.agenda.length > 0 && (
            <section className="mt-16" aria-labelledby="agenda">
              <h2 id="agenda" className="t-label mb-6">Agenda</h2>
              <ol>{e.agenda.map((a, i) => (
                <li key={i} className="grid grid-cols-[5rem_1fr] gap-6 border-t border-[var(--line)] py-5"><span className="font-display text-xl">{a.time}</span><div><p className="font-semibold">{a.title}</p>{a.description && <p className="mt-1 text-[var(--muted-ink)]">{a.description}</p>}</div></li>
              ))}</ol>
            </section>
          )}
          {e.speakers.length > 0 && (
            <section className="mt-16" aria-labelledby="speakers">
              <h2 id="speakers" className="t-label mb-6">{e.speakers.length > 1 ? "Speakers" : "Your host"}</h2>
              <div className="grid gap-10 sm:grid-cols-2">
                {e.speakers.map((s, i) => (
                  <div key={i} className="flex gap-5">
                    {s.photoUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={s.photoUrl} alt="" className="size-20 shrink-0 object-cover" loading="lazy" />
                    )}
                    <div><p className="display-sm">{s.name}</p>{s.title && <p className="text-sm text-[var(--muted-ink)]">{s.title}</p>}{s.bio && <p className="mt-3 text-sm leading-relaxed">{s.bio}</p>}</div>
                  </div>
                ))}
              </div>
            </section>
          )}
          {e.faqs.length > 0 && (
            <section className="mt-16" aria-labelledby="faqs">
              <h2 id="faqs" className="t-label mb-6">Questions</h2>
              <div className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
                {e.faqs.map((f, i) => (
                  <details key={i} className="group"><summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium">{f.q}<span aria-hidden className="text-xl group-open:rotate-45">+</span></summary><p className="pb-5 text-[var(--muted-ink)]">{f.a}</p></details>
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="lg:col-span-4 lg:col-start-9" aria-labelledby="register-h">
          <div id="register" className="sticky top-[calc(var(--header-h)+1.5rem)] scroll-mt-28 border-t-2 border-[var(--highlight)] bg-[var(--surface)] p-7 md:p-8">
            <h2 id="register-h" className="display-sm">Reserve your place</h2>
            {e.status === "cancelled" ? (
              <p className="mt-4 text-[var(--muted-ink)]">This event has been cancelled.{e.cancellationReason ? ` ${e.cancellationReason}` : ""}</p>
            ) : state === "ended" ? (
              <p className="mt-4 text-[var(--muted-ink)]">This session has finished. Registered attendees can find any recordings in their portal.</p>
            ) : state === "not_open" ? (
              <p className="mt-4 text-[var(--muted-ink)]">Registration opens {e.registrationOpensAt ? formatInZone(new Date(e.registrationOpensAt), e.timezone, { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) : "soon"}.</p>
            ) : state === "closed" ? (
              <p className="mt-4 text-[var(--muted-ink)]">Registration has closed.</p>
            ) : e.registrationUrl ? (
              <>
                {onSale[0] && <p className="mt-4 font-display text-3xl">{onSale[0].price_minor === 0 ? "Free" : formatMoney(onSale[0].price_minor, onSale[0].currency)}</p>}
                <a href={e.registrationUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-6 w-full">Secure your seat</a>
                <p className="mt-3 text-xs text-[var(--muted-ink)]">Registration and payment open on a secure partner page.</p>
              </>
            ) : soldOut || !onSale.length ? (
              <>
                <p className="mt-4 text-[var(--muted-ink)]">{soldOut ? "This session is fully booked." : "Tickets are not on sale right now."}</p>
                {e.waitlistEnabled && <div className="mt-6"><WaitlistForm eventSlug={e.slug} /></div>}
              </>
            ) : (
              <EventRegistration
                eventSlug={e.slug}
                timezone={e.timezone}
                paymentsReady={canPay}
                tickets={onSale.map((t) => ({ id: t.id, name: t.name, description: t.description, priceMinor: t.price_minor, currency: t.currency, remaining: t.remaining, maxPerOrder: t.max_per_order, salesEndAt: t.sales_end_at ? new Date(t.sales_end_at).toISOString() : null }))}
              />
            )}
          </div>
        </aside>
      </div>
    </article>
  );
}
