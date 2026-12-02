import type { Metadata } from "next";
import Link from "next/link";
import { getPublicTestimonials } from "@/features/website/application/public-queries";
import { PageHeader, EmptyState } from "@/components/website/page-header";
import { ReviewCard } from "@/components/website/blocks";

export const metadata: Metadata = { title: "Testimonials", alternates: { canonical: "/testimonials" } };

export default async function TestimonialsPage() {
  const items = await getPublicTestimonials();
  return (
    <>
      <PageHeader eyebrow="Kind words" title="Reviews" intro="Shared by clients, with their permission." />
      {!items.length ? <EmptyState title="Testimonials will be shared here." /> : (
        <div className="site-container section-y-sm grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((t) => <ReviewCard key={t.id} t={t} />)}
        </div>
      )}
      <section className="tone-surface section-y-sm text-center">
        <div className="site-container">
          <p className="eyebrow">Your experience</p>
          <h2 className="display-md mt-3">Worked with me?</h2>
          <p className="mx-auto mt-4 max-w-xl text-[var(--muted-ink)]">Share a review. It appears here after approval, and is marked as a verified purchase only when it matches a booking, registration or order.</p>
          <Link href="/testimonials/share" className="btn btn-primary mt-8">Write a review</Link>
        </div>
      </section>
    </>
  );
}
