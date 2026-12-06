import { Emphasis } from "./emphasis";

/**
 * Inner-page opener: a typographic masthead — section label in the marker
 * column, a large title, and the introduction set in the right-hand columns.
 * No repeated photo banner: photography is placed where it tells the story.
 */
export function PageHeader({ eyebrow, title, intro, children, aside }: { eyebrow?: string; title: string; intro?: string; children?: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <header className="site-container ed-grid gap-y-8 pb-14 pt-[clamp(2.5rem,7vw,7rem)] md:pb-20">
      {eyebrow && <p className="marker hero-in col-span-12"><span>{eyebrow}</span></p>}
      <h1 className="display-xl hero-in col-span-12 lg:col-span-11"><Emphasis text={title} /></h1>
      {(intro || children) && (
        <div className="col-span-12 md:col-span-8 md:col-start-5 lg:col-span-6 lg:col-start-7">
          {intro && <p className="lede">{intro}</p>}
          {children && <div className="mt-8 flex flex-wrap gap-3">{children}</div>}
        </div>
      )}
      {aside && <div className="col-span-12">{aside}</div>}
    </header>
  );
}

export function EmptyState({ title, body, children }: { title: string; body?: string; children?: React.ReactNode }) {
  return (
    <div className="site-container ed-grid pb-28">
      <div className="col-span-12 border-t border-[var(--line)] pt-8 md:col-span-8 md:col-start-5 lg:col-span-6 lg:col-start-7">
        <p className="display-sm">{title}</p>
        {body && <p className="mt-3 text-[var(--muted-ink)]">{body}</p>}
        {children && <div className="mt-6">{children}</div>}
      </div>
    </div>
  );
}
