"use client";

import "./popup-reminder.css";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { PublicPopup } from "@/features/popups/domain/popups";

// The pop-up UI and its stylesheet load only when there is something to show.
const PopupView = dynamic(() => import("./popup-view").then((m) => m.PopupView), { ssr: false });

const DAY = 86_400_000;
/** A visit ends after 30 minutes without a page view (phones keep tabs open for days, so tabs can't define a visit). */
const VISIT_GAP = 30 * 60_000;
const store = {
  get(k: string) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k: string, v: string) { try { localStorage.setItem(k, v); } catch {} },
};

/** Current visit id (stored in the browser only): a new one starts after 30 minutes of inactivity. */
function currentVisit(): string {
  const now = Date.now();
  const last = Number(store.get("pp:last") ?? 0);
  let visit = store.get("pp:visit");
  if (!visit || now - last > VISIT_GAP) { visit = String(now); store.set("pp:visit", visit); }
  store.set("pp:last", String(now));
  return visit;
}

/** Frequency rules, applied in the browser (no tracking cookie). */
function allowed(p: PublicPopup, isMobile: boolean, visit: string): boolean {
  if (p.devices === "mobile" && !isMobile) return false;
  if (p.devices === "desktop" && isMobile) return false;
  // Closed (or its button used) in this visit → not again this visit; and for the chosen number of days.
  const closed = (store.get(`pp:closed:${p.id}`) ?? "").split("|");
  if (closed[0] === visit) return false;
  if (p.frequency !== "session" && closed[1] && Date.now() - Number(closed[1]) < p.dismissDays * DAY) return false;
  // "Once per visit" / "once per visit, pause after closing": shown already in this visit → not again.
  if (p.frequency !== "every_page" && store.get(`pp:seen:${p.id}`) === visit) return false;
  return true;
}

function track(id: string, name: "impression" | "click" | "dismiss", path: string) {
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  if (nav.doNotTrack === "1" || nav.globalPrivacyControl) return; // respected fully: no event, no attribution
  const body = JSON.stringify({ id, name, path });
  // keepalive so a click that navigates away is still recorded (and its attribution cookie set).
  void fetch("/api/popups/track", { method: "POST", body, headers: { "content-type": "application/json" }, keepalive: true, credentials: "same-origin" }).catch(() => {});
}

/**
 * Shows at most ONE pop-up per page: the highest-priority campaign the server
 * says is live for this page and that this visitor's frequency rules allow.
 * Waits for the page to be idle, so it never competes with page loading.
 */
export function PopupHost() {
  const path = usePathname();
  const [active, setActive] = useState<PublicPopup | null>(null);
  /** Event pop-up kept as a small "Registration open" card after it has been closed (reopens on tap). */
  const [reminder, setReminder] = useState<PublicPopup | null>(null);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const started = Date.now();
    const run = async () => {
      try {
        const res = await fetch(`/api/popups?path=${encodeURIComponent(path)}`, { credentials: "same-origin" });
        if (!res.ok || cancelled) return;
        const { popups } = (await res.json()) as { popups: PublicPopup[] };
        const isMobile = window.matchMedia("(max-width: 767px)").matches;
        const visit = currentVisit();
        const pick = popups.find((p) => allowed(p, isMobile, visit));
        // An event already seen or closed this visit stays reachable from the corner card.
        const ev = popups.find((p) => p.kind === "event" && p !== pick && (p.devices === "all" || (p.devices === "mobile") === isMobile));
        if (!cancelled && ev && (!pick || pick.id !== ev.id)) setReminder(ev);
        if (!pick || cancelled) return;
        // Use the delay to fetch the pop-up's code and image, so it opens complete (no late image, no resize).
        void import("./popup-view");
        if (pick.image) { const im = new Image(); im.decoding = "async"; if (pick.image.srcSet) { im.sizes = "(max-width: 640px) 100vw, 480px"; im.srcset = pick.image.srcSet; } im.src = pick.image.src; }
        const wait = Math.max(0, pick.delaySeconds * 1000 - (Date.now() - started));
        timer = setTimeout(() => {
          // Never stack on another open dialog (e.g. the mobile menu). Hidden dialogs in the DOM don't count.
          const openDialog = Array.from(document.querySelectorAll<HTMLElement>("[role=dialog][aria-modal=true]")).some((el) => !el.hidden && el.getClientRects().length > 0);
          if (cancelled || openDialog) return;
          store.set(`pp:seen:${pick.id}`, store.get("pp:visit") ?? "");
          setActive(pick);
          track(pick.id, "impression", path);
        }, wait);
      } catch {}
    };
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(() => void run(), { timeout: 2500 });
    else timer = setTimeout(() => void run(), 1200);
    return () => { cancelled = true; if (timer) clearTimeout(timer); setActive(null); setReminder(null); };
  }, [path]);

  const close = useCallback((reason: "dismiss" | "expired") => {
    setActive((p) => {
      if (p && reason === "dismiss") {
        store.set(`pp:closed:${p.id}`, `${store.get("pp:visit") ?? ""}|${Date.now()}`);
        track(p.id, "dismiss", path);
        if (p.kind === "event") setReminder(p);
      }
      return null;
    });
  }, [path]);

  const cta = useCallback(() => {
    if (!active) return;
    store.set(`pp:closed:${active.id}`, `${store.get("pp:visit") ?? ""}|${Date.now()}`);
    track(active.id, "click", path);
    if (active.kind !== "newsletter") setActive(null);
  }, [active, path]);

  const reopen = useCallback(() => {
    if (!reminder) return;
    setActive(reminder);
    track(reminder.id, "impression", path);
  }, [reminder, path]);

  // The reminder steps aside while the opening section is on screen (it would sit on the hero's own
  // buttons, which already lead to the masterclass) and while the footer is (newsletter form, wordmark).
  const [stepAside, setStepAside] = useState(false);
  useEffect(() => {
    if (!reminder || active || typeof IntersectionObserver === "undefined") return;
    const targets = [document.querySelector("main > :not(script, style, link, template, noscript)"), document.querySelector("footer")].filter((t): t is Element => t !== null);
    if (!targets.length) return;
    const visible = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) { if (e.isIntersecting) visible.add(e.target); else visible.delete(e.target); }
      setStepAside(visible.size > 0);
    }, { rootMargin: "0px 0px -12% 0px" });
    targets.forEach((t) => io.observe(t));
    return () => { io.disconnect(); setStepAside(false); };
  }, [reminder, active, path]);

  if (active) return <PopupView popup={active} onClose={close} onCta={cta} />;
  // Not on the masterclass pages themselves, where the same event is already on screen.
  if (reminder && !path.startsWith("/masterclasses")) {
    const e = reminder.event;
    return (
      <button type="button" onClick={reopen} className="pp-reminder" data-hidden={stepAside || undefined} tabIndex={stepAside ? -1 : undefined} aria-hidden={stepAside || undefined} aria-label={`Registration open: ${reminder.heading}. Show details`}>
        <span className="pp-reminder-eyebrow">Registration open</span>
        <span className="pp-reminder-title">{reminder.heading}</span>
        {e && <span className="pp-reminder-meta">{[e.dateLabel.replace(/ at .*/, ""), e.priceLabel].join(" · ")}</span>}
      </button>
    );
  }
  return null;
}
