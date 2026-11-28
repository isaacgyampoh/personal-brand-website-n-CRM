import type { Settings } from "@/features/settings/domain/schemas";

/**
 * Social-share image URL. Uploaded photos are stored as WebP, which LinkedIn's link
 * preview does not accept; /og/<key>.jpg serves the same picture as a 1200×630 JPEG.
 */
export function shareImage(url: string | undefined | null): string | undefined {
  if (!url) return undefined;
  const i = url.indexOf("/media/");
  if (i >= 0) return `/og/${url.slice(i + 7)}.jpg`;
  const m = /^https:\/\/media\.[^/]+\/(.+)$/.exec(url);
  return m ? `/og/${m[1]}.jpg` : url;
}

/** schema.org Person for the site owner (home and About pages). */
export function personJsonLd(s: Settings) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: s.profile.fullName || s.brand.name,
    alternateName: s.profile.fullName && s.profile.fullName !== s.brand.name ? s.brand.name : undefined,
    jobTitle: s.brand.professionalTitle || undefined,
    knowsAbout: s.profile.expertise ? s.profile.expertise.split("\n").map((x) => x.trim()).filter(Boolean) : undefined,
    description: s.brand.shortBio || s.brand.tagline || undefined,
    url: process.env.APP_URL,
    image: s.brand.portraitUrl ? new URL(shareImage(s.brand.portraitUrl)!, process.env.APP_URL).toString() : undefined,
    sameAs: Object.values(s.social).filter(Boolean),
  };
}
