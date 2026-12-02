import { getPublicSettings } from "@/lib/cache";
import type { Metadata } from "next";
import { getPublicAppearances, getPublishedPage, getSpeakingTopics } from "@/features/website/application/public-queries";
import { RenderBlocks } from "@/components/website/blocks";
import { PageHeader } from "@/components/website/page-header";
import { EnquiryForm } from "@/components/website/enquiry-form";
import type { PageData } from "@/features/website-builder/domain/blocks";

export async function generateMetadata(): Promise<Metadata> {
  const n = (await getPublicSettings()).brand.name;
  return { title: "Speaking", description: `Invite ${n} to speak or train on LinkedIn visibility, personal branding and digital presence for universities, businesses and professional communities.`, alternates: { canonical: "/speaking" } };
}

export default async function SpeakingPage() {
  const [page, topics, appearances] = await Promise.all([getPublishedPage("speaking"), getSpeakingTopics(), getPublicAppearances()]);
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
      {(content?.content[0] as { type?: string } | undefined)?.type !== "Hero" && <PageHeader eyebrow="Speaking" title="Keynotes, panels & *workshops*" intro="Talks on personal branding, executive presence and building authority online — tailored to your audience." />}
      {content?.content.length ? <RenderBlocks blocks={content.content} /> : null}
      {topics.length > 0 && (
        <section className="site-container section-y-sm" aria-labelledby="topics">
          <h2 id="topics" className="eyebrow mb-10">Signature topics</h2>
          <ol className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
            {topics.map((t, i) => (
              <li key={t.id} className="grid gap-4 py-10 md:grid-cols-12">
                <span className="font-display text-2xl text-[var(--muted-ink)] md:col-span-1">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="display-sm md:col-span-5">{t.title}</h3>
                <div className="md:col-span-6">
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
            <h2 className="eyebrow mb-10">{label as string}</h2>
            <ul className="grid gap-x-10 gap-y-6 md:grid-cols-2">
              {(list as typeof engagements).map((e) => (
                <li key={e.id} className="flex items-baseline justify-between gap-6 border-b border-[var(--line)] pb-4">
                  <span><span className="font-semibold">{e.title}</span>{e.outlet && <span className="text-[var(--muted-ink)]"> — {e.outlet}</span>}</span>
                  {e.appearedOn && <span className="shrink-0 whitespace-nowrap text-sm text-[var(--muted-ink)]">{fmt(e.appearedOn)}</span>}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}
      <section id="enquire" className="tone-surface section-y" aria-labelledby="enquire-h">
        <div className="site-container">
          <div className="mx-auto max-w-2xl text-center"><p className="eyebrow">Invite</p><h2 id="enquire-h" className="display-md mt-3">Speaking enquiry</h2><p className="mt-4 text-[var(--muted-ink)]">Share your event, audience, date and format, and you&apos;ll receive a reply with availability.</p></div>
          <div className="mx-auto mt-10 max-w-3xl rounded-[var(--site-radius)] border border-[var(--line)] bg-[var(--paper)] p-6 md:p-10"><EnquiryForm form="speaking" showOrg showEventFields submitLabel="Send invitation" /></div>
        </div>
      </section>
    </>
  );
}
