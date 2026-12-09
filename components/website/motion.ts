/**
 * Scroll reveals and count-ups for the public site (works in every browser, including iPhone Safari).
 *
 * Rules that keep it safe:
 * - Nothing is hidden by CSS alone. Only this script hides an element, and only one that is still
 *   below the first screen, which it then reveals as it comes into view. Without JavaScript, with
 *   "reduce motion", or for anything already on screen, content is simply shown: no flash, and the
 *   page's largest paint is never held back.
 * - Text always ends fully opaque; the fade lasts under a second.
 * - Count-ups keep the element's width fixed (no layout shift) and end on the exact published text.
 *
 * Targets: `.rise` (fade + rise), `.zoom-in` (photo opens like a curtain and settles), `.draw` (wipes in
 * from the left), `[data-count]` (the number counts up to its value).
 */
const TARGETS = "main .rise, main .zoom-in, main .draw, main [data-count]";

export function startMotion(): () => void {
  if (typeof window === "undefined" || !("IntersectionObserver" in window)) return () => {};
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};

  const pending = new Set<HTMLElement>();
  const timers: number[] = [];
  const finish = (el: HTMLElement) => { el.classList.remove("rv", "rv-in"); el.style.removeProperty("--rv-d"); };

  const io = new IntersectionObserver((entries) => {
    const shown = entries.filter((e) => e.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left);
    shown.forEach((e, i) => {
      const el = e.target as HTMLElement;
      const delay = Math.min(i, 6) * 90; // elements arriving together follow one another
      io.unobserve(el); pending.delete(el);
      if (el.classList.contains("rv")) {
        el.style.setProperty("--rv-d", `${delay}ms`);
        el.classList.add("rv-in");
        // Hand back to the normal styles afterwards (hover effects etc.).
        timers.push(window.setTimeout(() => finish(el), delay + 1700));
      }
      if (el.dataset.count !== undefined) countUp(el, delay, timers);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0 });

  const fold = window.innerHeight * 0.92;
  document.querySelectorAll<HTMLElement>(TARGETS).forEach((el) => {
    if (el.getBoundingClientRect().top < fold) return; // already on screen: leave it alone
    if (!el.matches("[data-count]") || el.matches(".rise, .zoom-in, .draw")) el.classList.add("rv");
    pending.add(el);
    io.observe(el);
  });

  return () => {
    io.disconnect();
    timers.forEach((t) => window.clearTimeout(t));
    pending.forEach(finish); // never leave anything hidden (e.g. when leaving the page)
  };
}

/** Counts the first number in the element's text up from zero, keeping its format ("28.7k+", "2,000+", "No. 23"). */
function countUp(el: HTMLElement, delay: number, timers: number[]) {
  const text = el.textContent ?? "";
  const m = text.match(/\d[\d,]*(?:\.\d+)?/);
  if (!m || m.index === undefined) return;
  const raw = m[0];
  const target = parseFloat(raw.replace(/,/g, ""));
  if (!Number.isFinite(target) || target < 10) return; // "No. 1" is not worth counting
  const decimals = (raw.split(".")[1] ?? "").length;
  const commas = raw.includes(",");
  const before = text.slice(0, m.index);
  const after = text.slice(m.index + raw.length);
  const format = (v: number) => {
    const s = v.toFixed(decimals);
    return commas ? Number(s).toLocaleString("en-GB", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) : s;
  };

  // Fix the box at its final width so nothing around it moves.
  const width = el.getBoundingClientRect().width;
  if (getComputedStyle(el).display === "inline") el.style.display = "inline-block";
  el.style.minWidth = `${width}px`;
  el.style.fontVariantNumeric = "tabular-nums";
  const duration = 1400;
  let start = 0;
  const step = (t: number) => {
    if (!start) start = t;
    const p = Math.min(1, (t - start) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    if (p < 1) { el.textContent = `${before}${format(target * eased)}${after}`; requestAnimationFrame(step); }
    else { el.textContent = text; el.style.removeProperty("min-width"); el.style.removeProperty("font-variant-numeric"); }
  };
  el.textContent = `${before}${format(0)}${after}`;
  timers.push(window.setTimeout(() => requestAnimationFrame(step), delay + 150));
}
