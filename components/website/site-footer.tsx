import Link from "next/link";
import type { Settings } from "@/features/settings/domain/schemas";
import { NewsletterForm } from "./newsletter-form";
import { SocialIcons } from "./social-links";
import { Emphasis } from "./emphasis";
import { EmailLink } from "@/components/shared/email-text";

export function SiteFooter({ settings: s }: { settings: Settings }) {
  const year = new Date().getFullYear();
  return (
    <footer className="tone-ink">
      {/* Newsletter — subscribers go straight into Studio → Marketing (double opt-in). */}
      <section id="newsletter" className="site-container scroll-mt-24 py-14 md:py-20">
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-6">
            <p className="eyebrow">{s.navigation.newsletterEyebrow}</p>
            <h2 className="display-md mt-4 max-w-lg"><Emphasis text={s.navigation.newsletterHeading} /></h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/80">Masterclass announcements, LinkedIn visibility tips and useful opportunities, sent to your inbox.</p>
          </div>
          <div className="md:col-span-5 md:col-start-8">
            <NewsletterForm source="footer" compact buttonLabel="Subscribe" />
          </div>
        </div>
      </section>

      <div className="site-container border-t border-white/12 pb-12 pt-12 text-center md:pt-14">
        <p className="font-display text-[0.95rem] font-bold uppercase tracking-[0.18em]">{s.brand.name}</p>
        {s.brand.professionalTitle && <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-white/80">{s.brand.professionalTitle}</p>}
        <SocialIcons social={s.social} className="mt-7" />
        <Link href="/contact" className="mt-7 inline-block text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-[var(--highlight)] hover:underline">Book a call</Link>
        {s.contact.email && <p className="mt-3 text-sm"><EmailLink email={s.contact.email} className="text-white/80 hover:text-white" /></p>}
        <ul className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs text-white/75">
          <li><Link href="/privacy-policy" className="hover:text-white">Privacy</Link></li>
          <li><Link href="/terms-of-service" className="hover:text-white">Terms</Link></li>
          <li><Link href="/refund-policy" className="hover:text-white">Refunds</Link></li>
          <li><Link href="/cancellation-policy" className="hover:text-white">Cancellations</Link></li>
        </ul>
        <p className="mt-6 text-xs text-white/55">© {year} {s.business.legalName || s.brand.name}. All rights reserved.{s.navigation.footerNote ? ` ${s.navigation.footerNote}` : ""}</p>
      </div>
    </footer>
  );
}
