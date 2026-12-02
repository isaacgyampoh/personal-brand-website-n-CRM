import { getPublicSettings } from "@/lib/cache";
import { srcSetsFor } from "@/features/media/application/srcset";
import { PhotoBanner } from "./blocks-static";
import { Emphasis } from "./emphasis";

/**
 * Inner-page opener: a full-width photo banner with a centred title (photo from
 * Studio → Business profile → Page banner photo, else the profile photo).
 */
export async function PageHeader({ eyebrow, title, intro, children }: { eyebrow?: string; title: string; intro?: string; children?: React.ReactNode }) {
  const s = await getPublicSettings();
  const image = s.brand.bannerUrl || s.brand.portraitUrl;
  if (image) {
    const srcSet = (await srcSetsFor([image]).catch(() => ({} as Record<string, string>)))[image];
    return <PhotoBanner image={image} srcSet={srcSet} eyebrow={eyebrow} title={title} intro={intro}>{children && <div className="mt-8 flex flex-wrap justify-center gap-3">{children}</div>}</PhotoBanner>;
  }
  return (
    <header className="site-container pb-14 pt-10 text-center md:pb-20 md:pt-16">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h1 className="display-lg mt-4"><Emphasis text={title} /></h1>
      {intro && <p className="lede mx-auto mt-6 max-w-2xl">{intro}</p>}
      {children}
    </header>
  );
}

export function EmptyState({ title, body, children }: { title: string; body?: string; children?: React.ReactNode }) {
  return (
    <div className="site-container pb-28">
      <div className="max-w-xl border-l-2 border-[var(--brand-accent)] py-2 pl-6">
        <p className="display-sm">{title}</p>
        {body && <p className="mt-3 text-[var(--muted-ink)]">{body}</p>}
        {children && <div className="mt-6">{children}</div>}
      </div>
    </div>
  );
}
