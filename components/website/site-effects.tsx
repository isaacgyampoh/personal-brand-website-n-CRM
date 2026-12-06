"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";

/** Privacy-respecting, cookieless page-view beacon. (Section motion is pure CSS: app/theme.css.) */
function Effects() {
  const pathname = usePathname();
  const search = useSearchParams();

  useEffect(() => {
    const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
    if (nav.doNotTrack === "1" || nav.globalPrivacyControl) return;
    const body = JSON.stringify({
      name: "page_view",
      path: pathname,
      referrer: document.referrer || null,
      utm_source: search.get("utm_source"),
      utm_medium: search.get("utm_medium"),
      utm_campaign: search.get("utm_campaign"),
    });
    if (navigator.sendBeacon) navigator.sendBeacon("/api/analytics", new Blob([body], { type: "application/json" }));
    else void fetch("/api/analytics", { method: "POST", body, headers: { "content-type": "application/json" }, keepalive: true });
  }, [pathname, search]);

  return null;
}

export function SiteEffects() {
  return (
    <Suspense fallback={null}>
      <Effects />
    </Suspense>
  );
}
