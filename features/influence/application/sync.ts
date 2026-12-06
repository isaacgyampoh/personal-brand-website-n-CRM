import "server-only";
import { db } from "@/lib/database/pool";
import { audit } from "@/lib/audit";
import { dateKey } from "@/lib/time";
import { getIntegration } from "@/lib/integrations/store";
import { loadSetting } from "@/features/settings/application/settings";
import { settingSchemas } from "@/features/settings/domain/schemas";
import { mergeFetched, type MetricKey, type Platform } from "../domain/influence";

/**
 * Automatic figures, only through official APIs that are free and authorised by Esther:
 * - YouTube Data API v3 (an API key): subscribers and total views of her channel.
 * - Meta Graph API (a long-lived token she generates): Instagram followers (professional
 *   account) and Facebook Page followers and likes.
 * LinkedIn (personal profiles), TikTok, X and Threads offer no free, unreviewed access to these
 * numbers, so they are updated by hand in Studio. No scraping, no third-party services.
 *
 * A failed, empty or zero result never replaces a verified figure.
 */

const TIMEOUT = 10_000;
const GRAPH = "https://graph.facebook.com/v21.0";

async function getJson(url: string): Promise<Record<string, unknown>> {
  const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT), cache: "no-store" });
  const body = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    const err = (body.error as { message?: string } | undefined)?.message ?? `HTTP ${res.status}`;
    throw new Error(err.slice(0, 160));
  }
  return body;
}

const num = (v: unknown): number | null => {
  const n = typeof v === "string" ? Number(v) : typeof v === "number" ? v : NaN;
  return Number.isFinite(n) ? n : null;
};

type Fetched = Partial<Record<Platform, Partial<Record<MetricKey, number | null>>>>;

export async function fetchYouTube(v: Record<string, string>): Promise<Fetched> {
  const body = await getJson(`https://www.googleapis.com/youtube/v3/channels?part=statistics&id=${encodeURIComponent(v.channelId)}&key=${encodeURIComponent(v.apiKey)}`);
  const stats = ((body.items as { statistics?: Record<string, unknown> }[] | undefined)?.[0])?.statistics;
  if (!stats) throw new Error("Channel not found — check the channel ID.");
  return { youtube: { subscribers: stats.hiddenSubscriberCount ? null : num(stats.subscriberCount), views: num(stats.viewCount) } };
}

export async function fetchMeta(v: Record<string, string>): Promise<Fetched> {
  const out: Fetched = {};
  const token = encodeURIComponent(v.accessToken);
  if (v.instagramUserId) {
    const ig = await getJson(`${GRAPH}/${encodeURIComponent(v.instagramUserId)}?fields=followers_count&access_token=${token}`);
    out.instagram = { followers: num(ig.followers_count) };
  }
  if (v.facebookPageId) {
    const fb = await getJson(`${GRAPH}/${encodeURIComponent(v.facebookPageId)}?fields=followers_count,fan_count&access_token=${token}`);
    out.facebook = { followers: num(fb.followers_count), pageLikes: num(fb.fan_count) };
  }
  if (!v.instagramUserId && !v.facebookPageId) throw new Error("Add an Instagram account ID or a Facebook Page ID.");
  return out;
}

/** Never echo a configured secret back, even if an API includes it in an error. */
function scrub(message: string, values: Record<string, string>): string {
  let out = message;
  for (const val of Object.values(values)) if (val && val.length >= 8) out = out.split(val).join("[redacted]");
  return out;
}

/** Runs every configured source, merges results and records the outcome. Returns a short summary. */
export async function syncSocialMetrics(actorId: string | null = null, opts: { skipIfNoSource?: boolean } = {}): Promise<string> {
  const notes: string[] = [];
  const fetched: Fetched = {};
  for (const [provider, run] of [["youtube", fetchYouTube], ["meta", fetchMeta]] as const) {
    const c = await getIntegration(provider).catch(() => null);
    if (!c?.usable) continue;
    try {
      Object.assign(fetched, await run(c.values));
      notes.push(`${provider === "youtube" ? "YouTube" : "Meta"}: updated`);
    } catch (e) {
      notes.push(`${provider === "youtube" ? "YouTube" : "Meta"}: ${scrub((e as Error).message, c.values)} (previous figures kept)`);
    }
  }
  // Scheduled runs with nothing connected change nothing (no daily writes or audit noise).
  if (!notes.length && opts.skipIfNoSource) return "";
  const influence = await loadSetting("influence");
  const today = dateKey(new Date(), "Africa/Accra");
  const platforms = influence.platforms.map((p) => {
    const f = fetched[p.platform];
    if (!f) return p;
    const next = { ...p };
    for (const [k, value] of Object.entries(f) as [MetricKey, number | null][]) next[k] = mergeFetched(p[k], value, today) as typeof p[MetricKey];
    return next;
  });
  const result = notes.length ? notes.join(" · ") : "No automatic source is connected (Studio → Settings → Integrations).";
  const value = settingSchemas.influence.parse({ ...influence, platforms, sync: { lastRunAt: new Date().toISOString(), lastResult: result.slice(0, 300) } });
  await db.query(
    `insert into settings (key, value, updated_by) values ('influence', $1, $2)
     on conflict (key) do update set value = excluded.value, updated_by = excluded.updated_by`,
    [JSON.stringify(value), actorId],
  );
  await audit({ actorId, actorLabel: actorId ? undefined : "system", action: "influence.sync", entityType: "settings", entityId: "influence", data: { result } });
  return result;
}
