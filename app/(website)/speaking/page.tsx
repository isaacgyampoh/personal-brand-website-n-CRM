import { getPublicSettings } from "@/lib/cache";
import type { Metadata } from "next";
import { getPublicAppearances, getPublishedPage, getSpeakingTopics } from "@/features/website/application/public-queries";
import { RenderBlocks } from "@/components/website/blocks";
import { PageHeader } from "@/components/website/page-header";
import { EnquiryForm } from "@/components/website/enquiry-form";
import { InfluenceLine } from "@/components/website/influence";
import type { PageData } from "@/features/website-builder/domain/blocks";

export async function generateMetadata(): Promise<Metadata> {
  const n = (await getPublicSettings()).brand.name;
  return { title: "Speaking", description: `Invite ${n} to speak or train on LinkedIn visibility, personal branding and digital presence for universities, businesses and professional communities.`, alternates: { canonical: "/speaking" } };
}

export default async function SpeakingPage() {
  const [page, topics, appearances, settings] = await Promise.all([getPublishedPage("speaking"), getSpeakingTopics(), getPublicAppearances(), getPublicSettings()]);
  const engagements = appearances.filter((a) => a.kind === "speaking_engagement");
  const today = new Date().toISOString().slice(0, 10);
  const day = (d: string) => new Date(d).toISOString().slice(0, 10);
  const upcoming = engagements.filter((e) => e.appearedOn && day(e.appearedOn) >= today).reverse();
  const past = engagements.filter((e) => !e.appearedOn || day(e.appearedOn) < today);
  const fmt = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  const content = page?.published_content as PageData | null;
  return (
    <>
      {/* The page always opens with a banner and its main heading, unless the Studio content starts with its own hero. */}
      {(content?.content[0] as { type?: string } | undefined)?.type !== "Hero" && <PageHeader eyebrow="Speaking" title="Speaking and *training*" intro="Keynotes, panels and workshops on LinkedIn visibility and personal branding for universities, schools, businesses and professional communities." />}
      {/* Verified reach, for organisers weighing an invitation (Studio → Website → Social media & influence). */}
      <div className="site-container ed-grid">
        <InfluenceLine settings={settings} className="col-span-12 border-t border-[var(--line)] pt-5 text-[0.9rem] leading-relaxed text-[var(--muted-ink)] md:col-span-8 md:col-start-5 lg:col-span-6 lg:col-start-7" />
      </div>
      {content?.content.length ? <RenderBlocks blocks={content.content} /> : null}
      {topics.length > 0 && (
        <section className="site-container section-y-sm" aria-labelledby="topics">
          <h2 id="topics" className="marker mb-10"><span>Signature topics</span></h2>
          <ol className="border-b border-[var(--line)]">
            {topics.map((t, i) => (
              <li key={t.id} className="index-row ed-grid gap-y-4 py-10">
                <span className="index-num col-span-12 md:col-span-3" aria-hidden>{String(i + 1).padStart(2, "0")}</span>
                <h3 className="display-md col-span-12 md:col-span-4">{t.title}</h3>
                <div className="col-span-12 md:col-span-4 md:col-start-9">
                  <p className="leading-relaxed">{t.description}</p>
                  {(t.audience || t.formats.length > 0) && <p className="mt-3 text-sm text-[var(--muted-ink)]">{[t.audience, t.formats.join(" · ")].filter(Boolean).join(" — ")}</p>}
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}
      {[["Upcoming", upcoming], ["Previous engagements", past]].map(([label, list]) => (list as typeof engagements).length > 0 && (
        <section key={label as string} className="tone-surface section-y-sm" aria-label={label as string}>
          <div className="site-container">
            <h2 className="marker mb-10"><span>{label as string}</span></h2>
            <ul className="border-t border-[var(--line)]">
              {(list as typeof engagements).map((e) => (
                <li key={e.id} className="ed-grid gap-y-1 border-b border-[var(--line)] py-5">
                  <span className="t-label col-span-12 md:col-span-3 md:pt-1">{e.appearedOn ? fmt(e.appearedOn) : ""}</span>
                  <span className="col-span-12 font-display text-[1.25rem] leading-snug md:col-span-6">{e.title}</span>
                  {e.outlet && <span className="col-span-12 text-[0.9rem] text-[var(--muted-ink)] md:col-span-3 md:text-right">{e.outlet}</span>}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}
      <section id="enquire" className="tone-surface section-y" aria-labelledby="enquire-h">
        <div className="site-container ed-grid gap-y-10">
          <div className="col-span-12 md:col-span-4"><p className="marker"><span>Invite</span></p><h2 id="enquire-h" className="display-lg mt-6">Speaking enquiry</h2><p className="mt-5 max-w-sm text-[var(--muted-ink)]">Share your event, audience, date and format, and you&apos;ll receive a reply with availability.</p></div>
          <div className="col-span-12 border-t-2 border-[var(--ink)] bg-[var(--paper)] p-6 md:col-span-7 md:col-start-6 md:p-10"><EnquiryForm form="speaking" showOrg showEventFields submitLabel="Send invitation" /></div>
        </div>
      </section>
    </>
  );
}
