/**
 * Social media & influence: which platforms exist, which metrics each one has,
 * and how figures are shown. Pure (no I/O), shared by Studio, the public site and sync.
 *
 * Rules that keep the figures honest:
 * - A figure is only shown when it has a value and is marked "show".
 * - Figures are rounded DOWN ("27,249" → "27.2k"), never up, so nothing is inflated.
 * - Different metrics are never added together. "Combined followers" adds only
 *   follower counts, and is labelled as a per-platform total, not unique people.
 */

export const PLATFORMS = ["linkedin", "instagram", "tiktok", "facebook", "youtube", "x", "threads", "podcast", "other"] as const;
export type Platform = (typeof PLATFORMS)[number];

export const METRICS = ["followers", "likes", "pageLikes", "subscribers", "views"] as const;
export type MetricKey = (typeof METRICS)[number];

export const PLATFORM_LABEL: Record<Platform, string> = {
  linkedin: "LinkedIn", instagram: "Instagram", tiktok: "TikTok", facebook: "Facebook", youtube: "YouTube",
  x: "X", threads: "Threads", podcast: "Podcast", other: "Website",
};

/** The metrics each platform actually reports. */
export const PLATFORM_METRICS: Record<Platform, MetricKey[]> = {
  linkedin: ["followers"],
  instagram: ["followers"],
  tiktok: ["followers", "likes"],
  facebook: ["followers", "pageLikes"],
  youtube: ["subscribers", "views"],
  x: ["followers"],
  threads: ["followers"],
  podcast: ["followers"],
  other: [],
};

export const METRIC_LABEL: Record<MetricKey, { one: string; many: string }> = {
  followers: { one: "follower", many: "followers" },
  likes: { one: "like", many: "likes" },
  pageLikes: { one: "page like", many: "page likes" },
  subscribers: { one: "subscriber", many: "subscribers" },
  views: { one: "view", many: "views" },
};

export type Metric = {
  value: number | null;
  /** Shown with "+" (the figure is a lower bound, e.g. "27.2k+"). */
  plus: boolean;
  show: boolean;
  /** ISO date (yyyy-mm-dd) the figure was last confirmed. */
  updatedAt: string;
  source: "manual" | "client" | "api";
};

export type PlatformEntry = {
  platform: Platform;
  handle: string;
  hidden: boolean;
  note?: string;
} & Partial<Record<MetricKey, Partial<Metric>>>;

/** Rounds down to one decimal in thousands/millions: 27249 → "27.2k", 1_250_000 → "1.2M", 149 → "149". */
export function formatCount(n: number): string {
  if (!Number.isFinite(n) || n < 0) return "";
  const down = (v: number) => (Math.floor(v * 10) / 10).toFixed(1).replace(/\.0$/, "");
  if (n >= 1_000_000) return `${down(n / 1_000_000)}M`;
  if (n >= 10_000) return `${down(n / 1000)}k`;
  if (n >= 1000) return `${down(n / 1000)}k`;
  return String(Math.floor(n));
}

/** A shown metric, or null when it has no value or is switched off. */
export function shownMetric(entry: PlatformEntry, key: MetricKey): (Metric & { value: number }) | null {
  if (!PLATFORM_METRICS[entry.platform].includes(key)) return null;
  const m = entry[key];
  if (!m || m.value === null || m.value === undefined || m.show === false) return null;
  return { value: m.value, plus: Boolean(m.plus), show: true, updatedAt: m.updatedAt ?? "", source: m.source ?? "manual" };
}

export function displayMetric(m: { value: number; plus: boolean }): string {
  // A rounded-down figure is itself a lower bound, so it carries "+" whenever rounding dropped anything.
  const text = formatCount(m.value);
  const unit = text.endsWith("M") ? 1_000_000 : text.endsWith("k") ? 1000 : 1;
  const rounded = Math.round(parseFloat(text) * unit) !== Math.floor(m.value);
  return `${text}${m.plus || rounded ? "+" : ""}`;
}

export type PublicPlatform = {
  platform: Platform; label: string; handle: string; href: string;
  metrics: { key: MetricKey; text: string; label: string; updatedAt: string }[];
};

/** Platforms to show publicly: not hidden, with a profile link; metrics filtered to the shown ones. */
export function publicPlatforms(entries: PlatformEntry[], links: Partial<Record<string, string>>): PublicPlatform[] {
  return entries
    .filter((e) => !e.hidden && links[e.platform])
    .map((e) => ({
      platform: e.platform,
      label: PLATFORM_LABEL[e.platform],
      handle: e.handle,
      href: links[e.platform] as string,
      metrics: PLATFORM_METRICS[e.platform].flatMap((k) => {
        const m = shownMetric(e, k);
        return m ? [{ key: k, text: displayMetric(m), label: m.value === 1 ? METRIC_LABEL[k].one : METRIC_LABEL[k].many, updatedAt: m.updatedAt }] : [];
      }),
    }));
}

/**
 * Sum of follower counts across at least two visible platforms. Only "followers"
 * are added: likes, page likes, subscribers and views are different measures.
 */
export function combinedFollowers(entries: PlatformEntry[], links: Partial<Record<string, string>>): { text: string; platforms: string[] } | null {
  const parts = entries
    .filter((e) => !e.hidden && links[e.platform])
    .map((e) => ({ e, m: shownMetric(e, "followers") }))
    .filter((x): x is { e: PlatformEntry; m: Metric & { value: number } } => x.m !== null);
  if (parts.length < 2) return null;
  const total = parts.reduce((s, x) => s + x.m.value, 0);
  const plus = parts.some((x) => x.m.plus);
  return { text: displayMetric({ value: total, plus }), platforms: parts.map((x) => PLATFORM_LABEL[x.e.platform]) };
}

/** Most recent "as of" date among the shown figures (yyyy-mm-dd), or "". */
export function latestUpdate(list: PublicPlatform[]): string {
  return list.flatMap((p) => p.metrics.map((m) => m.updatedAt)).filter(Boolean).sort().at(-1) ?? "";
}

/** Oldest "as of" date among the shown figures — the honest date for a combined figure. */
export function oldestUpdate(list: PublicPlatform[]): string {
  return list.flatMap((p) => p.metrics.map((m) => m.updatedAt)).filter(Boolean).sort()[0] ?? "";
}

/**
 * Applies fetched figures without ever losing a verified one: a missing, failed,
 * non-numeric or zero result keeps the previous value.
 */
export function mergeFetched(prev: Partial<Metric> | undefined, fetched: number | null | undefined, today: string): Partial<Metric> {
  if (typeof fetched !== "number" || !Number.isFinite(fetched) || fetched <= 0) return prev ?? {};
  return { ...(prev ?? {}), value: Math.floor(fetched), plus: false, show: prev?.show ?? true, updatedAt: today, source: "api" };
}

/** Lists "LinkedIn, Instagram and TikTok". */
export function joinNames(names: string[]): string {
  return names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}
