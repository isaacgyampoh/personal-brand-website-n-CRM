"use client";

import { useState } from "react";
import { ActionForm, Submit } from "./forms";
import { saveInfluenceAction } from "@/features/influence/presentation/actions";
import {
  METRIC_LABEL, PLATFORMS, PLATFORM_LABEL, PLATFORM_METRICS, combinedFollowers, displayMetric,
  type MetricKey, type Platform, type PlatformEntry,
} from "@/features/influence/domain/influence";

type MetricState = { value: string; plus: boolean; show: boolean; updatedAt: string; source?: string };
type Row = { platform: Platform; url: string; handle: string; hidden: boolean; metrics: Partial<Record<MetricKey, MetricState>> };

const SOURCE: Record<string, string> = { manual: "entered in Studio", client: "supplied by Esther", api: "updated automatically" };
const AUTO: Partial<Record<Platform, string>> = { youtube: "Automatic with the YouTube integration", instagram: "Automatic with the Meta integration (professional account)", facebook: "Automatic with the Meta integration (Page)" };

export function InfluenceEditor({ initial, links }: { initial: { showCombined: boolean; platforms: PlatformEntry[] }; links: Record<string, string> }) {
  const [showCombined, setShowCombined] = useState(initial.showCombined);
  const [rows, setRows] = useState<Row[]>(() => initial.platforms.map((p) => ({
    platform: p.platform, url: links[p.platform] ?? "", handle: p.handle, hidden: p.hidden,
    metrics: Object.fromEntries(PLATFORM_METRICS[p.platform].map((k) => {
      const m = p[k];
      return [k, { value: m?.value === null || m?.value === undefined ? "" : String(m.value), plus: Boolean(m?.plus), show: m?.show ?? true, updatedAt: m?.updatedAt ?? "", source: m?.source }];
    })),
  })));
  const [adding, setAdding] = useState<Platform | "">("");

  const set = (i: number, patch: Partial<Row>) => setRows((r) => r.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const setMetric = (i: number, k: MetricKey, patch: Partial<MetricState>) =>
    setRows((r) => r.map((x, j) => (j === i ? { ...x, metrics: { ...x.metrics, [k]: { ...(x.metrics[k] ?? { value: "", plus: false, show: true, updatedAt: "" }), ...patch } } } : x)));
  const move = (i: number, d: -1 | 1) => setRows((r) => { const v = [...r]; [v[i], v[i + d]] = [v[i + d], v[i]]; return v; });
  const unused = PLATFORMS.filter((p) => !rows.some((r) => r.platform === p));

  const json = JSON.stringify({
    showCombined,
    platforms: rows.map((r) => ({
      platform: r.platform, url: r.url.trim(), handle: r.handle.trim(), hidden: r.hidden,
      metrics: Object.fromEntries(Object.entries(r.metrics).map(([k, m]) => [k, { value: m!.value.trim() === "" ? null : m!.value.replace(/[\s,]/g, ""), plus: m!.plus, show: m!.show, updatedAt: m!.updatedAt }])),
    })),
  });

  // Live preview of the combined figure with the values as typed.
  const asEntries: PlatformEntry[] = rows.map((r) => ({
    platform: r.platform, handle: r.handle, hidden: r.hidden,
    ...Object.fromEntries(Object.entries(r.metrics).map(([k, m]) => [k, { value: /^\d+$/.test(m!.value.replace(/[\s,]/g, "")) ? Number(m!.value.replace(/[\s,]/g, "")) : null, plus: m!.plus, show: m!.show }])),
  }));
  const combined = showCombined ? combinedFollowers(asEntries, Object.fromEntries(rows.map((r) => [r.platform, r.url]))) : null;
  const input = "h-9 w-full rounded-lg border bg-background px-2.5 text-sm";

  return (
    <ActionForm action={saveInfluenceAction} className="space-y-5">
      <input type="hidden" name="json" value={json} />
      <ol className="space-y-4">
        {rows.map((r, i) => (
          <li key={r.platform} className={`rounded-xl border p-4 ${r.hidden ? "bg-muted/40" : ""}`}>
            <div className="flex flex-wrap items-center gap-2">
              <p className="mr-auto text-sm font-semibold">{i + 1}. {PLATFORM_LABEL[r.platform]} {r.hidden && <span className="ml-1 rounded bg-muted px-1.5 py-0.5 text-xs font-normal">Hidden</span>}</p>
              <label className="flex items-center gap-1.5 text-xs"><input type="checkbox" checked={r.hidden} onChange={(e) => set(i, { hidden: e.target.checked })} /> Hide on the website</label>
              <button type="button" className="h-8 rounded-md border px-2 text-xs disabled:opacity-30" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move ${PLATFORM_LABEL[r.platform]} up`}>Up</button>
              <button type="button" className="h-8 rounded-md border px-2 text-xs disabled:opacity-30" disabled={i === rows.length - 1} onClick={() => move(i, 1)} aria-label={`Move ${PLATFORM_LABEL[r.platform]} down`}>Down</button>
              <button type="button" className="h-8 rounded-md border px-2 text-xs text-red-600" onClick={() => setRows((x) => x.filter((_, j) => j !== i))}>Remove</button>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-[2fr_1fr]">
              <label className="text-xs font-medium">Profile link
                <input className={`${input} mt-1`} value={r.url} placeholder="https://…" onChange={(e) => set(i, { url: e.target.value })} />
              </label>
              <label className="text-xs font-medium">Account name (shown)
                <input className={`${input} mt-1`} value={r.handle} placeholder="@account" onChange={(e) => set(i, { handle: e.target.value })} />
              </label>
            </div>
            {PLATFORM_METRICS[r.platform].length > 0 && (
              <div className="mt-3 space-y-2">
                {PLATFORM_METRICS[r.platform].map((k) => {
                  const m = r.metrics[k] ?? { value: "", plus: false, show: true, updatedAt: "" };
                  const n = Number(m.value.replace(/[\s,]/g, ""));
                  return (
                    <div key={k} className="grid items-end gap-2 rounded-lg bg-muted/30 p-2.5 sm:grid-cols-[1.2fr_auto_auto_1fr]">
                      <label className="text-xs font-medium capitalize">{METRIC_LABEL[k].many} (exact number)
                        <input className={`${input} mt-1`} inputMode="numeric" value={m.value} placeholder="e.g. 27200" onChange={(e) => setMetric(i, k, { value: e.target.value })} />
                      </label>
                      <label className="flex h-9 items-center gap-1.5 text-xs" title="Shows “+” after the figure"><input type="checkbox" checked={m.plus} onChange={(e) => setMetric(i, k, { plus: e.target.checked })} /> “At least”</label>
                      <label className="flex h-9 items-center gap-1.5 text-xs"><input type="checkbox" checked={m.show} onChange={(e) => setMetric(i, k, { show: e.target.checked })} /> Show publicly</label>
                      <label className="text-xs font-medium">As of
                        <input type="date" className={`${input} mt-1`} value={m.updatedAt} onChange={(e) => setMetric(i, k, { updatedAt: e.target.value })} />
                      </label>
                      <p className="text-[11px] text-muted-foreground sm:col-span-4">
                        {m.value && Number.isInteger(n) ? <>Shown as <b>{displayMetric({ value: n, plus: m.plus })}</b> {METRIC_LABEL[k].many}. </> : "Not shown until a figure is entered. "}
                        {m.source && SOURCE[m.source] ? `Last ${SOURCE[m.source]}${m.updatedAt ? ` on ${m.updatedAt}` : ""}.` : ""}
                      </p>
                    </div>
                  );
                })}
                <p className="text-[11px] text-muted-foreground">{AUTO[r.platform] ?? "Updated by hand: this platform offers no free official access to these figures."}</p>
              </div>
            )}
          </li>
        ))}
      </ol>

      <div className="flex flex-wrap items-end gap-2">
        <label className="text-xs font-medium">Add a platform
          <select className={`${input} mt-1 w-48`} value={adding} onChange={(e) => setAdding(e.target.value as Platform | "")}>
            <option value="">Choose…</option>
            {unused.map((p) => <option key={p} value={p}>{PLATFORM_LABEL[p]}</option>)}
          </select>
        </label>
        <button type="button" className="h-9 rounded-lg border px-3 text-sm disabled:opacity-40" disabled={!adding}
          onClick={() => { if (!adding) return; setRows((r) => [...r, { platform: adding, url: links[adding] ?? "", handle: "", hidden: false, metrics: {} }]); setAdding(""); }}>Add</button>
      </div>

      <label className="flex items-start gap-2 rounded-lg border p-3 text-sm">
        <input type="checkbox" className="mt-1" checked={showCombined} onChange={(e) => setShowCombined(e.target.checked)} />
        <span>Show “combined followers”
          <span className="block text-xs text-muted-foreground">
            Adds follower counts only (never likes, views or subscribers), from two or more shown platforms, labelled as counted per platform.
            {combined ? <> With these figures: <b>{combined.text}</b> across {combined.platforms.join(", ")}.</> : " Needs at least two shown follower figures."}
          </span>
        </span>
      </label>
      <Submit>Save social media & influence</Submit>
    </ActionForm>
  );
}
