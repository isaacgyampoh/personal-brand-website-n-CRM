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
      <section className="tone-surface section-y-sm">
        <div className="site-container ed-grid gap-y-8">
          <p className="marker col-span-12 md:col-span-3"><span>Your experience</span></p>
          <div className="col-span-12 md:col-span-6">
            <h2 className="display-md">Worked with Esther?</h2>
            <p className="mt-4 max-w-xl text-[var(--muted-ink)]">Share a review. It appears here after approval, and is marked as a verified purchase only when it matches a booking, registration or order.</p>
          </div>
          <div className="col-span-12 md:col-span-3 md:self-end md:text-right"><Link href="/testimonials/share" className="btn btn-primary">Write a review</Link></div>
        </div>
      </section>
    </>
  );
}
