import { getPublicSettings } from "@/lib/cache";
import type { Metadata } from "next";
import { getPublicEvents } from "@/features/website/application/public-queries";
import { PageHeader, EmptyState } from "@/components/website/page-header";
import { EventRow, EventPoster } from "@/components/website/cards";
import { NewsletterForm } from "@/components/website/newsletter-form";
import { srcSetsFor } from "@/features/media/application/srcset";

export async function generateMetadata(): Promise<Metadata> {
  const n = (await getPublicSettings()).brand.name;
  return { title: "Masterclasses & events", description: `Live LinkedIn masterclasses, workshops and programmes with ${n} — practical sessions to build a visible, credible professional brand.`, alternates: { canonical: "/masterclasses" } };
}

export default async function MasterclassesPage() {
  const events = await getPublicEvents();
  const now = Date.now();
  const upcoming = events.filter((e) => e.status === "published" && Date.parse(e.startsAt) > now);
  const live = events.filter((e) => e.status === "published" && Date.parse(e.startsAt) <= now && Date.parse(e.endsAt) > now);
  const past = events.filter((e) => e.status !== "cancelled" && Date.parse(e.endsAt) <= now).reverse().slice(0, 9);
  const open = [...live, ...upcoming];
  const sets = await srcSetsFor(open.map((e) => e.flyerUrl || e.coverUrl).filter((u): u is string => Boolean(u))).catch(() => ({} as Record<string, string>));
  return (
    <>
      <PageHeader eyebrow="Masterclasses" title="Learn in the *room*" intro="Live masterclasses, workshops and group programmes — online and in person. Register directly; seats and fees are always current." />
      <section className="site-container pb-24" aria-labelledby="upcoming">
        <h2 id="upcoming" className="sr-only">Open for registration</h2>
        {open.length ? (
          open.map((e, i) => <EventRow key={e.id} e={e} live={live.includes(e)} index={i} eager={i === 0} srcSet={sets[(e.flyerUrl || e.coverUrl) ?? ""]} />)
        ) : (
          <div className="ed-grid gap-y-8 border-t border-[var(--line)] pt-10">
            <p className="display-sm col-span-12 md:col-span-5 md:col-start-2">No dates are announced right now.</p>
            <div className="col-span-12 md:col-span-5 md:col-start-8">
              <p className="mb-5 text-[var(--muted-ink)]">Join the newsletter to hear first when registration opens.</p>
              <NewsletterForm source="masterclasses" compact />
            </div>
          </div>
        )}
      </section>
      {past.length > 0 && (
        <section className="tone-surface section-y" aria-labelledby="past">
          <div className="site-container">
            <div className="ed-grid mb-14 gap-y-6">
              <p className="marker col-span-12 md:col-span-3 md:pt-3"><span>Archive</span></p>
              <h2 id="past" className="display-lg col-span-12 md:col-span-9">Previous classes</h2>
            </div>
            <div className="grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">{past.map((e) => <EventPoster key={e.id} e={e} />)}</div>
          </div>
        </section>
      )}
      {!events.length && <EmptyState title="Events will appear here." />}
    </>
  );
}
