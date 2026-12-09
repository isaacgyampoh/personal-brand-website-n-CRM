import Link from "next/link";
import type { Settings } from "@/features/settings/domain/schemas";
import { combinedFollowers, joinNames, latestUpdate, oldestUpdate, publicPlatforms, type PlatformEntry } from "@/features/influence/domain/influence";
import { BrandIcon } from "./social-links";
import { SectionHead, toneClass } from "./blocks-static";

type Tone = "paper" | "surface" | "ink" | "accent";

/** "2026-11-27" → "27 November 2026". */
export function asOf(date: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return "";
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
}

function data(s: Pick<Settings, "social" | "influence">) {
  const entries = s.influence.platforms as PlatformEntry[];
  const links = s.social as Record<string, string>;
  const list = publicPlatforms(entries, links);
  const combined = s.influence.showCombined ? combinedFollowers(entries, links) : null;
  return { list, combined };
}

/**
 * Homepage / About / Portfolio section: where Esther publishes, with verified figures.
 * Rows are plain ruled links (logo, account, figures) — no cards.
 */
export function InfluenceSection({ settings, n, eyebrow, heading, intro, tone = "ink" }: {
  settings: Pick<Settings, "social" | "influence">; n?: number; eyebrow?: string; heading?: string; intro?: string; tone?: Tone;
}) {
  const { list, combined } = data(settings);
  if (!list.length) return null;
  const date = combined ? oldestUpdate(list) : latestUpdate(list);
  return (
    <section id="follow" className={`${toneClass(tone)} section-y scroll-mt-24`}>
      <div className="site-container">
        <SectionHead n={n} eyebrow={eyebrow} heading={heading} intro={intro} />
        <div className="ed-grid gap-y-12">
          {combined && (
            <div className="rise col-span-12 md:col-span-3">
              <p className="font-display text-[clamp(3.2rem,7vw,6rem)] leading-[0.9] tracking-[-0.03em] text-[var(--figure)]" data-count>{combined.text}</p>
              <p className="t-label mt-4">Combined followers</p>
              <p className="mt-2 max-w-[16rem] text-[0.8rem] leading-relaxed text-[var(--muted-ink)]">
                Across {joinNames(combined.platforms)}, counted on each platform (not unique people).
              </p>
            </div>
          )}
          <ul className="col-span-12 md:col-span-9 md:col-start-4">
            {list.map((p) => {
              const [main, ...rest] = p.metrics;
              return (
                <li key={p.platform} className="draw">
                  <a href={p.href} target="_blank" rel="noopener noreferrer me"
                    className="index-row group grid grid-cols-[1.75rem_1fr_auto] items-center gap-x-4 gap-y-1 py-5 md:grid-cols-[2.25rem_1fr_minmax(9rem,auto)_5rem] md:py-6">
                    <BrandIcon name={p.platform} className="size-6 md:size-7" />
                    <span className="min-w-0">
                      <span className="display-sm block">{p.label}</span>
                      {p.handle && <span className="mt-1 block break-words text-[0.8rem] leading-snug text-[var(--muted-ink)]">{p.handle}</span>}
                    </span>
                    <span className="text-right">
                      {main ? (
                        <>
                          <span className="block font-display text-[clamp(1.6rem,3vw,2.4rem)] leading-none" data-count>{main.text}</span>
                          <span className="t-label mt-1.5 block">{main.label}</span>
                          {rest.map((m) => <span key={m.key} className="mt-1 block text-[0.78rem] text-[var(--muted-ink)]">{m.text} {m.label}</span>)}
                        </>
                      ) : <span className="t-label md:hidden">Follow</span>}
                    </span>
                    <span aria-hidden className="hidden text-right text-[0.82rem] md:block"><span className="link-u [background-size:0%_1px] group-hover:[background-size:100%_1px]">Follow</span></span>
                  </a>
                </li>
              );
            })}
          </ul>
          {date && (
            <p className="col-span-12 text-[0.75rem] text-[var(--muted-ink)] md:col-span-9 md:col-start-4">
              Figures as of {asOf(date)}{list.some((p) => p.metrics.length === 0) ? ". Platforms without a figure link to the profile only." : "."}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

/** Compact list for the link-in-bio page: logo, platform, account and the main figure. */
export function InfluenceList({ settings }: { settings: Pick<Settings, "social" | "influence"> }) {
  const { list, combined } = data(settings);
  if (!list.length) return null;
  const date = combined ? oldestUpdate(list) : latestUpdate(list);
  return (
    <div>
      {combined && (
        <p className="mb-5 flex items-baseline gap-3">
          <span className="font-display text-[2.4rem] leading-none">{combined.text}</span>
          <span className="text-[0.78rem] leading-snug text-[var(--muted-ink)]">combined followers across {joinNames(combined.platforms)}</span>
        </p>
      )}
      <ul className="border-t border-[var(--line)]">
        {list.map((p) => (
          <li key={p.platform}>
            <a href={p.href} target="_blank" rel="noopener noreferrer me" className="grid min-h-16 grid-cols-[1.5rem_1fr_auto] items-center gap-4 border-b border-[var(--line)] py-3 transition-colors hover:text-[var(--brand-accent)]">
              <BrandIcon name={p.platform} className="size-6" />
              <span className="min-w-0">
                <span className="block font-display text-[1.15rem] leading-tight">{p.label}</span>
                {p.handle && <span className="block break-words text-[0.75rem] text-[var(--muted-ink)]">{p.handle}</span>}
              </span>
              {p.metrics[0] ? (
                <span className="text-right">
                  <span className="block font-display text-[1.35rem] leading-none">{p.metrics[0].text}</span>
                  <span className="mt-1 block text-[0.66rem] uppercase tracking-[0.14em] text-[var(--muted-ink)]">{p.metrics[0].label}</span>
                </span>
              ) : <span className="text-[0.66rem] uppercase tracking-[0.14em] text-[var(--muted-ink)]">Follow</span>}
            </a>
          </li>
        ))}
      </ul>
      {date && <p className="mt-3 text-[0.72rem] text-[var(--muted-ink)]">Figures as of {asOf(date)}.</p>}
    </div>
  );
}

/** One sentence of reach for pages such as Speaking: "Esther's audience: 28.7k+ combined followers across …". */
export function InfluenceLine({ settings, className = "" }: { settings: Pick<Settings, "social" | "influence">; className?: string }) {
  const { list, combined } = data(settings);
  const li = list.find((p) => p.platform === "linkedin")?.metrics.find((m) => m.key === "followers");
  if (!combined && !li) return null;
  return (
    <p className={className}>
      {combined
        ? <>Esther&apos;s audience: <strong className="font-normal text-[var(--ink)]">{combined.text} combined followers</strong> across {joinNames(combined.platforms)}.</>
        : <>Esther&apos;s LinkedIn community: <strong className="font-normal text-[var(--ink)]">{li!.text} followers</strong>.</>}
      {" "}<Link href="/#follow" className="link-u">Where to follow</Link>
    </p>
  );
}
