import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { ServiceIcon } from "@/components/ServiceIcon";
import { ArrowRight, Check, WhatsApp } from "@/components/Icons";
import { getService, servicesData } from "@/lib/services";
import { breadcrumbSchema, faqSchema, pageMeta, serviceSchema } from "@/lib/seo";
import { site, whatsappLink } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return servicesData.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = getService((await params).slug);
  if (!s) return { title: "Service not found" };
  return pageMeta({
    title: s.metaTitle,
    description: s.metaDescription,
    path: `/services/${s.slug}`,
    keywords: [s.name.toLowerCase(), ...site.keywords],
  });
}

export default async function ServicePage({ params }: Props) {
  const s = getService((await params).slug);
  if (!s) notFound();
  const others = servicesData.filter((x) => x.slug !== s.slug);
  const path = `/services/${s.slug}`;

  return (
    <>
      <JsonLd
        data={[
          serviceSchema(s),
          faqSchema(s.faqs),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Services", path: "/services" },
            { name: s.name, path },
          ]),
        ]}
      />
      <PageHero
        eyebrow={s.name}
        title={s.h1}
        lead={s.intro}
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Services", href: "/services" },
          { name: s.name, href: path },
        ]}
      >
        <div className="animate-rise mt-9 flex flex-col gap-3 [animation-delay:240ms] sm:flex-row">
          <Link href="/contact" className="btn-primary h-14 px-8 text-base">
            Get a free quote <ArrowRight />
          </Link>
          <a
            href={whatsappLink(`Hi ${site.name}, I'm interested in ${s.name.toLowerCase()}.`)}
            target="_blank"
            rel="noopener"
            className="btn-outline h-14 px-7 text-base"
          >
            <WhatsApp className="h-5 w-5 text-[#1f9e57]" /> Ask on WhatsApp
          </a>
        </div>
      </PageHero>

      <section className="pb-20 md:pb-28">
        <div className="wrap">
          <Reveal className="max-w-2xl">
            <h2 className="display-md">Why choose WebDoorstep for {s.name.toLowerCase()}</h2>
          </Reveal>
          <div className="mt-12 grid border-t border-coal md:grid-cols-2">
            {s.points.map((p, i) => (
              <Reveal key={p.title} delay={(i % 2) * 90}>
                <div className={`h-full border-b border-rule py-8 md:px-8 ${i % 2 === 1 ? "md:border-l" : "md:pl-0"}`}>
                  <span className="mono text-xs text-signal-ink">0{i + 1}</span>
                  <h3 className="mt-3 text-[1.45rem] tracking-[-0.03em]">{p.title}</h3>
                  <p className="mt-2 text-graphite">{p.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-20 md:pb-28">
        <div className="wrap grid gap-5 lg:grid-cols-[1.2fr_.8fr]">
          <Reveal>
            <div className="h-full rounded-[2rem] bg-coal p-7 text-paper sm:p-10">
              <span className="grid h-14 w-14 place-items-center rounded-full bg-signal text-white">
                <ServiceIcon icon={s.icon} className="h-7 w-7" />
              </span>
              <h2 className="mt-6 text-3xl !text-paper">What&apos;s included</h2>
              <ul className="mt-6 grid gap-x-8 border-t border-paper/15 sm:grid-cols-2">
                {s.included.map((x) => (
                  <li key={x} className="flex gap-3 border-b border-paper/15 py-3.5">
                    <Check className="mt-1 h-4 w-4 flex-none text-signal" />
                    {x}
                  </li>
                ))}
                <li className="flex gap-3 py-3.5 sm:col-span-2">
                  <Check className="mt-1 h-4 w-4 flex-none text-signal" />
                  <span>
                    <strong className="text-signal">Plus 2 months of free maintenance</strong> with every new website.
                  </span>
                </li>
              </ul>
            </div>
          </Reveal>
          <Reveal delay={90}>
            <div className="h-full rounded-[2rem] border-[1.5px] border-coal p-7 sm:p-10">
              <h2 className="text-2xl font-bold">Perfect for</h2>
              <ul className="mt-6 space-y-3">
                {s.idealFor.map((x) => (
                  <li key={x} className="flex items-center gap-3">
                    <span className="h-2 w-2 flex-none rounded-[1px] bg-signal" />
                    {x}
                  </li>
                ))}
              </ul>
              <Link href="/contact" className="btn-primary mt-8">
                Get a free quote <ArrowRight />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="pb-20 md:pb-28">
        <div className="wrap grid gap-12 lg:grid-cols-[.8fr_1.2fr]">
          <Reveal>
            <span className="eyebrow">FAQ</span>
            <h2 className="display-md">{s.name}: common questions</h2>
          </Reveal>
          <Reveal delay={80}>
            <Faq items={s.faqs} />
          </Reveal>
        </div>
      </section>

      <section className="pb-24 md:pb-32">
        <div className="wrap">
          <h2 className="text-2xl font-bold sm:text-3xl">More services</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {others.map((o) => (
              <Link key={o.slug} href={`/services/${o.slug}`} className="group panel flex lift flex-col p-5">
                <span className="text-signal">
                  <ServiceIcon icon={o.icon} />
                </span>
                <span className="mt-4 font-semibold text-coal">{o.name}</span>
                <span className="mt-auto inline-flex items-center gap-1 pt-3 text-sm text-graphite transition-all group-hover:gap-2 group-hover:text-coal">
                  View <ArrowRight />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
