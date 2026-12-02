import { getPublicSettings } from "@/lib/cache";
import type { Metadata } from "next";
import { getPublicEvents } from "@/features/website/application/public-queries";
import { PageHeader, EmptyState } from "@/components/website/page-header";
import { EventRow, EventPoster } from "@/components/website/cards";
import { NewsletterForm } from "@/components/website/newsletter-form";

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
  return (
    <>
      <PageHeader eyebrow="Masterclasses" title="Learn in the *room*" intro="Live masterclasses, workshops and group programmes — online and in person." />
      <section className="site-container section-y-sm" aria-labelledby="upcoming">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="eyebrow">Classes</p>
          <h2 id="upcoming" className="display-md mt-3">{live.length + upcoming.length ? "Register for a class" : "Upcoming classes"}</h2>
        </div>
        {live.length + upcoming.length ? (
          <div className="mx-auto grid max-w-6xl gap-10">
            {live.map((e) => <EventRow key={e.id} e={e} live />)}
            {upcoming.map((e) => <EventRow key={e.id} e={e} />)}
          </div>
        ) : (
          <div className="mx-auto grid max-w-4xl gap-10 md:grid-cols-2">
            <div><p className="display-sm">No dates are announced right now.</p><p className="mt-3 text-[var(--muted-ink)]">Join the newsletter to hear first when registration opens.</p></div>
            <NewsletterForm source="masterclasses" compact />
          </div>
        )}
      </section>
      {past.length > 0 && (
        <section className="tone-surface section-y-sm" aria-labelledby="past">
          <div className="site-container">
            <div className="mx-auto mb-10 max-w-2xl text-center">
              <p className="eyebrow">Programmes &amp; moments</p>
              <h2 id="past" className="display-md mt-3">Previous classes</h2>
            </div>
            <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">{past.map((e) => <EventPoster key={e.id} e={e} />)}</div>
          </div>
        </section>
      )}
      {!events.length && <EmptyState title="Events will appear here." />}
    </>
  );
}
