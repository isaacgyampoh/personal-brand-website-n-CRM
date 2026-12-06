import type { Settings } from "@/features/settings/domain/schemas";

const LABELS: Record<keyof Settings["social"], string> = {
  linkedin: "LinkedIn", instagram: "Instagram", x: "X", youtube: "YouTube", tiktok: "TikTok", facebook: "Facebook", podcast: "Podcast", other: "Website",
};

/** The visitor-facing social profiles, in display order (only those filled in, in Studio). */
export function socialList(social: Settings["social"]): { label: string; href: string }[] {
  return (Object.keys(LABELS) as (keyof Settings["social"])[]).filter((k) => social[k]).map((k) => ({ label: LABELS[k], href: social[k] }));
}

export function SocialLinks({ social, className = "" }: { social: Settings["social"]; className?: string }) {
  const entries = (Object.keys(LABELS) as (keyof Settings["social"])[]).filter((k) => social[k]);
  if (!entries.length) return null;
  return (
    <ul className={`flex flex-wrap gap-x-6 gap-y-2 ${className}`}>
      {entries.map((k) => (
        <li key={k}>
          <a href={social[k]} target="_blank" rel="noopener noreferrer me" className="text-[0.72rem] font-semibold uppercase tracking-[0.18em] opacity-80 hover:opacity-100">
            {LABELS[k]}
          </a>
        </li>
      ))}
    </ul>
  );
}

/* Simple, original line icons (no third-party icon fonts). */
const ICONS: Partial<Record<keyof Settings["social"], React.ReactNode>> = {
  linkedin: <path d="M7 10v7M7 7v.01M11 17v-4a2 2 0 0 1 4 0v4M11 10v7" />,
  instagram: <><rect x="4" y="4" width="16" height="16" rx="4.5" /><circle cx="12" cy="12" r="3.6" /><path d="M16.6 7.4v.01" /></>,
  facebook: <path d="M14.5 7.5H13a2 2 0 0 0-2 2V20M8.5 12.5h6" />,
  tiktok: <path d="M13 4v10.5a3 3 0 1 1-3-3M13 4c.4 2.4 2 4 4.5 4.3" />,
  x: <path d="M5 5l14 14M19 5L5 19" />,
  youtube: <><rect x="3.5" y="6" width="17" height="12" rx="3.5" /><path d="M10.5 9.5v5l4-2.5z" /></>,
  podcast: <><circle cx="12" cy="10" r="3" /><path d="M12 13v7M6.5 14a6.5 6.5 0 1 1 11 0" /></>,
  other: <><circle cx="12" cy="12" r="8" /><path d="M4 12h16M12 4a12 12 0 0 1 0 16M12 4a12 12 0 0 0 0 16" /></>,
};

/** Round icon buttons for social profiles (footer). */
export function SocialIcons({ social, className = "" }: { social: Settings["social"]; className?: string }) {
  const entries = (Object.keys(LABELS) as (keyof Settings["social"])[]).filter((k) => social[k]);
  if (!entries.length) return null;
  return (
    <ul className={`flex flex-wrap justify-center gap-3 ${className}`}>
      {entries.map((k) => (
        <li key={k}>
          <a href={social[k]} target="_blank" rel="noopener noreferrer me" aria-label={LABELS[k]} title={LABELS[k]}
            className="grid size-11 place-items-center rounded-full border border-white/25 transition hover:border-[var(--highlight)] hover:text-[var(--highlight)]">
            <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{ICONS[k]}</svg>
          </a>
        </li>
      ))}
    </ul>
  );
}
