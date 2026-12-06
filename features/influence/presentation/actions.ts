"use server";

import { z } from "zod";
import { assertPermission } from "@/lib/auth/session";
import { runAction, type ActionResult } from "@/lib/actions";
import { UserError } from "@/lib/errors";
import { invalidate } from "@/lib/cache";
import { dateKey } from "@/lib/time";
import { loadSetting, saveSetting } from "@/features/settings/application/settings";
import { METRICS, PLATFORMS, PLATFORM_METRICS, type MetricKey } from "../domain/influence";
import { syncSocialMetrics } from "../application/sync";

const https = z.string().trim().max(500).refine((v) => v === "" || /^https:\/\//.test(v), "Use a full link starting with https://");
const metricIn = z.object({
  value: z.union([z.number(), z.string()]).nullable().optional(),
  plus: z.boolean().optional(),
  show: z.boolean().optional(),
  updatedAt: z.string().regex(/^(\d{4}-\d{2}-\d{2})?$/).optional(),
});
const input = z.object({
  showCombined: z.boolean(),
  platforms: z.array(z.object({
    platform: z.enum(PLATFORMS),
    url: https,
    handle: z.string().trim().max(80),
    hidden: z.boolean(),
    metrics: z.record(z.string(), metricIn).default({}),
  })).max(12),
});

/** "27,200" / "27200" / "" → number | null (k/M shorthand is not accepted: enter the exact figure). */
function toCount(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = typeof v === "number" ? v : Number(String(v).replace(/[\s,]/g, ""));
  if (!Number.isFinite(n) || n < 0 || !Number.isInteger(n)) throw new UserError("Figures must be whole numbers, e.g. 27200 (no “k”).");
  return n;
}

/**
 * Saves Studio → Website → Social media & influence. Profile links are written to the
 * `social` settings (used by the menu, footer, contact page and link-in-bio).
 * A figure's "as of" date is set to today when its value changes, unless a date was entered.
 */
export async function saveInfluenceAction(_: unknown, fd: FormData): Promise<ActionResult> {
  return runAction(async () => {
    const u = await assertPermission("website:edit");
    const data = input.parse(JSON.parse(String(fd.get("json") ?? "{}")));
    const seen = new Set<string>();
    for (const p of data.platforms) {
      if (seen.has(p.platform)) throw new UserError(`${p.platform} is listed twice.`);
      seen.add(p.platform);
    }
    const [prev, social] = await Promise.all([loadSetting("influence"), loadSetting("social")]);
    const today = dateKey(new Date(), "Africa/Accra");

    const platforms = data.platforms.map((p) => {
      const old = prev.platforms.find((x) => x.platform === p.platform);
      const entry: Record<string, unknown> = { platform: p.platform, handle: p.handle, hidden: p.hidden, note: old?.note ?? "" };
      for (const k of METRICS as readonly MetricKey[]) {
        if (!PLATFORM_METRICS[p.platform].includes(k)) continue;
        const m = p.metrics[k] ?? {};
        const before = old?.[k];
        const value = toCount(m.value);
        const changed = value !== (before?.value ?? null);
        const dateGiven = m.updatedAt !== undefined && m.updatedAt !== (before?.updatedAt ?? "");
        entry[k] = {
          value,
          plus: Boolean(m.plus),
          show: m.show ?? true,
          updatedAt: dateGiven ? m.updatedAt : changed ? (value === null ? "" : today) : (before?.updatedAt ?? ""),
          source: changed ? "manual" : (before?.source ?? "manual"),
        };
      }
      return entry;
    });

    // Links: set the listed ones; clear those removed from this list (others are untouched).
    const nextSocial: Record<string, string> = { ...social };
    for (const p of data.platforms) nextSocial[p.platform] = p.url;
    for (const old of prev.platforms) if (!seen.has(old.platform)) nextSocial[old.platform] = "";

    await saveSetting("social", nextSocial, u.id);
    await saveSetting("influence", { ...prev, showCombined: data.showCombined, platforms }, u.id);
    invalidate("settings", "pages");
    return undefined;
  });
}

/** "Update now" in Studio. Limited to once every 10 minutes to respect the providers' rate limits. */
export async function syncInfluenceAction(): Promise<ActionResult<{ message: string }>> {
  return runAction(async () => {
    const u = await assertPermission("website:edit");
    const prev = await loadSetting("influence");
    const last = Date.parse(prev.sync.lastRunAt || "");
    if (Number.isFinite(last) && Date.now() - last < 10 * 60_000) throw new UserError("Figures were updated less than 10 minutes ago. Please try again later.");
    const message = await syncSocialMetrics(u.id);
    invalidate("settings", "pages");
    return { message };
  });
}
