/** A thin drawn arrow (text arrows such as ← → ↗ can render as emoji on phones). */
export function Arrow({ dir = "right", className = "size-4" }: { dir?: "left" | "right" | "up-right"; className?: string }) {
  const d = dir === "left" ? "M19 12H5M11 6l-6 6 6 6" : dir === "right" ? "M5 12h14M13 6l6 6-6 6" : "M7 17 17 7M8 7h9v9";
  return (
    <svg viewBox="0 0 24 24" className={`inline-block shrink-0 align-[-0.15em] ${className}`} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" aria-hidden focusable="false">
      <path d={d} />
    </svg>
  );
}
