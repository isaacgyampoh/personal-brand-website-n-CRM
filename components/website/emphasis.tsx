import { Fragment } from "react";

/** Renders plain text, turning *word* into <em>word</em>. Never renders HTML. */
export function Emphasis({ text }: { text: string }) {
  const parts = text.split(/(\*[^*]+\*)/g);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith("*") && p.endsWith("*") && p.length > 2 ? <em key={i}>{p.slice(1, -1)}</em> : <Fragment key={i}>{p}</Fragment>,
      )}
    </>
  );
}

/**
 * Like <Emphasis>, but each word sits in its own mask so it can rise into place (hero statement).
 * Spaces stay real text, so the line wraps and reads exactly as before.
 */
export function RisingWords({ text }: { text: string }) {
  let i = 0;
  const words = (t: string) => t.split(/(\s+)/).map((w, k) =>
    /^\s+$/.test(w) || !w ? <Fragment key={k}>{w}</Fragment> : <span key={k} className="hw"><span style={{ ["--i" as string]: i++ }}>{w}</span></span>);
  return (
    <>
      {text.split(/(\*[^*]+\*)/g).map((p, k) =>
        p.startsWith("*") && p.endsWith("*") && p.length > 2 ? <em key={k}>{words(p.slice(1, -1))}</em> : <Fragment key={k}>{words(p)}</Fragment>,
      )}
    </>
  );
}

/** Splits text into paragraphs on blank lines. */
export function Paragraphs({ text, className }: { text: string; className?: string }) {
  return (
    <div className={className}>
      {text
        .split(/\n{2,}/)
        .filter((p) => p.trim())
        .map((p, i) => (
          <p key={i}>
            {p.split("\n").map((line, j, arr) => (
              <Fragment key={j}>
                {line}
                {j < arr.length - 1 && <br />}
              </Fragment>
            ))}
          </p>
        ))}
    </div>
  );
}
