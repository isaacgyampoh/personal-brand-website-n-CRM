import { themeCss as themeCssFor } from "@/lib/theme";
import "../site.css";
import type { Metadata } from "next";
import Link from "next/link";
import { getPublicSettings } from "@/lib/cache";
import { getPublicEvents } from "@/features/website/application/public-queries";
import { SocialLinks } from "@/components/website/social-links";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getPublicSettings();
  return {
    title: "Links",
    description: s.brand.shortBio || `Masterclasses, coaching, speaking and contact links for ${s.brand.name}.`,
    alternates: { canonical: "/links" },
  };
}

/** Mobile-first link-in-bio page (replaces a Linktree subscription). */
export default async function LinksPage() {
  const [s, events] = await Promise.all([getPublicSettings(), getPublicEvents()]);
  const next = events.find((e) => e.status === "published" && Date.parse(e.startsAt) > Date.now());
  const items = s.links.items.length ? s.links.items : [
    { label: "Book a session", href: "/book", highlight: true },
    { label: "Masterclasses", href: "/masterclasses", highlight: false },
    { label: "Insights", href: "/insights", highlight: false },
    { label: "Website", href: "/", highlight: false },
  ];
  const css = themeCssFor(s.theme, ":root");
  return (
    <div className="site min-h-dvh">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <main className="mx-auto flex min-h-dvh max-w-md flex-col px-6 pb-10 pt-12">
        <header className="border-b border-[var(--line)] pb-8">
          <div className="flex items-end gap-5">
            {s.brand.portraitUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={s.brand.portraitUrl} alt={s.brand.portraitAlt || s.brand.name} className="h-28 w-[5.6rem] shrink-0 object-cover object-top" />
            )}
            <div>
              <p className="t-label">{s.links.headline || s.brand.professionalTitle}</p>
              <h1 className="mt-2 font-display text-[2.3rem] uppercase leading-[0.95] tracking-[-0.02em]">{s.brand.name}</h1>
            </div>
          </div>
          {s.brand.shortBio && <p className="mt-6 text-[0.92rem] leading-relaxed text-[var(--muted-ink)]">{s.brand.shortBio}</p>}
        </header>
        {next && (
          <Link href={`/masterclasses/${next.slug}`} className="mt-8 block border-t-2 border-[var(--highlight)] bg-[var(--deep)] px-5 py-5 text-white transition-colors hover:bg-[var(--ink)]">
            <span className="block text-[0.68rem] uppercase tracking-[0.16em] text-[var(--highlight)]">Next masterclass</span>
            <span className="mt-2 block font-display text-[1.45rem] leading-tight">{next.title}</span>
            <span className="mt-3 block text-[0.85rem] underline underline-offset-4">Register</span>
          </Link>
        )}
        <ol className="mt-8 border-t border-[var(--line)]">
          {s.contact.whatsapp && (
            <li><a href={`https://wa.me/${s.contact.whatsapp.replace(/[^\d]/g, "")}`} target="_blank" rel="noopener noreferrer" className="flex min-h-14 items-center justify-between border-b border-[var(--line)] py-4 font-display text-[1.2rem] hover:text-[var(--brand-accent)]">Chat on WhatsApp<span aria-hidden className="t-label">↗</span></a></li>
          )}
          {items.map((l, i) => (
            <li key={i}>
              <Link href={l.href} className={`flex min-h-14 items-center justify-between border-b border-[var(--line)] py-4 font-display text-[1.2rem] transition-colors hover:text-[var(--brand-accent)] ${l.highlight ? "text-[var(--deep)]" : ""}`}>
                <span>{l.label}</span><span className="t-label">{String(i + 1).padStart(2, "0")}</span>
              </Link>
            </li>
          ))}
        </ol>
        <div className="mt-auto pt-12"><SocialLinks social={s.social} /></div>
      </main>
    </div>
  );
}

// Rendered per request; published content comes from the tagged data cache (lib/cache.ts).
export const dynamic = "force-dynamic";
