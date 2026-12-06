import { describe, expect, it } from "vitest";
import {
  combinedFollowers, displayMetric, formatCount, mergeFetched, publicPlatforms, type PlatformEntry,
} from "@/features/influence/domain/influence";
import { settingSchemas } from "@/features/settings/domain/schemas";

const links = { linkedin: "https://www.linkedin.com/in/x", instagram: "https://www.instagram.com/x/", tiktok: "https://www.tiktok.com/@x", facebook: "https://www.facebook.com/x" };
const m = (value: number | null, extra: object = {}) => ({ value, plus: false, show: true, updatedAt: "2026-11-27", source: "client" as const, ...extra });

describe("influence figures", () => {
  it("rounds down, never up", () => {
    expect(formatCount(149)).toBe("149");
    expect(formatCount(1400)).toBe("1.4k");
    expect(formatCount(1499)).toBe("1.4k");
    expect(formatCount(27249)).toBe("27.2k");
    expect(formatCount(1_259_000)).toBe("1.2M");
  });

  it("adds + when the figure is a lower bound or rounding dropped digits", () => {
    expect(displayMetric({ value: 27200, plus: true })).toBe("27.2k+");
    expect(displayMetric({ value: 27200, plus: false })).toBe("27.2k");
    expect(displayMetric({ value: 28749, plus: false })).toBe("28.7k+");
    expect(displayMetric({ value: 149, plus: false })).toBe("149");
  });

  it("combines followers only, from at least two visible platforms", () => {
    const entries: PlatformEntry[] = [
      { platform: "linkedin", handle: "", hidden: false, followers: m(27200, { plus: true }) },
      { platform: "instagram", handle: "", hidden: false, followers: m(1400, { plus: true }) },
      { platform: "tiktok", handle: "", hidden: false, followers: m(149), likes: m(5000) },
      { platform: "facebook", handle: "", hidden: false, followers: m(2500, { show: false }) },
    ];
    const c = combinedFollowers(entries, links);
    expect(c?.text).toBe("28.7k+"); // 27,200 + 1,400 + 149 = 28,749; likes and the unshown figure are excluded
    expect(c?.platforms).toEqual(["LinkedIn", "Instagram", "TikTok"]);
    expect(combinedFollowers(entries.slice(0, 1), links)).toBeNull();
  });

  it("does not show hidden platforms, unlinked platforms or empty figures", () => {
    const entries: PlatformEntry[] = [
      { platform: "linkedin", handle: "", hidden: true, followers: m(27200) },
      { platform: "youtube", handle: "", hidden: false, subscribers: m(10) },
      { platform: "tiktok", handle: "@x", hidden: false, followers: m(null) },
    ];
    const list = publicPlatforms(entries, links);
    expect(list.map((p) => p.platform)).toEqual(["tiktok"]);
    expect(list[0].metrics).toEqual([]);
  });

  it("never replaces a verified figure with zero or a failed result", () => {
    const prev = m(27200);
    expect(mergeFetched(prev, 0, "2026-12-06")).toEqual(prev);
    expect(mergeFetched(prev, null, "2026-12-06")).toEqual(prev);
    expect(mergeFetched(prev, Number.NaN, "2026-12-06")).toEqual(prev);
    expect(mergeFetched(prev, 27500, "2026-12-06")).toMatchObject({ value: 27500, updatedAt: "2026-12-06", source: "api" });
  });

  it("keeps older settings valid (empty influence, social without threads)", () => {
    expect(settingSchemas.influence.parse({})).toMatchObject({ showCombined: true, platforms: [] });
    expect(settingSchemas.social.parse({ linkedin: "https://www.linkedin.com/in/x" }).threads).toBe("");
  });
});
