import type { Metadata } from "next";
import Link from "next/link";
import { getPublicServices } from "@/features/website/application/public-queries";
import { PageHeader, EmptyState } from "@/components/website/page-header";
import { priceLabel } from "@/components/website/cards";

export const metadata: Metadata = { title: "Book a session", alternates: { canonical: "/book" } };

export default async function BookPage() {
  const services = (await getPublicServices()).filter((s) => s.bookingMode === "instant");
  return (
    <>
      <PageHeader eyebrow="Book" title="Book a *session*" intro="Choose a session below, then pick a time that works for you. Times are shown in your own time zone." />
      {!services.length ? (
        <EmptyState title="Online booking isn't open right now." body="Please get in touch and we'll find a time."><Link href="/contact" className="btn btn-primary">Contact</Link></EmptyState>
      ) : (
        <ol className="site-container pb-28">
          {services.map((s, i) => (
            <li key={s.id} className="index-row">
              <Link href={`/book/${s.slug}`} className="ed-grid gap-y-4 py-8 md:py-10">
                <span className="index-num col-span-12 md:col-span-3" aria-hidden>{String(i + 1).padStart(2, "0")}</span>
                <span className="col-span-12 md:col-span-5"><h2 className="display-md">{s.name}</h2><span className="mt-4 block max-w-[46ch] text-[0.94rem] text-[var(--muted-ink)]">{s.summary}</span></span>
                <span className="col-span-12 flex items-end justify-between gap-4 md:col-span-3 md:col-start-10 md:flex-col md:text-right">
                  <span className="t-label">{s.durationMinutes} min · {priceLabel(s.priceMinor, s.currency, s.priceDisplay)}</span>
                  <span className="link-u text-[0.9rem]">Choose a time</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}
