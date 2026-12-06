import { themeCss as themeCssFor } from "@/lib/theme";
import "../site.css";
import type { Metadata } from "next";
import Link from "next/link";
import { getPublicSettings } from "@/lib/cache";
import { getPublicEvents } from "@/features/website/application/public-queries";
import { InfluenceList } from "@/components/website/influence";
import { Arrow } from "@/components/website/arrow";
import { priceLabel } from "@/components/website/cards";
import { EmailLink } from "@/components/shared/email-text";
import { formatInZone } from "@/lib/time";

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
      <main className="mx-auto flex min-h-dvh max-w-md flex-col px-6 pb-10 pt-10">
        <header className="pb-8 text-center">
          {s.brand.portraitUrl && (
            <div className="mx-auto w-[11.5rem] outline outline-1 outline-offset-[7px] outline-[color-mix(in_oklab,var(--highlight)_70%,var(--paper))]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.brand.portraitUrl} alt={s.brand.portraitAlt || s.brand.name} width={368} height={460} fetchPriority="high" className="block aspect-[4/5] w-full object-cover object-[50%_18%]" />
            </div>
          )}
          <h1 className="mt-8 font-display text-[2rem] leading-[1.05] tracking-[-0.01em]">{s.brand.name}</h1>
          <p className="t-label mt-3">{s.links.headline || s.brand.professionalTitle}</p>
          {s.brand.shortBio && <p className="mx-auto mt-5 max-w-[22rem] text-[0.9rem] leading-relaxed text-[var(--muted-ink)]">{s.brand.shortBio}</p>}
        </header>
        {next && (
          <Link href={`/masterclasses/${next.slug}`} className="group grid grid-cols-1 gap-4 border-t-2 border-[var(--highlight)] bg-[var(--deep)] p-4 text-white transition-colors hover:bg-[var(--ink)] min-[360px]:grid-cols-[6.5rem_1fr]">
            {next.flyerUrl ? (
              // The whole flyer, never cropped.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={next.flyerUrl} alt={`${next.title} flyer`} width={208} height={260} loading="lazy" className="aspect-[4/5] w-full max-w-[9rem] bg-[color-mix(in_oklab,#fff_8%,var(--deep))] object-contain" />
            ) : <span />}
            <span className="flex flex-col">
              <span className="text-[0.66rem] uppercase tracking-[0.16em] text-[var(--highlight)]">Next masterclass</span>
              <span className="mt-2 font-display text-[1.3rem] leading-tight">{next.title}</span>
              <span className="mt-2 text-[0.78rem] text-white/80">
                {formatInZone(new Date(next.startsAt), next.timezone, { weekday: "short", day: "numeric", month: "short" })}
                {next.fromPriceMinor !== null ? ` · ${next.fromPriceMinor === 0 ? "Free" : `From ${priceLabel(next.fromPriceMinor, next.currency)}`}` : ""}
              </span>
              <span className="mt-auto pt-3 text-[0.85rem] underline underline-offset-4">Register</span>
            </span>
          </Link>
        )}
        <ol className="mt-8 border-t border-[var(--line)]">
          {s.contact.whatsapp && (
            <li><a href={`https://wa.me/${s.contact.whatsapp.replace(/[^\d]/g, "")}`} target="_blank" rel="noopener noreferrer" className="flex min-h-14 items-center justify-between border-b border-[var(--line)] py-4 font-display text-[1.2rem] hover:text-[var(--brand-accent)]">Chat on WhatsApp<Arrow dir="up-right" className="size-4 text-[var(--muted-ink)]" /></a></li>
          )}
          {items.map((l, i) => (
            <li key={i}>
              <Link href={l.href} className={`flex min-h-14 items-center justify-between border-b border-[var(--line)] py-4 font-display text-[1.2rem] transition-colors hover:text-[var(--brand-accent)] ${l.highlight ? "text-[var(--deep)]" : ""}`}>
                <span>{l.label}</span><span className="t-label">{String(i + 1).padStart(2, "0")}</span>
              </Link>
            </li>
          ))}
        </ol>
        <section aria-labelledby="follow-h" className="mt-10">
          <h2 id="follow-h" className="t-label mb-4">Follow Esther</h2>
          <InfluenceList settings={s} />
        </section>
        <footer className="mt-auto pt-12 text-center text-[0.8rem] text-[var(--muted-ink)]">
          {s.contact.email && <p><EmailLink email={s.contact.email} className="link-u" /></p>}
          {(s.contact.city || s.contact.country) && <p className="mt-1">{[s.contact.city, s.contact.country].filter(Boolean).join(", ")}</p>}
          <p className="mt-4"><Link href="/" className="link-u">Visit the full website</Link></p>
        </footer>
      </main>
    </div>
  );
}

// Rendered per request; published content comes from the tagged data cache (lib/cache.ts).
export const dynamic = "force-dynamic";
