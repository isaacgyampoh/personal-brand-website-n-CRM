"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type LinkItem = { label: string; href: string };

type Props = {
  brandName: string;
  logoUrl: string;
  logoText: string;
  /** Professional title shown at the top left (Studio → Business profile). */
  title?: string;
  links: LinkItem[];
  /** Header button (Studio → Website → Navigation). Shown as the fixed booking button; empty label = none. */
  cta: LinkItem;
  social?: { label: string; href: string }[];
  email?: string;
};

/**
 * Editorial header: professional title · name · key links + Menu. Transparent
 * with white type over sections marked data-header-tone="dark", solid paper
 * elsewhere. The menu is a full-screen, numbered index (accessible dialog).
 */
export function SiteHeader(props: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [solid, setSolid] = useState(false);
  const [fabHidden, setFabHidden] = useState(true);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => setOpen(false), [pathname]);

  // Header tone follows the section underneath it; the booking button rests while the footer is in view.
  useEffect(() => {
    const update = () => {
      const probe = 38;
      const over = Array.from(document.querySelectorAll<HTMLElement>("[data-header-tone='dark'], .tone-ink, .on-dark")).some((el) => {
        const r = el.getBoundingClientRect();
        return r.top <= probe && r.bottom > probe;
      });
      setDark(over);
      setSolid(window.scrollY > 8);
      const foot = document.querySelector("footer");
      const footTop = foot ? foot.getBoundingClientRect().top : Infinity;
      setFabHidden(window.scrollY < 240 || footTop < window.innerHeight - 40);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => { window.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    const t = setTimeout(() => panelRef.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus(), 20);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); toggleRef.current?.focus(); }
      if (e.key === "Tab" && panelRef.current) {
        const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>("a[href],button"));
        const first = items[0], last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => { clearTimeout(t); html.style.overflow = prev; document.removeEventListener("keydown", onKey); };
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : !href.includes("#") && pathname.startsWith(href));
  const mark = props.logoText || props.brandName;
  // Small screens: first and last name only ("Esther Adwoa Gyanwah Karikari" → "Esther Karikari").
  const words = mark.trim().split(/\s+/);
  const short = words.length > 2 ? `${words[0]} ${words[words.length - 1]}` : mark;
  const quick = props.links.filter((l) => l.href !== "/" && !l.href.includes("#")).slice(0, 3);
  const close = () => { setOpen(false); toggleRef.current?.focus(); };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-[background-color,color,box-shadow] duration-500 ${dark ? "text-white" : "text-[var(--ink)]"} ${!solid ? "bg-transparent" : dark ? "bg-[var(--deep)] shadow-[0_1px_0_color-mix(in_oklab,#fff_14%,transparent)]" : "bg-[var(--paper)] shadow-[0_1px_0_var(--line)]"}`}
        data-tone={dark ? "dark" : "light"}
      >
        <div className="site-container grid h-[var(--header-h)] grid-cols-[1fr_auto] items-center gap-4 lg:grid-cols-[1fr_auto_1fr]">
          <p className="hidden max-w-[17rem] text-[0.7rem] leading-snug tracking-[0.04em] lg:block">{props.title}</p>

          <Link href="/" className="flex min-h-11 min-w-0 items-center lg:justify-center" aria-label={`${props.brandName} — home`}>
            {props.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={props.logoUrl} alt="" className="h-9 w-auto" />
            ) : (
              <>
                <span className="truncate font-display text-[0.95rem] uppercase tracking-[0.14em] sm:hidden">{short}</span>
                <span className="hidden truncate font-display uppercase tracking-[0.14em] sm:inline sm:text-[1.02rem]">{mark}</span>
              </>
            )}
          </Link>

          <div className="flex items-center justify-end gap-6">
            <nav aria-label="Main" className="hidden 2xl:block">
              <ul className="flex items-center gap-6">
                {quick.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} aria-current={isActive(l.href) ? "page" : undefined}
                      className={`link-u text-[0.86rem] ${isActive(l.href) ? "" : "[background-size:0%_1px] hover:[background-size:100%_1px]"}`}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            {props.cta.label && props.cta.href && (
              <Link href={props.cta.href} className="head-cta hidden whitespace-nowrap xl:inline-flex">{props.cta.label}</Link>
            )}
            <button
              ref={toggleRef}
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="site-menu"
              className="group inline-flex min-h-11 items-center gap-3 text-[0.86rem]"
            >
              <span>Menu</span>
              <span aria-hidden className="relative block h-2.5 w-7">
                <span className="absolute inset-x-0 top-0 h-px bg-current transition-transform duration-500 group-hover:translate-x-1" />
                <span className="absolute inset-x-0 bottom-0 h-px bg-current transition-transform duration-500 group-hover:-translate-x-1" />
              </span>
            </button>
          </div>
        </div>
      </header>

      <div id="site-menu" ref={panelRef} role="dialog" aria-modal="true" aria-label="Menu" hidden={!open} className="menu-panel">
        <div className="site-container flex min-h-full flex-col">
          <div className="flex h-[var(--header-h)] items-center justify-between">
            <Link href="/" onClick={() => setOpen(false)} className="font-display text-[0.95rem] uppercase tracking-[0.14em] sm:text-[1.02rem]"><span className="sm:hidden">{short}</span><span className="hidden sm:inline">{mark}</span></Link>
            <button type="button" onClick={close} data-autofocus className="group inline-flex min-h-11 items-center gap-3 text-[0.86rem]">
              <span>Close</span>
              <span aria-hidden className="relative block size-5">
                <span className="absolute left-0 top-1/2 h-px w-5 rotate-45 bg-current" />
                <span className="absolute left-0 top-1/2 h-px w-5 -rotate-45 bg-current" />
              </span>
            </button>
          </div>
          <div className="ed-grid flex-1 gap-y-12 py-10 md:py-14">
            <nav aria-label="Site" className="col-span-12 lg:col-span-7">
              <ol className="menu-stagger">
                {props.links.map((l, i) => (
                  <li key={l.href} className="border-b border-[var(--line)]">
                    <Link href={l.href} onClick={() => setOpen(false)} aria-current={isActive(l.href) ? "page" : undefined} className="menu-link py-3 md:py-4">
                      <small aria-hidden>{String(i + 1).padStart(2, "0")}</small>{l.label}
                    </Link>
                  </li>
                ))}
              </ol>
            </nav>
            <div className="col-span-12 flex flex-col gap-10 lg:col-span-4 lg:col-start-9 lg:justify-end">
              {props.title && <p className="font-display text-2xl leading-snug">{props.title}</p>}
              {props.email && (
                <div><p className="t-label">Email</p><a href={`mailto:${props.email}`} className="link-u mt-2 inline-block">{props.email}</a></div>
              )}
              {!!props.social?.length && (
                <div>
                  <p className="t-label">Follow</p>
                  <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
                    {props.social.map((s) => <li key={s.href}><a href={s.href} target="_blank" rel="noopener noreferrer me" className="link-u">{s.label}</a></li>)}
                  </ul>
                </div>
              )}
              {props.cta.label && props.cta.href && <Link href={props.cta.href} onClick={() => setOpen(false)} className="btn btn-accent self-start">{props.cta.label}</Link>}
            </div>
          </div>
        </div>
      </div>

      {props.cta.label && props.cta.href && !open && (
        <Link href={props.cta.href} className="book-fab" data-hidden={fabHidden} tabIndex={fabHidden ? -1 : undefined} aria-hidden={fabHidden || undefined}>
          {props.cta.label}
        </Link>
      )}
    </>
  );
}
