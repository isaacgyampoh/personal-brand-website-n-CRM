import type { MetadataRoute } from "next";
import { db } from "@/lib/database/pool";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.APP_URL ?? "http://localhost:3000";
  // Listing pages are only listed when they have something on them (empty pages read as thin content).
  const has = await db.one<Record<string, boolean>>(`select
      exists (select 1 from services where is_active and booking_mode = 'instant') as book,
      exists (select 1 from courses where status = 'published' and visibility = 'public') as academy,
      exists (select 1 from products where status = 'published') as shop,
      exists (select 1 from articles where status = 'published') as insights,
      exists (select 1 from case_studies where status = 'published' and consent_confirmed) as "case-studies",
      exists (select 1 from media_appearances) as media,
      exists (select 1 from testimonials where status = 'approved') as testimonials`);
  const statics = ["", "/about", "/services", "/book", "/masterclasses", "/academy", "/shop", "/insights", "/speaking", "/case-studies", "/media", "/testimonials", "/contact"]
    .filter((p) => !(p.slice(1) in (has ?? {})) || has?.[p.slice(1)]);
  const [pages, articles, events, courses, products, services, cases] = await Promise.all([
    db.query<{ slug: string; updated_at: Date }>("select slug, updated_at from pages where published_content is not null and status in ('published','scheduled') and slug not in ('home','about','speaking') and coalesce((seo->>'noindex')::boolean, false) = false"),
    db.query<{ slug: string; updated_at: Date }>("select slug, updated_at from articles where status = 'published'"),
    db.query<{ slug: string; updated_at: Date }>("select slug, updated_at from events where status in ('published','completed') and published_at is not null"),
    db.query<{ slug: string; updated_at: Date }>("select slug, updated_at from courses where status = 'published' and visibility = 'public'"),
    db.query<{ slug: string; updated_at: Date }>("select slug, updated_at from products where status = 'published'"),
    db.query<{ slug: string; updated_at: Date }>("select slug, updated_at from services where is_active"),
    db.query<{ slug: string; updated_at: Date }>("select slug, updated_at from case_studies where status = 'published' and consent_confirmed"),
  ]);
  const map = (prefix: string, rows: { slug: string; updated_at: Date }[]) => rows.map((r) => ({ url: `${base}${prefix}/${r.slug}`, lastModified: r.updated_at }));
  return [
    ...statics.map((p) => ({ url: `${base}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 })),
    ...map("", pages), ...map("/insights", articles), ...map("/masterclasses", events), ...map("/academy", courses),
    ...map("/shop", products), ...map("/services", services), ...map("/case-studies", cases),
  ];
}
