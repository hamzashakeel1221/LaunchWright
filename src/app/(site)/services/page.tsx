import Link from "next/link";
import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { JsonLd } from "@/components/JsonLd";
import { ServiceIcon } from "@/components/ServiceIcon";
import { ArrowRight } from "@/components/Icons";
import { servicesData } from "@/lib/services";
import { breadcrumbSchema, pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Website Design & Development Services",
  description:
    "Website design, development, e-commerce stores, redesigns, SEO-ready websites and maintenance for small businesses worldwide. One team for your whole website. Free quote.",
  path: "/services",
});

export default function ServicesPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
        ])}
      />
      <PageHero
        eyebrow="Services"
        title={
          <>
            Website services that <span className="serif-accent">grow your business</span>
          </>
        }
        lead="From your first website to an online store, a redesign or ongoing care: one team handles design, development, SEO and launch, for businesses anywhere in the world."
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Services", href: "/services" },
        ]}
      />
      <section className="pb-24 md:pb-32">
        <div className="wrap grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {servicesData.map((s, i) => (
            <Reveal key={s.slug} delay={(i % 3) * 90}>
              <Link href={`/services/${s.slug}`} className="group panel flex h-full lift flex-col p-7 sm:p-8">
                <span className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-graphite">{String(i + 1).padStart(2, "0")}</span>
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-signal/10 text-signal-ink transition group-hover:bg-signal group-hover:text-white">
                    <ServiceIcon icon={s.icon} className="h-6 w-6" />
                  </span>
                </span>
                <h2 className="mt-7 text-2xl font-bold">{s.name}</h2>
                <p className="mt-3 text-graphite">{s.short}</p>
                <ul className="mt-6 border-t border-rule text-sm">
                  {s.included.slice(0, 4).map((x) => (
                    <li key={x} className="flex items-center gap-2.5 border-b border-rule py-2.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-signal" />
                      {x}
                    </li>
                  ))}
                </ul>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-8 text-sm font-semibold text-coal transition-all group-hover:gap-2.5">
                  Learn more <ArrowRight />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
