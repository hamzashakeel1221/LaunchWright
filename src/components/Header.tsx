"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Logo } from "./Logo";
import { site, whatsappLink, whatsappMessage } from "@/lib/site";
import { ArrowRight, WhatsApp } from "./Icons";

const links = [
  { href: "/services", label: "Services" },
  { href: "/projects", label: "Work" },
  { href: "/#process", label: "Process" },
  { href: "/#packages", label: "Pricing" },
  { href: "/reviews", label: "Reviews" },
  { href: "/contact", label: "Contact" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const listRef = useRef<HTMLUListElement>(null);
  const [bar, setBar] = useState<{ x: number; w: number; show: boolean }>({ x: 0, w: 0, show: false });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // Close the mobile menu after navigating (state adjusted during render, not in an effect).
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setOpen(false);
  }

  const isActive = useCallback(
    (href: string) => (href.startsWith("/#") ? false : pathname === href || pathname.startsWith(href + "/")),
    [pathname],
  );

  // "Limelight" indicator: a bar that slides to the hovered link and rests on the current page.
  const moveTo = useCallback((el: HTMLElement | null) => {
    const list = listRef.current;
    if (!list || !el) return setBar((b) => ({ ...b, show: false }));
    const a = el.getBoundingClientRect();
    const l = list.getBoundingClientRect();
    setBar({ x: a.left - l.left, w: a.width, show: true });
  }, []);
  const rest = useCallback(() => {
    const current = listRef.current?.querySelector<HTMLElement>("[aria-current='page']") ?? null;
    moveTo(current);
  }, [moveTo]);
  useEffect(() => {
    rest();
    window.addEventListener("resize", rest);
    return () => window.removeEventListener("resize", rest);
  }, [rest, pathname]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-300 ${scrolled || open ? "border-b border-rule bg-white/85 shadow-[0_1px_12px_rgba(11,19,36,.05)] backdrop-blur-md" : "border-b border-transparent"}`}
      >
        <nav aria-label="Main" className="wrap flex h-[4.25rem] items-center justify-between gap-6">
          <Link href="/" aria-label={`${site.name} home`} onClick={() => setOpen(false)} className="rounded-lg">
            <Logo />
          </Link>

          <ul ref={listRef} onMouseLeave={rest} className="relative hidden items-center lg:flex">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={isActive(l.href) ? "page" : undefined}
                  onMouseEnter={(e) => moveTo(e.currentTarget)}
                  onFocus={(e) => moveTo(e.currentTarget)}
                  className={`block px-3.5 py-2 text-[0.93rem] font-medium transition-colors ${isActive(l.href) ? "text-coal" : "text-graphite hover:text-coal"}`}
                >
                  {l.label}
                </Link>
              </li>
            ))}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-[0.2rem] left-0 h-[3px] rounded-full bg-signal transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(.2,.7,.2,1)]"
              style={{ width: bar.w - 28, transform: `translateX(${bar.x + 14}px)`, opacity: bar.show ? 1 : 0 }}
            />
          </ul>

          <div className="flex items-center gap-2">
            <a
              href={whatsappLink(whatsappMessage)}
              target="_blank"
              rel="noopener"
              className="hidden items-center gap-2 px-2 text-[0.85rem] font-medium text-graphite transition hover:text-coal xl:flex"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#1f9e57] opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#1f9e57]" />
              </span>
              Replies within 24h
            </a>
            <Link href="/contact" className="btn-primary hidden !px-5 !py-2.5 text-sm sm:inline-flex">
              Get a free quote <ArrowRight />
            </Link>
            <button
              type="button"
              className="relative grid h-11 w-11 cursor-pointer place-items-center rounded-xl border border-rule bg-white text-coal transition hover:bg-paper-2 lg:hidden"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((o) => !o)}
            >
              <span
                className={`absolute h-[2px] w-[1.1rem] rounded bg-current transition duration-300 ${open ? "rotate-45" : "-translate-y-[4px]"}`}
              />
              <span
                className={`absolute h-[2px] w-[1.1rem] rounded bg-current transition duration-300 ${open ? "-rotate-45" : "translate-y-[4px]"}`}
              />
            </button>
          </div>
        </nav>
      </header>

      {open && (
        <div
          id="mobile-menu"
          className="animate-slide-down fixed inset-0 z-40 flex flex-col overflow-y-auto bg-paper px-5 pt-24 pb-10 lg:hidden"
        >
          <p className="eyebrow">Menu</p>
          <ul className="flex flex-col border-t border-rule">
            {links.map((l, i) => (
              <li key={l.href} className="border-b border-rule">
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="flex items-baseline gap-4 py-4 font-grotesk text-[1.6rem] leading-none font-bold tracking-[-0.02em] text-coal"
                  style={{ animation: `fade-up .5s ${i * 45}ms cubic-bezier(.2,.7,.2,1) both` }}
                >
                  <span className="mono text-xs font-normal tracking-normal text-graphite">0{i + 1}</span>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-auto grid gap-3 pt-10">
            <Link href="/contact" onClick={() => setOpen(false)} className="btn-primary h-14 w-full text-base">
              Get a free quote <ArrowRight />
            </Link>
            <a
              href={whatsappLink(whatsappMessage)}
              target="_blank"
              rel="noopener"
              className="btn-wa h-14 w-full text-base"
            >
              <WhatsApp className="h-5 w-5" /> {site.phoneDisplay}
            </a>
          </div>
        </div>
      )}
    </>
  );
}
