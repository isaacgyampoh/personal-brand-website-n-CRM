"use client";

import Link from "next/link";

/** Public error boundary: no technical detail is shown to visitors. */
export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return (
    <section className="site-container ed-grid gap-y-10 pb-28 pt-[clamp(3rem,8vw,8rem)]">
      <p className="marker col-span-12"><span>Something went wrong</span></p>
      <h1 className="display-xl col-span-12">This page didn&apos;t load <em>properly</em></h1>
      <div className="col-span-12 md:col-span-6 md:col-start-7">
        <p className="lede">Please try again. If it keeps happening, send a message and it will be looked into.</p>
        <div className="mt-8 flex flex-wrap items-center gap-6">
          <button type="button" onClick={() => retry()} className="btn btn-primary">Try again</button>
          <Link href="/" className="link-u">Homepage</Link>
          <Link href="/contact" className="link-u">Contact</Link>
        </div>
      </div>
    </section>
  );
}
