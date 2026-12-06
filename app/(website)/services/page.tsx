import { getPublicSettings } from "@/lib/cache";
import type { Metadata } from "next";
import Link from "next/link";
import { getPublicServices } from "@/features/website/application/public-queries";
import { PageHeader, EmptyState } from "@/components/website/page-header";
import { ServiceRow } from "@/components/website/cards";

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
      <PageHeader eyebrow="1-on-1" title="Ways to work *together*" intro="One-to-one coaching for professionals and founders, and tailored LinkedIn and personal-branding training for teams and organisations." />
      {!services.length && <EmptyState title="Services are being updated." body="Please check back soon or get in touch directly."><Link href="/contact" className="btn btn-primary">Contact</Link></EmptyState>}
      <div className="site-container pb-24">
        {[...groups].map(([category, list]) => (
          <section key={category} className="mb-20 last:mb-0" aria-labelledby={`cat-${category}`}>
            <h2 id={`cat-${category}`} className="marker mb-6 capitalize"><span>{category.replace(/_/g, " ")}</span></h2>
            <ol>{list.map((s, i) => <ServiceRow key={s.id} s={s} index={i} />)}</ol>
          </section>
        ))}
      </div>
      <section className="tone-surface section-y-sm">
        <div className="site-container ed-grid gap-y-8">
          <p className="marker col-span-12 md:col-span-3"><span>Not sure which?</span></p>
          <p className="display-md col-span-12 md:col-span-6">Tell Esther where you are and where you want to go — she will recommend the right next step.</p>
          <div className="col-span-12 md:col-span-3 md:self-end md:text-right"><Link href="/contact" className="btn btn-primary">Send a message</Link></div>
        </div>
      </section>
    </>
  );
}
