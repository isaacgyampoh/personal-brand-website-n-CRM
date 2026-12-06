"use client";

import { useCallback, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

/**
 * Lets the phone's Back button (or gesture) close an open overlay — the menu or a pop-up —
 * instead of leaving the page, as visitors expect from apps.
 *
 * While `open` (and once the visitor has interacted with the page), one history entry is added.
 * Back removes it and calls `onClose`.
 * Closing any other way (× button, Escape) removes the entry again, so history stays clean.
 * `navigate(href)` follows a link from inside the overlay by REPLACING that entry, so Back from
 * the next page returns to where the visitor was, with no dead step in between.
 */
export function useBackToClose(open: boolean, onClose: () => void) {
  const router = useRouter();
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; });
  const pushed = useRef(false);

  useEffect(() => {
    if (!open || typeof window === "undefined") return;
    // Chrome skips history entries added before the visitor has interacted with the page, so a
    // pop-up that opened on its own would make one Back press skip the page as well. In that case
    // add nothing: Back behaves as normal. (Menu and reopened pop-ups always follow a tap.)
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    window.history.pushState({ ...window.history.state, __overlay: true }, "");
    pushed.current = true;
    const onPop = () => { pushed.current = false; close.current(); };
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("popstate", onPop);
      if (pushed.current) { pushed.current = false; window.history.back(); }
    };
  }, [open]);

  /** Click handler for links inside the overlay. Leaves new tabs and modified clicks alone. */
  const navigate = useCallback((e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (!href.startsWith("/") || e.currentTarget.target === "_blank") return;
    if (!pushed.current) { close.current(); return; } // no entry of ours to replace: an ordinary link
    e.preventDefault();
    pushed.current = false; // the overlay's entry is replaced by the destination
    router.replace(href);
    close.current();
  }, [router]);

  return navigate;
}
