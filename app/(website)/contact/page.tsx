import type { Metadata } from "next";
import Link from "next/link";
import { getPublicSettings } from "@/lib/cache";
import { PageHeader } from "@/components/website/page-header";
import { EnquiryForm } from "@/components/website/enquiry-form";
import { SocialLinks } from "@/components/website/social-links";
import { EmailLink } from "@/components/shared/email-text";

export async function generateMetadata(): Promise<Metadata> {
  const n = (await getPublicSettings()).brand.name;
  return { title: "Contact", description: `Contact ${n} about LinkedIn coaching, corporate training, speaking and partnerships.`, alternates: { canonical: "/contact" } };
}

const TYPES = [
  { key: "contact", label: "General enquiry" },
  { key: "partnership", label: "Brand partnership" },
  { key: "corporate_training", label: "Corporate training" },
  { key: "media", label: "Media & press" },
] as const;

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ type?: string; service?: string }> }) {
  const [s, sp] = await Promise.all([getPublicSettings(), searchParams]);
  const type = TYPES.find((t) => t.key === sp.type)?.key ?? "contact";
  return (
    <>
      <PageHeader eyebrow="Contact" title="Contact *Esther*" intro="Coaching, corporate training, speaking or a partnership. Choose the kind of enquiry and send a message." />
      <div className="site-container ed-grid gap-y-16 pb-28">
        <aside className="col-span-12 space-y-12 md:col-span-4">
          <nav aria-label="Enquiry type">
            <p className="t-label mb-4">Type of enquiry</p>
            <ol className="border-t border-[var(--line)]">
              {TYPES.map((t, i) => (
                <li key={t.key}>
                  <Link href={`/contact?type=${t.key}`} aria-current={type === t.key ? "true" : undefined}
                    className={`flex min-h-12 items-baseline gap-4 border-b border-[var(--line)] py-3.5 transition-colors hover:text-[var(--brand-accent)] ${type === t.key ? "font-display text-[1.25rem] text-[var(--ink)]" : "text-[var(--muted-ink)]"}`}>
                    <span className="t-label w-6">{String(i + 1).padStart(2, "0")}</span>{t.label}
                  </Link>
                </li>
              ))}
              <li><Link href="/speaking#enquire" className="flex min-h-12 items-baseline gap-4 border-b border-[var(--line)] py-3.5 text-[var(--muted-ink)] hover:text-[var(--brand-accent)]"><span className="t-label w-6">05</span>Speaking invitation</Link></li>
            </ol>
          </nav>
          {(s.contact.email || s.contact.phone || s.contact.whatsapp || s.contact.address) && (
            <dl className="space-y-5 text-[0.92rem]">
              {s.contact.email && <div><dt className="t-label">Email</dt><dd className="mt-1.5"><EmailLink email={s.contact.email} className="link-u break-all" /></dd></div>}
              {s.contact.phone && <div><dt className="t-label">Phone</dt><dd className="mt-1.5"><a href={`tel:${s.contact.phone.replace(/\s/g, "")}`} className="link-u">{s.contact.phone}</a></dd></div>}
              {s.contact.whatsapp && <div><dt className="t-label">WhatsApp</dt><dd className="mt-1.5"><a href={`https://wa.me/${s.contact.whatsapp.replace(/[^\d]/g, "")}`} target="_blank" rel="noopener noreferrer" className="link-u">Chat on WhatsApp</a></dd></div>}
              {(s.contact.address || s.contact.city) && <div><dt className="t-label">Based in</dt><dd className="mt-1.5">{[s.contact.address, s.contact.city, s.contact.country].filter(Boolean).join(", ")}</dd></div>}
            </dl>
          )}
          <SocialLinks social={s.social} influence={s.influence.platforms} />
        </aside>
        <div className="col-span-12 border-t-2 border-[var(--ink)] pt-8 md:col-span-7 md:col-start-6">
          <h2 className="display-sm mb-10">Send a message</h2>
          <EnquiryForm key={type} form={type} showOrg={type !== "contact"} showEventFields={type === "corporate_training"} defaultSubject={sp.service ? `Enquiry about ${sp.service.replace(/-/g, " ")}` : ""} />
        </div>
      </div>
    </>
  );
}
