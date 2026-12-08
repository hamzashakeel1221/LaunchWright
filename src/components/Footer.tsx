import Link from "next/link";
import { LogoMark } from "./Logo";
import { site, whatsappLink, whatsappMessage } from "@/lib/site";
import { servicesData } from "@/lib/services";
import { ArrowUpRight, Facebook, Instagram } from "./Icons";

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-coal text-paper/70">
      <div className="wrap grid gap-12 pt-20 pb-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
        <div>
          <LogoMark dark className="h-11 w-11" />
          <p className="mt-6 max-w-xs text-[0.95rem] leading-relaxed">
            Website design &amp; development for small businesses. Designed, built, tested and launched by one
            accountable studio.
          </p>
        </div>
        <nav aria-label="Services">
          <h2 className="mb-5 mono !font-mono text-[0.72rem] !font-medium tracking-[0.14em] !text-paper/45 uppercase">
            Services
          </h2>
          <ul className="space-y-2.5 text-[0.95rem]">
            {servicesData.map((s) => (
              <li key={s.slug}>
                <Link href={`/services/${s.slug}`} className="transition hover:text-paper">
                  {s.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Company">
          <h2 className="mb-5 mono !font-mono text-[0.72rem] !font-medium tracking-[0.14em] !text-paper/45 uppercase">
            Studio
          </h2>
          <ul className="space-y-2.5 text-[0.95rem]">
            <li>
              <Link href="/#process" className="transition hover:text-paper">
                How it works
              </Link>
            </li>
            <li>
              <Link href="/#packages" className="transition hover:text-paper">
                Pricing
              </Link>
            </li>
            <li>
              <Link href="/projects" className="transition hover:text-paper">
                Our work
              </Link>
            </li>
            <li>
              <Link href="/reviews" className="transition hover:text-paper">
                Reviews
              </Link>
            </li>
            <li>
              <Link href="/#faq" className="transition hover:text-paper">
                FAQ
              </Link>
            </li>
            <li>
              <Link href="/contact" className="transition hover:text-paper">
                Contact
              </Link>
            </li>
          </ul>
        </nav>
        <div>
          <h2 className="mb-5 mono !font-mono text-[0.72rem] !font-medium tracking-[0.14em] !text-paper/45 uppercase">
            Talk to us
          </h2>
          <ul className="space-y-2.5 text-[0.95rem]">
            <li>
              <a
                href={whatsappLink(whatsappMessage)}
                target="_blank"
                rel="noopener"
                className="group inline-flex items-center gap-1.5 transition hover:text-paper"
              >
                WhatsApp {site.phoneDisplay}{" "}
                <ArrowUpRight className="h-3.5 w-3.5 opacity-50 transition group-hover:opacity-100" />
              </a>
            </li>
            <li>
              <a href={`tel:${site.phoneE164}`} className="transition hover:text-paper">
                Call {site.phoneDisplay}
              </a>
            </li>
            <li>
              <a href={`mailto:${site.email}`} className="break-all transition hover:text-paper">
                {site.email}
              </a>
            </li>
          </ul>
          <div className="mt-6 flex gap-2.5">
            <a
              href={site.social.instagram}
              target="_blank"
              rel="noopener me"
              aria-label="WebDoorstep on Instagram"
              className="grid h-10 w-10 place-items-center rounded-full border border-paper/20 transition hover:border-signal hover:bg-signal hover:text-white"
            >
              <Instagram className="h-[1.1rem] w-[1.1rem]" />
            </a>
            <a
              href={site.social.facebook}
              target="_blank"
              rel="noopener me"
              aria-label="WebDoorstep on Facebook"
              className="grid h-10 w-10 place-items-center rounded-full border border-paper/20 transition hover:border-signal hover:bg-signal hover:text-white"
            >
              <Facebook className="h-[1.1rem] w-[1.1rem]" />
            </a>
          </div>
        </div>
      </div>

      {/* Oversized wordmark */}
      <div className="wrap" aria-hidden="true">
        <p className="pb-2 font-grotesk text-[min(12.5rem,calc((100vw-2.5rem)/6.7))] leading-[0.85] font-bold tracking-[-0.065em] whitespace-nowrap text-paper select-none">
          WebDoorstep<span className="text-signal">.</span>
        </p>
      </div>

      <div className="border-t border-paper/10">
        <div className="wrap flex flex-wrap items-center justify-between gap-3 pt-6 pb-28 mono text-[0.75rem] md:pr-24 md:pb-8">
          <span>
            © {new Date().getFullYear()} {site.name}. Working with businesses worldwide.
          </span>
          <span className="flex items-center gap-5">
            <Link href="/privacy" className="transition hover:text-paper">
              Privacy
            </Link>
            <Link href="/terms" className="transition hover:text-paper">
              Terms
            </Link>
            <Link href="/admin" rel="nofollow" className="transition hover:text-paper">
              Admin
            </Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
