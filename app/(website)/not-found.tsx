import Link from "next/link";

export default function NotFound() {
  return (
    <section className="site-container ed-grid gap-y-10 pb-28 pt-[clamp(3rem,8vw,8rem)]">
      <p className="marker col-span-12"><b>(404)</b><span>Page not found</span></p>
      <h1 className="t-giant col-span-12">Off the <em>page</em></h1>
      <div className="col-span-12 md:col-span-6 md:col-start-7">
        <p className="lede">The page you were looking for has moved or no longer exists.</p>
        <div className="mt-8 flex flex-wrap items-center gap-6">
          <Link href="/" className="btn btn-primary">Back to the homepage</Link>
          <Link href="/masterclasses" className="link-u">Masterclasses</Link>
          <Link href="/contact" className="link-u">Contact</Link>
        </div>
      </div>
    </section>
  );
}
