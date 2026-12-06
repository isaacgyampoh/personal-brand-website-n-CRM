import type { Settings } from "@/features/settings/domain/schemas";
import { BRAND_PATHS } from "./brand-icons";
import type { PlatformEntry } from "@/features/influence/domain/influence";

type Key = keyof Settings["social"];

const LABELS: Record<Key, string> = {
  linkedin: "LinkedIn", instagram: "Instagram", x: "X", youtube: "YouTube", tiktok: "TikTok", facebook: "Facebook", threads: "Threads", podcast: "Podcast", other: "Website",
};

export type SocialItem = { key: Key; label: string; href: string };

/**
 * The visitor-facing social profiles (only those with a link). Order and visibility come from
 * Studio → Website → Social media & influence when it lists the platform; others follow.
 */
export function socialList(social: Settings["social"], influence?: PlatformEntry[]): SocialItem[] {
  const listed = (influence ?? []).map((e) => e.platform as Key);
  const hidden = new Set((influence ?? []).filter((e) => e.hidden).map((e) => e.platform));
  const order = [...listed, ...(Object.keys(LABELS) as Key[]).filter((k) => !listed.includes(k))];
  return order.filter((k) => social[k] && !hidden.has(k)).map((k) => ({ key: k, label: LABELS[k], href: social[k] }));
}

/** The platform's own mark (single colour, follows the text colour). "Website" uses a plain globe. */
export function BrandIcon({ name, className = "size-[1.1rem]" }: { name: Key; className?: string }) {
  const d = (BRAND_PATHS as Record<string, string>)[name];
  return d ? (
    <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="currentColor" aria-hidden focusable="false"><path d={d} /></svg>
  ) : (
    <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden focusable="false">
      <circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
    </svg>
  );
}

/** Logo + name for each profile (contact page, link-in-bio, footer). */
export function SocialLinks({ social, influence, className = "", stacked = false }: { social: Settings["social"]; influence?: PlatformEntry[]; className?: string; stacked?: boolean }) {
  const items = socialList(social, influence);
  if (!items.length) return null;
  return (
    <ul className={`${stacked ? "space-y-2" : "flex flex-wrap gap-x-6 gap-y-3"} ${className}`}>
      {items.map((s) => (
        <li key={s.key}>
          <a href={s.href} target="_blank" rel="noopener noreferrer me" className="group inline-flex min-h-8 items-center gap-2.5">
            <BrandIcon name={s.key} />
            <span className="link-u [background-size:0%_1px] group-hover:[background-size:100%_1px]">{s.label}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Logos only, each a 44px target labelled with the platform's name (menu). */
export function SocialIcons({ items, className = "" }: { items: SocialItem[]; className?: string }) {
  if (!items.length) return null;
  return (
    <ul className={`flex flex-wrap gap-1 ${className}`}>
      {items.map((s) => (
        <li key={s.key}>
          <a href={s.href} target="_blank" rel="noopener noreferrer me" aria-label={s.label} title={s.label}
            className="grid size-11 place-items-center transition-colors hover:text-[var(--highlight)]">
            <BrandIcon name={s.key} className="size-5" />
          </a>
        </li>
      ))}
    </ul>
  );
}
