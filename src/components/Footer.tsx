import Link from "next/link";
import { LogoMark } from "./Logo";
import { site, whatsappLink, whatsappMessage } from "@/lib/site";
import { servicesData } from "@/lib/services";
import { Facebook, Instagram, Mail, Phone, WhatsApp } from "./Icons";

const heading = "mb-4 !font-sans text-sm !font-semibold !tracking-normal !text-white";

export function Footer() {
  return (
    <footer className="bg-coal text-slate-300">
      <div className="wrap grid gap-12 pt-16 pb-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
        <div>
          <Link href="/" className="inline-flex items-center gap-2.5 font-grotesk text-xl font-bold text-white">
            <LogoMark dark className="h-9 w-9" /> WebDoorstep
          </Link>
          <p className="mt-5 max-w-xs text-[0.95rem] leading-relaxed text-slate-400">
            Website design and development for small businesses. Designed, built, tested and launched by one accountable
            studio.
          </p>
          <div className="mt-6 flex gap-2.5">
            <a
              href={site.social.instagram}
              target="_blank"
              rel="noopener me"
              aria-label="WebDoorstep on Instagram"
              className="grid h-10 w-10 place-items-center rounded-lg bg-white/[.06] text-slate-300 transition hover:bg-signal hover:text-white"
            >
              <Instagram className="h-[1.1rem] w-[1.1rem]" />
            </a>
            <a
              href={site.social.facebook}
              target="_blank"
              rel="noopener me"
              aria-label="WebDoorstep on Facebook"
              className="grid h-10 w-10 place-items-center rounded-lg bg-white/[.06] text-slate-300 transition hover:bg-signal hover:text-white"
            >
              <Facebook className="h-[1.1rem] w-[1.1rem]" />
            </a>
          </div>
        </div>
        <nav aria-label="Services">
          <h2 className={heading}>Services</h2>
          <ul className="space-y-2.5 text-[0.93rem]">
            {servicesData.map((s) => (
              <li key={s.slug}>
                <Link href={`/services/${s.slug}`} className="transition hover:text-white">
                  {s.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Company">
          <h2 className={heading}>Company</h2>
          <ul className="space-y-2.5 text-[0.93rem]">
            <li>
              <Link href="/#process" className="transition hover:text-white">
                How it works
              </Link>
            </li>
            <li>
              <Link href="/#packages" className="transition hover:text-white">
                Pricing
              </Link>
            </li>
            <li>
              <Link href="/projects" className="transition hover:text-white">
                Our work
              </Link>
            </li>
            <li>
              <Link href="/reviews" className="transition hover:text-white">
                Reviews
              </Link>
            </li>
            <li>
              <Link href="/#faq" className="transition hover:text-white">
                FAQ
              </Link>
            </li>
            <li>
              <Link href="/contact" className="transition hover:text-white">
                Contact
              </Link>
            </li>
          </ul>
        </nav>
        <div>
          <h2 className={heading}>Get in touch</h2>
          <ul className="space-y-3 text-[0.93rem]">
            <li>
              <a
                href={whatsappLink(whatsappMessage)}
                target="_blank"
                rel="noopener"
                className="flex items-center gap-2.5 transition hover:text-white"
              >
                <WhatsApp className="h-4 w-4 text-[#25D366]" /> {site.phoneDisplay}
              </a>
            </li>
            <li>
              <a href={`tel:${site.phoneE164}`} className="flex items-center gap-2.5 transition hover:text-white">
                <Phone className="h-4 w-4 text-signal" /> {site.phoneDisplay}
              </a>
            </li>
            <li>
              <a
                href={`mailto:${site.email}`}
                className="flex items-center gap-2.5 break-all transition hover:text-white"
              >
                <Mail className="h-4 w-4 flex-none text-signal" /> {site.email}
              </a>
            </li>
          </ul>
          <p className="mt-5 text-sm text-slate-400">We work with businesses in every country and time zone.</p>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="wrap flex flex-wrap items-center justify-between gap-3 pt-6 pb-28 text-[0.82rem] text-slate-400 md:pr-24 md:pb-8">
          <span>
            © {new Date().getFullYear()} {site.name}. All rights reserved.
          </span>
          <span className="flex items-center gap-5">
            <Link href="/privacy" className="transition hover:text-white">
              Privacy
            </Link>
            <Link href="/terms" className="transition hover:text-white">
              Terms
            </Link>
            <Link href="/admin" rel="nofollow" className="transition hover:text-white">
              Admin
            </Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
