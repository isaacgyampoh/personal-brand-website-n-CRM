import { getPublicSettings } from "@/lib/cache";
import type { Metadata } from "next";
import Link from "next/link";
import { getPublicServices } from "@/features/website/application/public-queries";
import { PageHeader, EmptyState } from "@/components/website/page-header";
import { priceLabel } from "@/components/website/cards";

export async function generateMetadata(): Promise<Metadata> {
  const n = (await getPublicSettings()).brand.name;
  return { title: "Services", description: `LinkedIn profile optimisation, visibility coaching, personal branding and corporate LinkedIn training with ${n}.`, alternates: { canonical: "/services" } };
}

export default async function ServicesPage() {
  const services = await getPublicServices();
  const groups = new Map<string, typeof services>();
  for (const s of services) groups.set(s.category, [...(groups.get(s.category) ?? []), s]);
  return (
    <>
      <PageHeader eyebrow="1-on-1" title="Work with *me*" intro="Choose the format that fits where you are — from a focused strategy session to sustained private mentorship." />
      {!services.length && <EmptyState title="Services are being updated." body="Please check back soon or get in touch directly."><Link href="/contact" className="btn btn-primary">Contact</Link></EmptyState>}
      <div className="site-container section-y-sm">
        {[...groups].map(([category, list]) => (
          <section key={category} className="mb-20" aria-labelledby={`cat-${category}`}>
            <h2 id={`cat-${category}`} className="display-sm mb-8 text-center capitalize">{category.replace(/_/g, " ")}</h2>
            <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {list.map((s) => (
                <li key={s.id} className="flex flex-col rounded-[var(--site-radius)] border border-[var(--line)] bg-[var(--paper)] p-6 md:p-8">
                  <p className="eyebrow">{s.durationMinutes} minutes · {s.locationType === "online" ? "Online" : s.locationType === "phone" ? "Phone" : "In person"}</p>
                  <h3 className="display-sm mt-4"><Link href={`/services/${s.slug}`} className="hover:text-[var(--brand-accent)]">{s.name}</Link></h3>
                  <p className="mt-3 flex-1 leading-relaxed text-[var(--muted-ink)]">{s.summary}</p>
                  <p className="mt-6 border-t border-[var(--line)] pt-5 font-display text-2xl">{priceLabel(s.priceMinor, s.currency, s.priceDisplay)}</p>
                  <Link href={`/services/${s.slug}`} className="btn btn-primary mt-5 w-full justify-center">{s.bookingMode === "instant" ? "Book now" : s.bookingMode === "enquiry" ? "Enquire" : "View details"}</Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
