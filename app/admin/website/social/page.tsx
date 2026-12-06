import Link from "next/link";
import { requireStaffPage } from "@/lib/auth/session";
import { loadSettings } from "@/features/settings/application/settings";
import { integrationStatuses } from "@/lib/integrations/store";
import { STATUS_LABEL } from "@/lib/integrations/definitions";
import { PageTitle, Panel, LinkButton } from "@/components/dashboard/ui";
import { ActionButton } from "@/components/dashboard/forms";
import { InfluenceEditor } from "@/components/dashboard/influence-editor";
import { syncInfluenceAction } from "@/features/influence/presentation/actions";
import type { PlatformEntry } from "@/features/influence/domain/influence";
import { formatDateTime } from "@/lib/time";
import { InfluenceList } from "@/components/website/influence";

export const metadata = { title: "Social media & influence" };

export default async function SocialInfluencePage() {
  await requireStaffPage("website:edit");
  const [s, statuses] = await Promise.all([loadSettings(), integrationStatuses()]);
  const auto = (["youtube", "meta"] as const).map((p) => ({ p, status: statuses[p] }));
  return (
    <div className="max-w-5xl space-y-6">
      <PageTitle title="Social media & influence" back={{ href: "/admin/website", label: "Website" }}
        description="The platforms Esther uses, with links and verified figures. Shown on the homepage, About, Portfolio, Speaking, the link-in-bio page, the menu and the footer."
        actions={<><LinkButton href="/#follow" variant="outline" target="_blank">View on homepage</LinkButton><LinkButton href="/links" variant="outline" target="_blank">View link-in-bio</LinkButton></>} />

      <Panel title="Platforms" description="Order here is the order on the website. Enter exact figures from each platform; the site rounds them down (27,249 → 27.2k+). Never estimate: leave a figure empty to show the logo and link only.">
        <InfluenceEditor initial={{ showCombined: s.influence.showCombined, platforms: s.influence.platforms as PlatformEntry[] }} links={s.social as Record<string, string>} />
      </Panel>

      <Panel title="Automatic updates" description="Only official, free APIs that Esther authorises. Runs once a day; a failed update keeps the previous figures."
        actions={<ActionButton action={syncInfluenceAction} fields={{}} label="Update now" success="Update finished" />}>
        <ul className="space-y-1.5 text-sm">
          {auto.map(({ p, status }) => (
            <li key={p}><b>{p === "youtube" ? "YouTube" : "Instagram & Facebook (Meta)"}</b>: {STATUS_LABEL[status]}. <Link className="underline" href="/admin/settings/integrations">Set up in Integrations</Link></li>
          ))}
          <li><b>LinkedIn, TikTok, X, Threads</b>: updated by hand. Their official APIs don&apos;t give these figures for free without a business review, and copying them from the pages (scraping) isn&apos;t allowed.</li>
        </ul>
        <p className="mt-3 text-xs text-muted-foreground">
          {s.influence.sync.lastRunAt ? <>Last run {formatDateTime(s.influence.sync.lastRunAt, s.business.timezone)}: {s.influence.sync.lastResult}</> : "Not run yet."}
        </p>
      </Panel>

      {/* Rendered here with the same component as /links: the public site refuses to be framed (X-Frame-Options: DENY). */}
      <Panel title="Preview" description="The “Follow Esther” list as the link-in-bio page shows it, with the saved figures.">
        <div className="w-[390px] max-w-full border bg-[#fbf3e4] p-6 text-[#432102]"
          style={{ ["--line" as string]: "color-mix(in oklab, #432102 14%, transparent)", ["--muted-ink" as string]: "#7f3d0e", ["--brand-accent" as string]: "#7f3d0e", fontFamily: "Verdana, sans-serif" }}>
          <InfluenceList settings={s} />
        </div>
      </Panel>
    </div>
  );
}
