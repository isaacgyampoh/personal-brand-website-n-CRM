import Link from "next/link";
import type { Settings } from "@/features/settings/domain/schemas";
import { NewsletterForm } from "./newsletter-form";
import { socialList } from "./social-links";
import { Emphasis } from "./emphasis";
import { EmailLink } from "@/components/shared/email-text";

/** "Esther Adwoa Gyanwah Karikari" → "Esther Karikari" for the closing wordmark. */
function shortName(name: string) {
  const w = name.trim().split(/\s+/);
  return w.length > 2 ? `${w[0]} ${w[w.length - 1]}` : name;
}

export function SiteFooter({ settings: s }: { settings: Settings }) {
  const year = new Date().getFullYear();
  const social = socialList(s.social);
  const cta = s.navigation.cta.label && s.navigation.cta.href ? s.navigation.cta : { label: "Contact", href: "/contact" };
  const place = [s.contact.city, s.contact.country].filter(Boolean).join(", ");
  return (
    <footer>
      {/* Newsletter — subscribers go straight into Studio → Marketing (double opt-in). */}
      <section id="newsletter" className="tone-surface scroll-mt-24">
        <div className="site-container ed-grid gap-y-10 py-14 md:py-20">
          <p className="marker col-span-12 md:col-span-3"><span>{s.navigation.newsletterEyebrow || "Newsletter"}</span></p>
          <div className="col-span-12 md:col-span-9 lg:col-span-5">
            <h2 className="display-md"><Emphasis text={s.navigation.newsletterHeading} /></h2>
            <p className="mt-5 max-w-md text-[0.92rem] text-[var(--muted-ink)]">Masterclass announcements, LinkedIn visibility tips and useful opportunities, sent to your inbox.</p>
          </div>
          <div className="col-span-12 md:col-span-9 md:col-start-4 lg:col-span-4 lg:col-start-9 lg:self-end">
            <NewsletterForm source="footer" compact buttonLabel="Subscribe" />
          </div>
        </div>
      </section>

      <div className="on-dark !bg-[var(--ink)] overflow-hidden">
        <div className="site-container ed-grid gap-y-14 pb-10 pt-16 md:pt-24">
          <div className="col-span-12 lg:col-span-6">
            {s.brand.tagline && <p className="display-sm max-w-xl">{s.brand.tagline}</p>}
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={cta.href} className="btn btn-primary">{cta.label}</Link>
              {s.contact.email && <a href={`mailto:${s.contact.email}`} className="btn btn-outline">Email</a>}
            </div>
          </div>

          <div className="col-span-12 grid grid-cols-2 gap-x-6 gap-y-10 text-[0.88rem] sm:grid-cols-4 lg:col-span-6">
            {s.navigation.footerColumns.map((c) => (
              <div key={c.title}>
                <p className="t-label">{c.title}</p>
                <ul className="mt-4 space-y-2">{c.links.map((l) => <li key={l.href + l.label}><Link href={l.href} className="link-u [background-size:0%_1px] hover:[background-size:100%_1px]">{l.label}</Link></li>)}</ul>
              </div>
            ))}
            {social.length > 0 && (
              <div>
                <p className="t-label">Follow</p>
                <ul className="mt-4 space-y-2">{social.map((l) => <li key={l.href}><a href={l.href} target="_blank" rel="noopener noreferrer me" className="link-u [background-size:0%_1px] hover:[background-size:100%_1px]">{l.label}</a></li>)}</ul>
              </div>
            )}
            <div>
              <p className="t-label">Contact</p>
              <ul className="mt-4 space-y-2">
                {s.contact.email && <li><EmailLink email={s.contact.email} className="link-u break-all [background-size:0%_1px] hover:[background-size:100%_1px]" /></li>}
                <li><Link href="/contact" className="link-u [background-size:0%_1px] hover:[background-size:100%_1px]">Send a message</Link></li>
                <li><Link href="/portal" className="link-u [background-size:0%_1px] hover:[background-size:100%_1px]">Client sign in</Link></li>
                {place && <li className="text-[var(--muted-ink)]">{place}</li>}
              </ul>
            </div>
          </div>

          <div className="col-span-12 flex flex-col gap-4 border-t border-[var(--line)] pt-6 text-[0.75rem] text-[var(--muted-ink)] md:flex-row md:items-center md:justify-between">
            <p>© {year} {s.business.legalName || s.brand.name}.{s.navigation.footerNote ? ` ${s.navigation.footerNote}` : ""}</p>
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              <li><Link href="/privacy-policy" className="hover:text-white">Privacy</Link></li>
              <li><Link href="/terms-of-service" className="hover:text-white">Terms</Link></li>
              <li><Link href="/refund-policy" className="hover:text-white">Refunds</Link></li>
              <li><Link href="/cancellation-policy" className="hover:text-white">Cancellations</Link></li>
            </ul>
          </div>
        </div>
        <p aria-hidden className="wordmark select-none px-[var(--gutter)] pb-[clamp(1.25rem,3vw,3rem)] pt-[clamp(1rem,2.5vw,2.5rem)] text-center text-[color-mix(in_oklab,#fff_92%,var(--ink))]">{shortName(s.profile.fullName || s.brand.name)}</p>
      </div>
    </footer>
  );
}
