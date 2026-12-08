import Link from "next/link";
import type { Metadata } from "next";
import { getApprovedReviews, getPublishedProjects, getReviewStats, safe } from "@/lib/queries";
import { WorkList } from "@/components/WorkList";
import { HeroPaths } from "@/components/HeroPaths";
import { ReviewCard } from "@/components/ReviewCard";
import { Stars } from "@/components/Stars";
import { Reveal } from "@/components/Reveal";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  Code,
  Globe,
  Mail,
  Pen,
  Phone,
  Rocket,
  Test,
  WhatsApp,
  Wrench,
  Zap,
} from "@/components/Icons";
import { site, whatsappLink, whatsappMessage } from "@/lib/site";
import { servicesData } from "@/lib/services";
import { faqSchema, pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  ...pageMeta({
    title: "Website Design & Development for Small Businesses",
    description: site.description,
    path: "/",
  }),
  title: { absolute: `${site.name} | Website Design & Development for Small Businesses` },
};

const steps = [
  {
    icon: Pen,
    title: "Design",
    text: "We plan your pages and design a look that fits your brand. You approve it before we build.",
  },
  {
    icon: Code,
    title: "Develop",
    text: "We build a fast, secure website that looks right on phones, tablets and computers.",
  },
  { icon: Test, title: "Test", text: "We check every page, link and form on real devices and browsers before launch." },
  { icon: Rocket, title: "Launch", text: "We put your site online, connect your domain and set it up for Google." },
];

const industries = [
  "Restaurants",
  "Salons & barbers",
  "Clinics & dentists",
  "Gyms & trainers",
  "Plumbers & electricians",
  "Cleaning services",
  "Retail shops",
  "Real estate",
  "Bakeries & cafés",
  "Auto repair",
  "Consultants",
  "Photographers",
  "Schools & tutors",
  "Hotels",
];

const included = [
  "Custom design for your brand",
  "Full development, built mobile-first",
  "SEO setup: titles, schema, sitemap",
  "Testing on phones, tablets and computers",
  "Launch and domain setup",
];
const care = [
  "Daily checks that your site is up",
  "Updates to prices, menus, offers and photos",
  "Security updates and backups",
  "Help whenever you need a change",
];

const faqs = [
  {
    q: "How much does a website cost?",
    a: "The price depends on the size of the site and the work involved, so we quote each project individually and agree a fixed price before we start. Every website includes 2 months of free maintenance. Tell us about your business and we'll send a free quote with no obligation, usually within 24 hours.",
  },
  {
    q: "How long does it take to build a website?",
    a: "It depends on the size of the site. Most small business websites take one to three weeks. You get a clear timeline with your quote, and updates at every step.",
  },
  {
    q: "Will my website show up on Google?",
    a: "Every site we build is SEO-ready: fast, mobile-friendly, with keyword-rich titles, structured data and a sitemap submitted to Google Search Console. No one can guarantee first place, but we give your site the best possible start.",
  },
  {
    q: "What do I need to give you?",
    a: "Your business name, your logo if you have one, photos, and the details customers need (services, opening hours, location). We can help write the text.",
  },
  {
    q: "What happens after the 2 months of maintenance?",
    a: "Your website stays online. You can keep us on for ongoing website care, or simply ask us for changes whenever you need them.",
  },
  {
    q: "Do you work with businesses outside my country?",
    a: "Yes. Everything happens online over WhatsApp, phone and email, so we work with businesses anywhere in the world.",
  },
];

const stats = [
  { value: "2 months", label: "of maintenance included free" },
  { value: "100%", label: "mobile-friendly, every page" },
  { value: "24h", label: "to get your free quote" },
  { value: "Global", label: "we work with any country" },
];

export default async function Home() {
  const [projects, reviews, reviewStats] = await Promise.all([
    safe(getPublishedProjects(4), []),
    safe(getApprovedReviews(3), []),
    safe(getReviewStats(), { count: 0, average: 0 }),
  ]);
  const why = [
    {
      icon: Phone,
      t: "Phone-first design",
      d: "Most customers find you on a phone. Every page is designed for small screens first.",
    },
    { icon: Zap, t: "Fast & secure", d: "Quick-loading pages on a global network, with HTTPS on every page." },
    {
      icon: Globe,
      t: "Ready for Google",
      d: "Keywords, titles, structured data and a sitemap so search engines understand you.",
    },
    { icon: WhatsApp, t: "One-tap contact", d: "WhatsApp, call and quote buttons where customers expect them." },
    { icon: Wrench, t: "Easy changes", d: "New prices or photos? Send a message and we update it." },
    { icon: Clock, t: "Quick replies", d: "Talk directly to the person building your site, in your time zone." },
  ];
  const stepStyles = [
    "bg-card text-coal border border-rule",
    "bg-paper-2 text-coal border border-rule",
    "bg-coal text-paper [&_h3]:!text-paper [&_p]:text-paper/70",
    "bg-signal text-coal [&_p]:text-coal/80",
  ];

  return (
    <>
      <JsonLd data={faqSchema(faqs)} />

      {/* ============ HERO ============ */}
      <section className="relative isolate overflow-hidden pt-28 sm:pt-32">
        <div className="absolute inset-x-0 top-10 -z-10 h-[34rem] [mask-image:linear-gradient(to_bottom,#000_55%,transparent)] opacity-90 sm:h-[40rem]">
          <HeroPaths />
        </div>
        <div className="wrap">
          <div className="animate-rise flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-coal pb-4 mono text-[0.72rem] tracking-[0.12em] text-graphite uppercase">
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-[1px] bg-signal" />
              Website design &amp; development studio
            </span>
            <span className="hidden sm:inline">Small businesses · Worldwide</span>
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#1f9e57]" />
              Taking on new clients
            </span>
          </div>

          <h1 className="mt-10 display-xl sm:mt-14">
            <span className="rise-line">
              <span>Websites that</span>
            </span>
            <span className="rise-line">
              <span style={{ animationDelay: "90ms" }}>bring customers</span>
            </span>
            <span className="rise-line">
              <span style={{ animationDelay: "180ms" }}>
                to your <span className="pr-[0.06em] serif-accent text-signal">doorstep.</span>
              </span>
            </span>
          </h1>

          <div className="mt-12 grid gap-10 pb-16 sm:mt-16 md:grid-cols-[1.3fr_1fr] lg:grid-cols-[1.2fr_auto_1fr] lg:items-end lg:gap-14">
            <p className="animate-rise max-w-md text-[1.08rem] leading-relaxed text-graphite [animation-delay:320ms] sm:text-lg">
              We design, build, test and launch fast, modern websites for small businesses anywhere in the world.{" "}
              <span className="text-coal">You tell us about your business. We handle everything else.</span>
            </p>
            <div className="animate-rise flex flex-col gap-3 [animation-delay:400ms] sm:flex-row lg:flex-col xl:flex-row">
              <Link href="/contact" className="btn-primary h-14 px-7 text-base">
                Get a free quote <ArrowRight />
              </Link>
              <a
                href={whatsappLink(whatsappMessage)}
                target="_blank"
                rel="noopener"
                className="btn-outline h-14 px-6 text-base"
              >
                <WhatsApp className="h-5 w-5 text-[#1f9e57]" /> Chat on WhatsApp
              </a>
            </div>
            <ul className="animate-rise grid gap-2.5 text-[0.95rem] [animation-delay:480ms] md:col-span-2 lg:col-span-1">
              {["2 months of maintenance, free", "Mobile-first & SEO-ready", "Free, fixed quote within 24h"].map(
                (t) => (
                  <li key={t} className="flex items-center gap-3 border-b border-rule pb-2.5 last:border-0">
                    <Check className="h-4 w-4 flex-none text-signal" /> {t}
                  </li>
                ),
              )}
            </ul>
          </div>
        </div>

        {/* Stat strip */}
        <div className="border-y border-coal bg-paper">
          <dl className="wrap grid grid-cols-2 lg:grid-cols-4">
            {stats.map((s, i) => (
              <div
                key={s.label}
                className={`py-7 sm:py-9 ${i % 2 === 1 ? "border-l border-rule pl-5 sm:pl-8" : "pr-5"} ${i >= 2 ? "border-t border-rule lg:border-t-0" : ""} ${i === 2 ? "lg:border-l lg:pl-8" : ""} ${i > 0 ? "lg:pl-8" : ""}`}
              >
                <dt className="sr-only">{s.label}</dt>
                <dd className="font-grotesk text-[2.2rem] leading-none font-bold tracking-[-0.05em] sm:text-5xl">
                  {s.value}
                </dd>
                <dd className="mt-2 text-sm text-graphite">{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ============ TICKER ============ */}
      <section aria-label="Who we build websites for" className="overflow-hidden bg-coal py-5 text-paper">
        <div className="animate-marquee flex w-max items-center">
          {[...industries, ...industries].map((x, i) => (
            <span
              key={i}
              className="flex items-center font-grotesk text-[1.35rem] font-semibold tracking-[-0.02em] whitespace-nowrap"
            >
              <span className="px-6">{x}</span>
              <span className="text-signal" aria-hidden="true">
                ✳
              </span>
            </span>
          ))}
        </div>
      </section>

      {/* ============ SERVICES ============ */}
      <section id="services" className="scroll-mt-20 py-24 md:py-32">
        <div className="wrap grid gap-12 lg:grid-cols-[.85fr_1.15fr] lg:gap-20">
          <Reveal className="lg:sticky lg:top-28 lg:self-start">
            <span className="eyebrow">(01) Services</span>
            <h2 className="display-md">
              Everything your business needs to <span className="serif-accent text-signal">get online.</span>
            </h2>
            <p className="mt-6 max-w-md text-lg text-graphite">
              No need to hire a designer, a developer, an SEO expert and a hosting company. One studio handles your
              whole website, from first sketch to launch and beyond.
            </p>
            <Link href="/services" className="btn-outline mt-8">
              All services <ArrowUpRight />
            </Link>
          </Reveal>
          <ol className="border-t border-coal">
            {servicesData.map((s, i) => (
              <li key={s.slug}>
                <Link
                  href={`/services/${s.slug}`}
                  className="group relative isolate grid grid-cols-[2.5rem_1fr_auto] items-start gap-x-4 overflow-hidden border-b border-rule py-7 transition-colors duration-300 hover:text-paper sm:grid-cols-[3.5rem_1fr_auto] sm:py-8"
                >
                  <span className="absolute inset-0 -z-10 origin-bottom scale-y-0 bg-coal transition-transform duration-500 ease-[cubic-bezier(.2,.7,.2,1)] group-hover:scale-y-100" />
                  <span className="pt-2 pl-1 mono text-xs text-graphite transition-colors group-hover:text-paper/60">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>
                    <span className="block font-grotesk text-[1.7rem] leading-tight font-bold tracking-[-0.035em] text-coal transition-colors group-hover:text-paper sm:text-[2.1rem]">
                      {s.name}
                    </span>
                    <span className="mt-2 block max-w-lg text-graphite transition-colors group-hover:text-paper/70">
                      {s.short}
                    </span>
                  </span>
                  <span className="mt-1.5 mr-1 grid h-11 w-11 place-items-center rounded-full border-[1.5px] border-coal text-coal transition duration-300 group-hover:rotate-[-45deg] group-hover:border-signal group-hover:bg-signal group-hover:text-white">
                    <ArrowRight />
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ============ WORK ============ */}
      <section id="work" className="scroll-mt-20 pb-24 md:pb-32">
        <div className="wrap">
          <Reveal className="mb-12 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <span className="eyebrow">(02) Selected work</span>
              <h2 className="display-md">
                Websites we&apos;ve <span className="serif-accent text-signal">designed &amp; built.</span>
              </h2>
              <p className="mt-5 text-graphite">
                Projects marked <strong className="font-semibold text-coal">Sample</strong> are designs we made to show
                our work. They are not client websites.
              </p>
            </div>
            {projects.length > 0 && (
              <Link href="/projects" className="btn-outline">
                See all work <ArrowUpRight />
              </Link>
            )}
          </Reveal>
          {projects.length > 0 ? (
            <WorkList projects={projects} />
          ) : (
            <div className="border-y border-coal py-14 text-center text-graphite">
              New projects are being added. Check back soon.
            </div>
          )}
        </div>
      </section>

      {/* ============ PROCESS ============ */}
      <section id="process" className="scroll-mt-20 border-t border-coal bg-paper-2/60 py-24 md:py-32">
        <div className="wrap grid gap-12 lg:grid-cols-[.8fr_1.2fr] lg:gap-20">
          <Reveal className="lg:sticky lg:top-28 lg:self-start">
            <span className="eyebrow">(03) How it works</span>
            <h2 className="display-md">
              From first message to <span className="serif-accent text-signal">launch day.</span>
            </h2>
            <p className="mt-6 max-w-md text-lg text-graphite">
              Every step is our responsibility. You approve the design, we handle the rest and keep you updated.
            </p>
            <a href={whatsappLink(whatsappMessage)} target="_blank" rel="noopener" className="btn-primary mt-8">
              Start with a message <ArrowRight />
            </a>
          </Reveal>
          <ol className="grid gap-5">
            {steps.map((s, i) => (
              <li key={s.title} className="stack-card" style={{ "--i": i } as React.CSSProperties}>
                <div
                  className={`flex min-h-[15rem] flex-col justify-between rounded-3xl p-7 sm:min-h-[17rem] sm:p-10 ${stepStyles[i]}`}
                >
                  <div className="flex items-start justify-between">
                    <span className="font-grotesk text-[4.5rem] leading-[0.8] font-bold tracking-[-0.06em] sm:text-[6rem]">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <s.icon className="h-7 w-7" />
                  </div>
                  <div className="mt-8">
                    <h3 className="text-[1.9rem] leading-none sm:text-[2.3rem]">{s.title}</h3>
                    <p className="mt-3 max-w-md text-[1.02rem] text-graphite">{s.text}</p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ============ WHY ============ */}
      <section className="py-24 md:py-32">
        <div className="wrap">
          <Reveal className="grid gap-8 md:grid-cols-[1fr_1fr] md:items-end">
            <div>
              <span className="eyebrow">(04) Why WebDoorstep</span>
              <h2 className="display-md">
                Built to win you customers, <span className="serif-accent text-signal">not just look nice.</span>
              </h2>
            </div>
            <p className="max-w-md text-lg text-graphite md:justify-self-end">
              Your website is the front door of your business online. We make sure people can find it, trust it, and
              contact you in one tap.
            </p>
          </Reveal>
          <div className="mt-14 grid border-t border-coal sm:grid-cols-2 lg:grid-cols-3">
            {why.map((f, i) => (
              <Reveal
                key={f.t}
                delay={(i % 3) * 70}
                className={`border-b border-rule py-8 sm:px-7 ${i % 2 === 1 ? "sm:border-l" : ""} ${i % 3 !== 0 ? "lg:border-l" : "lg:border-l-0 lg:pl-0"} sm:first:pl-0`}
              >
                <f.icon className="h-6 w-6 text-signal" />
                <h3 className="mt-5 text-[1.35rem] tracking-[-0.03em]">{f.t}</h3>
                <p className="mt-2 text-graphite">{f.d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ PACKAGES ============ */}
      <section id="packages" className="scroll-mt-20 pb-24 md:pb-32">
        <div className="wrap">
          <Reveal className="mb-14 grid gap-8 md:grid-cols-2 md:items-end">
            <div>
              <span className="eyebrow">(05) Packages &amp; pricing</span>
              <h2 className="display-md">
                Simple, complete, <span className="serif-accent text-signal">done for you.</span>
              </h2>
            </div>
            <p className="max-w-md text-lg text-graphite md:justify-self-end">
              Every website is different, so every price is too. Tell us about your business and we send a clear, fixed
              quote, free and with no obligation. No hidden costs.
            </p>
          </Reveal>
          <div className="grid gap-5 lg:grid-cols-[1.2fr_.8fr]">
            <Reveal>
              <div className="flex h-full flex-col rounded-[2rem] bg-coal p-7 text-paper sm:p-11">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="mono text-[0.72rem] tracking-[0.14em] text-paper/60 uppercase">Website package</span>
                  <span className="rounded-full bg-signal px-3 py-1 mono text-[0.7rem] font-medium tracking-[0.1em] text-coal uppercase">
                    Free quote · Fixed price
                  </span>
                </div>
                <h3 className="mt-8 font-grotesk text-[2.4rem] leading-none !text-paper sm:text-[3.2rem]">
                  Your complete website
                </h3>
                <p className="mt-4 max-w-lg text-paper/70">
                  Fixed price, agreed before we start. Simple sites are quick and affordable; bigger or custom sites are
                  quoted after a short chat.
                </p>
                <ul className="mt-9 grid gap-x-8 border-t border-paper/15 sm:grid-cols-2">
                  {included.map((t) => (
                    <li key={t} className="flex gap-3 border-b border-paper/15 py-3.5">
                      <Check className="mt-1 h-4 w-4 flex-none text-signal" />
                      {t}
                    </li>
                  ))}
                </ul>
                <div className="mt-7 flex gap-4 rounded-2xl bg-paper/[.07] p-5">
                  <Wrench className="mt-0.5 h-5 w-5 flex-none text-signal" />
                  <p>
                    <strong className="font-semibold text-paper">2 months of maintenance included:</strong>{" "}
                    <span className="text-paper/75">
                      fixes, small text and photo updates, and checks that your site is running.
                    </span>
                  </p>
                </div>
                <Link href="/contact" className="btn-signal mt-9 h-14 w-full text-base sm:w-auto sm:self-start sm:px-8">
                  Get your free quote <ArrowRight />
                </Link>
              </div>
            </Reveal>
            <Reveal delay={90}>
              <div className="flex h-full flex-col rounded-[2rem] border-[1.5px] border-coal p-7 sm:p-11">
                <span className="mono text-[0.72rem] tracking-[0.14em] text-graphite uppercase">Optional add-on</span>
                <h3 className="mt-8 text-[2.2rem] leading-none sm:text-[2.6rem]">Ongoing website care</h3>
                <p className="mt-4 text-graphite">
                  Want us to keep running your site after the first 2 months? We look after it every day.
                </p>
                <ul className="mt-9 border-t border-rule">
                  {care.map((t) => (
                    <li key={t} className="flex gap-3 border-b border-rule py-3.5">
                      <Check className="mt-1 h-4 w-4 flex-none text-signal" />
                      {t}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-9">
                  <Link href="/contact" className="btn-outline h-14 w-full text-base sm:w-auto sm:px-8">
                    Ask about website care
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
          <p className="mt-8 text-center mono text-[0.78rem] tracking-[0.06em] text-graphite">
            Quotes are free and there&apos;s no obligation.
          </p>
        </div>
      </section>

      {/* ============ REVIEWS ============ */}
      <section className="border-t border-coal py-24 md:py-32">
        <div className="wrap">
          <Reveal className="mb-12 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <div>
              <span className="eyebrow">(06) Reviews</span>
              <h2 className="display-md">
                {reviews.length > 0 ? (
                  <>
                    What clients <span className="serif-accent text-signal">say.</span>
                  </>
                ) : (
                  <>
                    Be one of our <span className="serif-accent text-signal">first clients.</span>
                  </>
                )}
              </h2>
              {reviewStats.count > 0 && (
                <p className="mt-4 flex items-center gap-3 text-graphite">
                  <Stars rating={Math.round(reviewStats.average)} /> {reviewStats.average.toFixed(1)} out of 5 from{" "}
                  {reviewStats.count} review{reviewStats.count === 1 ? "" : "s"}
                </p>
              )}
            </div>
            {reviews.length > 0 && (
              <Link href="/reviews#write" className="btn-outline">
                Write a review
              </Link>
            )}
          </Reveal>
          {reviews.length > 0 ? (
            <div className="-mx-5 no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
              {reviews.map((r, i) => (
                <Reveal key={r.id} delay={i * 80} className="w-[86%] flex-none snap-center md:w-auto">
                  <ReviewCard r={r} />
                </Reveal>
              ))}
            </div>
          ) : (
            <Reveal className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:items-start">
              <div>
                <p className="font-serif text-[clamp(1.8rem,3.4vw,2.9rem)] leading-[1.1] text-coal italic">
                  WebDoorstep is new, and we&apos;re taking on our first clients now. That means you get the
                  founder&apos;s full attention on your project.
                </p>
                <p className="mt-6 max-w-lg text-graphite">
                  See the quality for yourself in{" "}
                  <Link
                    href="/projects"
                    className="font-semibold text-coal underline decoration-signal decoration-2 underline-offset-4"
                  >
                    our work
                  </Link>
                  , then tell us about your business.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link href="/contact" className="btn-primary">
                    Get a free quote <ArrowRight />
                  </Link>
                  <a href={whatsappLink(whatsappMessage)} target="_blank" rel="noopener" className="btn-outline">
                    <WhatsApp className="h-4 w-4 text-[#1f9e57]" /> Chat on WhatsApp
                  </a>
                </div>
              </div>
              <ul className="border-t border-coal">
                {[
                  "Free quote with no obligation, usually within 24 hours",
                  "You work directly with the person building your site",
                  "Mobile-first, fast and SEO-ready from day one",
                  "2 months of maintenance included free after launch",
                ].map((t, i) => (
                  <li key={t} className="flex items-start gap-4 border-b border-rule py-5">
                    <span className="mt-1 mono text-xs text-graphite">{String(i + 1).padStart(2, "0")}</span>
                    <span className="text-[1.05rem]">{t}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          )}
        </div>
      </section>

      {/* ============ ABOUT ============ */}
      <section id="about" className="scroll-mt-20 pb-24 md:pb-32">
        <div className="wrap">
          <Reveal className="grid gap-10 rounded-[2rem] bg-paper-2 p-7 sm:p-12 lg:grid-cols-[auto_1fr] lg:gap-16">
            <div className="flex items-start gap-5 lg:flex-col">
              <div
                className="grid h-24 w-24 flex-none place-items-center rounded-full bg-coal font-serif text-5xl text-paper italic sm:h-28 sm:w-28"
                aria-hidden="true"
              >
                H
              </div>
              <div className="mono text-[0.72rem] tracking-[0.12em] text-graphite uppercase lg:mt-2">
                <p className="text-coal">Hamza</p>
                <p>Founder, WebDoorstep</p>
              </div>
            </div>
            <div>
              <span className="eyebrow">(07) About</span>
              <h2 className="text-[clamp(1.9rem,3.2vw,2.8rem)] leading-[1.05]">
                Hi, I&apos;m Hamza, the founder of WebDoorstep.
              </h2>
              <p className="mt-6 max-w-3xl text-[1.08rem] leading-relaxed text-graphite">
                I started WebDoorstep because too many good small businesses lose customers to slow, outdated or missing
                websites. I design, build and launch every site myself, so you talk to the person doing the work, not a
                sales team. You get a clear quote, a design you approve before anything is built, and 2 months of free
                maintenance after launch.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href={whatsappLink(whatsappMessage)} target="_blank" rel="noopener" className="btn-outline">
                  <WhatsApp className="h-4 w-4 text-[#1f9e57]" /> Message me on WhatsApp
                </a>
                <Link href="/contact" className="btn-primary">
                  Get a free quote <ArrowRight />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============ FAQ ============ */}
      <section id="faq" className="scroll-mt-20 pb-24 md:pb-32">
        <div className="wrap grid gap-12 lg:grid-cols-[.8fr_1.2fr] lg:gap-20">
          <Reveal className="lg:sticky lg:top-28 lg:self-start">
            <span className="eyebrow">(08) FAQ</span>
            <h2 className="display-md">
              Questions, <span className="serif-accent text-signal">answered.</span>
            </h2>
            <p className="mt-6 text-lg text-graphite">
              Something else on your mind?{" "}
              <a
                href={whatsappLink()}
                target="_blank"
                rel="noopener"
                className="font-semibold text-coal underline decoration-signal decoration-2 underline-offset-4"
              >
                Ask us on WhatsApp.
              </a>
            </p>
          </Reveal>
          <Reveal delay={80}>
            <Faq items={faqs} />
          </Reveal>
        </div>
      </section>

      {/* ============ CONTACT CTA ============ */}
      <section id="contact" className="scroll-mt-20 bg-signal py-20 text-coal md:py-28">
        <div className="wrap">
          <p className="flex items-center gap-2.5 mono text-[0.72rem] tracking-[0.14em] uppercase">
            <span className="h-2 w-2 rounded-[1px] bg-coal" />
            (09) Ready when you are
          </p>
          <h2 className="mt-6 max-w-5xl display-lg !text-coal">
            Your next customer is <span className="serif-accent">one step away.</span>
          </h2>
          <p className="mt-6 max-w-xl text-lg text-coal/80">
            Tell us about your business and get a free quote. WhatsApp is the fastest way to reach us.
          </p>
          <div className="mt-14 border-t-2 border-coal">
            {[
              {
                href: whatsappLink(whatsappMessage),
                label: "WhatsApp",
                value: site.phoneDisplay,
                icon: WhatsApp,
                ext: true,
              },
              { href: `tel:${site.phoneE164}`, label: "Call", value: site.phoneDisplay, icon: Phone, ext: false },
              {
                href: `mailto:${site.email}?subject=${encodeURIComponent("Website quote")}`,
                label: "Email",
                value: site.email,
                icon: Mail,
                ext: false,
              },
              { href: "/contact", label: "Form", value: "Send a message", icon: ArrowRight, ext: false },
            ].map((c) => (
              <a
                key={c.label}
                href={c.href}
                {...(c.ext ? { target: "_blank", rel: "noopener" } : {})}
                className="group grid grid-cols-[5.5rem_1fr_auto] items-center gap-4 border-b border-coal/30 py-5 transition-colors hover:border-coal sm:grid-cols-[9rem_1fr_auto] sm:py-6"
              >
                <span className="mono text-[0.72rem] tracking-[0.14em] uppercase">{c.label}</span>
                <span className="min-w-0 font-grotesk text-[clamp(1.15rem,3.6vw,2.6rem)] leading-tight font-bold tracking-[-0.04em] break-words transition-transform duration-500 ease-[cubic-bezier(.2,.7,.2,1)] group-hover:translate-x-2">
                  {c.value}
                </span>
                <span className="grid h-11 w-11 flex-none place-items-center rounded-full bg-coal text-paper transition duration-300 group-hover:scale-110">
                  <c.icon className="h-[1.1rem] w-[1.1rem]" />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
