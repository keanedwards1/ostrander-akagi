"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { Arrow } from "@/components/ui";
import { nav, site } from "@/content/site";

const OVER_HERO = (path: string) => path === "/" || /^\/work\/[^/]+\/?$/.test(path);

export function Header() {
  const pathname = usePathname() ?? "/";
  const overHero = OVER_HERO(pathname);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const menuId = useId();

  // Solid after a little scroll; tuck away while reading down, return on scroll up.
  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;
    const update = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      const goingDown = y > lastY + 4;
      const goingUp = y < lastY - 4;
      const focusInside = headerRef.current?.contains(document.activeElement);
      if (goingDown && y > 520 && !focusInside) setHidden(true);
      else if (goingUp || y < 520) setHidden(false);
      lastY = y;
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const close = useCallback((restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) requestAnimationFrame(() => toggleRef.current?.focus());
  }, []);

  // Close on navigation (adjusting state during render, per React's guidance,
  // rather than in an effect)
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  // Modal behaviour: lock scroll, make the page behind inert, Escape closes.
  useEffect(() => {
    const outside = Array.from(document.querySelectorAll<HTMLElement>("[data-inert-when-menu]"));
    if (!open) {
      outside.forEach((el) => (el.inert = false));
      document.documentElement.style.removeProperty("overflow");
      return;
    }
    outside.forEach((el) => (el.inert = true));
    document.documentElement.style.overflow = "hidden";
    const first = panelRef.current?.querySelector<HTMLElement>("a, button");
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      outside.forEach((el) => (el.inert = false));
      document.documentElement.style.removeProperty("overflow");
    };
  }, [open, close]);

  // Keep focus inside header + panel while open (logo, toggle and links stay reachable).
  const onPanelKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "Tab" || !headerRef.current) return;
    const focusables = Array.from(
      headerRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
    ).filter((el) => el.offsetParent !== null && !el.closest("[inert]"));
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const transparent = overHero && !scrolled && !open;
  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header
      ref={headerRef}
      data-site-header
      onKeyDown={open ? onPanelKeyDown : undefined}
      onFocus={() => setHidden(false)}
      className={[
        "fixed inset-x-0 top-0 z-50 transition-[transform,background-color,color,border-color] duration-500 ease-[var(--ease-drafting)]",
        hidden && !open ? "-translate-y-full" : "translate-y-0",
        transparent
          ? "on-dark border-b border-transparent bg-transparent text-vellum"
          : open
            ? "border-b border-rule bg-vellum text-ink"
            : "border-b border-rule bg-vellum/95 text-ink backdrop-blur-md supports-[backdrop-filter]:bg-vellum/85",
      ].join(" ")}
    >
      <div className="shell flex h-[var(--header-h)] items-center justify-between gap-6">
        <Link
          href="/"
          className="-ml-1 flex items-center rounded-sm p-1"
          aria-label={`${site.name} — home`}
          aria-current={pathname === "/" ? "page" : undefined}
        >
          <Logo className="h-9 w-auto md:h-10" />
        </Link>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-9">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="link-draw text-[0.9375rem] font-[450] tracking-[-0.005em]"
                  aria-current={isCurrent(item.href) ? "page" : undefined}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href={site.cta.href}
            className={`btn btn-sm hidden min-[360px]:inline-flex max-md:min-h-10 max-md:px-3 max-md:text-[0.8125rem] ${transparent ? "btn-vellum" : "btn-ink"} ${open ? "max-lg:!hidden" : ""}`}
          >
            {site.cta.label}
            <Arrow className="hidden size-3.5 sm:block" />
          </Link>
          <button
            ref={toggleRef}
            type="button"
            className="-mr-2 flex min-h-11 min-w-11 items-center gap-3 px-2 lg:hidden"
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => (open ? close() : setOpen(true))}
          >
            <span className="label max-[419px]:sr-only">{open ? "Close" : "Menu"}</span>
            <span aria-hidden="true" className="relative block h-3 w-6">
              <span
                className={`absolute left-0 block h-px w-6 bg-current transition-transform duration-300 ${open ? "top-1.5 rotate-45" : "top-0"}`}
              />
              <span
                className={`absolute left-0 block h-px w-6 bg-current transition-transform duration-300 ${open ? "top-1.5 -rotate-45" : "top-3"}`}
              />
            </span>
          </button>
        </div>
      </div>

      {/* Mobile / tablet menu: a full-screen sheet drawn like a drawing index */}
      <div
        ref={panelRef}
        id={menuId}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        inert={!open}
        className={[
          // The header's translate/backdrop-filter make it the containing block for fixed children,
          // so size the sheet explicitly from the viewport instead of using bottom-0.
          "fixed inset-x-0 top-[var(--header-h)] h-[calc(100dvh-var(--header-h))] overflow-y-auto overscroll-contain bg-vellum text-ink lg:hidden",
          "transition-[opacity,clip-path] duration-500 ease-[var(--ease-drafting)]",
          open ? "visible opacity-100 [clip-path:inset(0_0_0_0)]" : "invisible opacity-0 [clip-path:inset(0_0_100%_0)]",
        ].join(" ")}
      >
        <div className="shell flex min-h-full flex-col pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-6">
          <p className="label text-graphite" aria-hidden="true">
            Sheet index
          </p>
          <nav aria-label="Mobile" className="mt-3">
            <ul className="border-t border-rule-strong">
              {[{ label: "Home", href: "/" }, ...nav].map((item, i) => (
                <li
                  key={item.href}
                  className="border-b border-rule transition-[opacity,transform] duration-500"
                  style={{
                    transitionDelay: open ? `${80 + i * 50}ms` : "0ms",
                    opacity: open ? 1 : 0,
                    transform: open ? "none" : "translateY(10px)",
                  }}
                >
                  <Link
                    href={item.href}
                    className="group flex items-baseline gap-5 py-4"
                    aria-current={(item.href === "/" ? pathname === "/" : isCurrent(item.href)) ? "page" : undefined}
                  >
                    <span className="label w-8 text-graphite tabular" aria-hidden="true">
                      {String(i).padStart(2, "0")}
                    </span>
                    <span className="heading text-[clamp(2.25rem,8vw,3.25rem)] leading-none group-aria-[current=page]:text-bay">
                      {item.label}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-auto pt-10">
            <Link href={site.cta.href} className="btn btn-ink w-full justify-between">
              {site.cta.label}
              <Arrow />
            </Link>
            <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 text-small">
              <div>
                <dt className="label text-graphite">Call</dt>
                <dd className="mt-1">
                  <a href={site.phone.href} className="link-draw">
                    {site.phone.display}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="label text-graphite">Write</dt>
                <dd className="mt-1 break-words">
                  <a href={`mailto:${site.email}`} className="link-draw">
                    {site.email.replace("@", "@\u200B")}
                  </a>
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="label text-graphite">Studio</dt>
                <dd className="mt-1">
                  {site.address.street}, {site.address.locality}, {site.address.region} {site.address.postalCode}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </header>
  );
}
