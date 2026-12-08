import Link from "next/link";
import type { Metadata } from "next";
import { getApprovedReviews, getPublishedProjects, getReviewStats, safe } from "@/lib/queries";
import { BrowserFrame, ProjectCard, ProjectCover, SampleTag } from "@/components/ProjectCard";
import { ServiceIcon } from "@/components/ServiceIcon";
import { ReviewCard } from "@/components/ReviewCard";
import { Stars } from "@/components/Stars";
import { Reveal } from "@/components/Reveal";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import {
  ArrowRight,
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
  const withImages = projects.filter((p) => p.imageId);
  const heroMain = withImages[0] ?? null;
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

  return (
    <>
      <JsonLd data={faqSchema(faqs)} />

      {/* ============ HERO ============ */}
      <section className="relative isolate overflow-hidden bg-gradient-to-b from-paper-2 to-white pt-28 pb-16 sm:pt-36 lg:pb-24">
        <div className="absolute inset-0 -z-10 bg-dots [mask-image:radial-gradient(ellipse_80%_70%_at_50%_0%,#000,transparent)]" />
        <div className="absolute -top-40 right-[-10%] -z-10 h-[30rem] w-[30rem] rounded-full bg-signal/10 blur-[120px]" />
        <div className="wrap grid items-center gap-14 lg:grid-cols-[1.02fr_1fr] lg:gap-12">
          <div className="text-center lg:text-left">
            <span className="animate-rise eyebrow">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-signal" />
              </span>
              Now taking new projects
            </span>
            <h1 className="animate-rise display-xl [animation-delay:60ms]">
              Website design that brings customers to your <span className="serif-accent">doorstep</span>
            </h1>
            <p className="animate-rise mx-auto mt-6 max-w-xl text-[1.08rem] leading-relaxed text-graphite [animation-delay:140ms] sm:text-lg lg:mx-0">
              We design, build, test and launch fast, modern websites for small businesses anywhere in the world. You
              tell us about your business. We handle everything else.
            </p>
            <div className="animate-rise mt-8 flex flex-col gap-3 [animation-delay:220ms] sm:flex-row sm:justify-center lg:justify-start">
              <Link href="/contact" className="btn-primary h-13 px-7 text-base">
                Get a free quote <ArrowRight />
              </Link>
              <a
                href={whatsappLink(whatsappMessage)}
                target="_blank"
                rel="noopener"
                className="btn-outline h-13 px-6 text-base"
              >
                <WhatsApp className="h-5 w-5 text-[#1f9e57]" /> Chat on WhatsApp
              </a>
            </div>
            <ul className="animate-rise mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2.5 text-[0.93rem] text-graphite [animation-delay:300ms] lg:justify-start">
              {["2 months free maintenance", "Mobile-first & SEO-ready", "Free quote in 24h"].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <span className="grid h-5 w-5 place-items-center rounded-full bg-emerald-100 text-emerald-700">
                    <Check className="h-3 w-3" />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>

          {/* Showcase: real project screenshots in device frames */}
          <div
            className="animate-rise relative mx-auto w-full max-w-[36rem] [animation-delay:200ms] lg:max-w-none"
            aria-hidden={heroMain ? undefined : true}
          >
            <div className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-gradient-to-tr from-signal/15 via-transparent to-sky-200/40 blur-2xl" />
            <BrowserFrame className="shadow-[0_40px_80px_-30px_rgba(11,19,36,.35)]">
              <div className="relative aspect-[16/10] bg-paper-2">
                {heroMain ? (
                  <ProjectCover
                    imageId={heroMain.imageId}
                    title={heroMain.title}
                    priority
                    sizes="(max-width: 1024px) 100vw, 600px"
                  />
                ) : (
                  <div className="grid h-full place-items-center text-graphite">Your new website</div>
                )}
                {heroMain?.isSample && <SampleTag className="absolute top-3 left-3" />}
              </div>
            </BrowserFrame>

            <div className="absolute -top-5 -left-3 hidden items-center gap-3 rounded-2xl border border-rule bg-white/95 p-3 pr-4 shadow-lg backdrop-blur sm:flex lg:-left-8">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-signal/10 text-signal-ink">
                <Clock className="h-5 w-5" />
              </span>
              <span className="text-left">
                <span className="block text-sm font-semibold text-coal">Free quote in 24h</span>
                <span className="block text-xs text-graphite">Fixed price, no obligation</span>
              </span>
            </div>
            <div className="absolute -right-2 bottom-10 hidden items-center gap-3 rounded-2xl border border-rule bg-white/95 p-3 pr-4 shadow-lg backdrop-blur sm:flex lg:-right-6">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
                <Zap className="h-5 w-5" />
              </span>
              <span className="text-left">
                <span className="block text-sm font-semibold text-coal">Fast on every device</span>
                <span className="block text-xs text-graphite">Tested on phones & desktops</span>
              </span>
            </div>
            {heroMain && (
              <p className="mt-5 text-center text-sm text-graphite lg:text-right">
                Shown: <span className="font-medium text-coal">{heroMain.title}</span>
                {heroMain.isSample ? " (sample design)" : ""}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* ============ STATS ============ */}
      <section aria-label="At a glance" className="border-y border-rule bg-white">
        <dl className="wrap grid grid-cols-2 divide-rule lg:grid-cols-4 lg:divide-x">
          {stats.map((s, i) => (
            <div
              key={s.label}
              className={`px-2 py-8 text-center sm:py-10 ${i < 2 ? "border-b border-rule lg:border-b-0" : ""} ${i % 2 === 1 ? "border-l border-rule lg:border-l-0" : ""}`}
            >
              <dt className="sr-only">{s.label}</dt>
              <dd className="font-grotesk text-3xl font-extrabold tracking-tight text-coal sm:text-4xl">{s.value}</dd>
              <dd className="mt-1.5 text-sm text-graphite">{s.label}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ============ INDUSTRIES ============ */}
      <section aria-label="Who we build websites for" className="pt-16">
        <div className="wrap text-center">
          <p className="text-sm font-semibold text-graphite">Websites for every kind of local business</p>
          <ul className="mx-auto mt-5 flex max-w-4xl flex-wrap justify-center gap-2.5">
            {industries.map((x) => (
              <li key={x} className="rounded-full border border-rule bg-white px-4 py-1.5 text-sm text-coal">
                {x}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ============ SERVICES ============ */}
      <section id="services" className="scroll-mt-20 pt-16 pb-20 md:pb-28">
        <div className="wrap">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="eyebrow">Services</span>
            <h2 className="display-md">Everything your business needs to get online</h2>
            <p className="mt-5 text-lg text-graphite">
              No need to hire a designer, a developer, an SEO expert and a hosting company. One studio handles your
              whole website, from first sketch to launch and beyond.
            </p>
          </Reveal>
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {servicesData.map((s, i) => (
              <Reveal key={s.slug} delay={(i % 3) * 70}>
                <Link href={`/services/${s.slug}`} className="group panel flex h-full lift flex-col p-7">
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-signal/10 text-signal-ink transition group-hover:bg-signal group-hover:text-white">
                    <ServiceIcon icon={s.icon} />
                  </span>
                  <h3 className="mt-6 text-xl">{s.name}</h3>
                  <p className="mt-2 text-graphite">{s.short}</p>
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold text-coal transition-all group-hover:gap-2.5 group-hover:text-signal-ink">
                    Learn more <ArrowRight />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ WORK ============ */}
      <section id="work" className="scroll-mt-20 bg-paper-2 py-20 md:py-28">
        <div className="wrap">
          <Reveal className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <span className="eyebrow">Our work</span>
              <h2 className="display-md">Websites we&apos;ve designed and built</h2>
              <p className="mt-4 text-graphite">
                Projects marked “Sample” are designs we made to show our work. They are not client websites.
              </p>
            </div>
            {projects.length > 0 && (
              <Link href="/projects" className="btn-outline">
                See all projects <ArrowRight />
              </Link>
            )}
          </Reveal>
          {projects.length > 0 ? (
            <div className="-mx-5 mt-12 no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 lg:grid-cols-3">
              {projects.slice(0, 3).map((p, i) => (
                <Reveal key={p.slug} delay={i * 80} className="w-[85%] flex-none snap-center md:w-auto">
                  <ProjectCard p={p} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="panel mt-12 p-10 text-center text-graphite">
              New projects are being added. Check back soon.
            </div>
          )}
        </div>
      </section>

      {/* ============ PROCESS ============ */}
      <section id="process" className="scroll-mt-20 py-20 md:py-28">
        <div className="wrap">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="eyebrow">How it works</span>
            <h2 className="display-md">From first message to launch day</h2>
            <p className="mt-5 text-lg text-graphite">
              Every step is our responsibility. You approve the design, we handle the rest and keep you updated.
            </p>
          </Reveal>
          <ol className="relative mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            <div
              className="absolute top-12 right-[12%] left-[12%] hidden border-t-2 border-dashed border-rule lg:block"
              aria-hidden="true"
            />
            {steps.map((s, i) => (
              <Reveal as="li" key={s.title} delay={i * 90} className="relative">
                <div className="panel h-full p-7 text-center">
                  <span className="relative mx-auto grid h-12 w-12 place-items-center rounded-xl bg-coal text-white">
                    <s.icon className="h-5 w-5" />
                    <span className="absolute -top-2 -right-2 grid h-6 w-6 place-items-center rounded-full bg-signal text-xs font-bold text-white ring-4 ring-white">
                      {i + 1}
                    </span>
                  </span>
                  <h3 className="mt-6 text-xl">{s.title}</h3>
                  <p className="mt-2 text-graphite">{s.text}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ============ WHY ============ */}
      <section className="bg-coal py-20 text-white md:py-28">
        <div className="wrap grid gap-12 lg:grid-cols-[.9fr_1.1fr] lg:items-center lg:gap-16">
          <Reveal>
            <span className="eyebrow !border-white/15 !bg-white/10 !text-orange-200">Why WebDoorstep</span>
            <h2 className="display-md !text-white">Built to win you customers, not just look nice</h2>
            <p className="mt-5 max-w-lg text-lg text-slate-300">
              Your website is the front door of your business online. We make sure people can find it, trust it, and
              contact you in one tap.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/contact" className="btn-primary">
                Start your website <ArrowRight />
              </Link>
              <Link href="/projects" className="btn border border-white/20 text-white hover:bg-white/10">
                See our work
              </Link>
            </div>
          </Reveal>
          <div className="grid gap-4 sm:grid-cols-2">
            {why.map((f, i) => (
              <Reveal key={f.t} delay={(i % 2) * 80}>
                <div className="h-full rounded-2xl border border-white/10 bg-white/[.04] p-6">
                  <span className="grid h-10 w-10 place-items-center rounded-lg bg-signal/15 text-orange-300">
                    <f.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-lg !text-white">{f.t}</h3>
                  <p className="mt-1.5 text-[0.95rem] text-slate-300">{f.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ PACKAGES ============ */}
      <section id="packages" className="scroll-mt-20 py-20 md:py-28">
        <div className="wrap">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="eyebrow">Packages & pricing</span>
            <h2 className="display-md">Simple, complete, done for you</h2>
            <p className="mt-5 text-lg text-graphite">
              Every website is different, so every price is too. Tell us about your business and we send a clear, fixed
              quote, free and with no obligation. No hidden costs.
            </p>
          </Reveal>
          <div className="mx-auto mt-14 grid max-w-5xl gap-6 lg:grid-cols-[1.15fr_.85fr]">
            <Reveal>
              <div className="panel relative flex h-full flex-col border-2 !border-signal p-7 sm:p-10">
                <span className="absolute -top-3.5 left-7 rounded-full bg-signal px-3 py-1 text-xs font-semibold text-white sm:left-10">
                  Recommended
                </span>
                <p className="text-sm font-semibold text-signal-ink">Website package · Free quote, fixed price</p>
                <h3 className="mt-3 text-3xl">Your complete website</h3>
                <p className="mt-3 text-graphite">
                  Fixed price, agreed before we start. Simple sites are quick and affordable; bigger or custom sites are
                  quoted after a short chat.
                </p>
                <ul className="mt-7 grid gap-3 sm:grid-cols-2">
                  {included.map((t) => (
                    <li key={t} className="flex gap-3">
                      <span className="mt-0.5 grid h-5 w-5 flex-none place-items-center rounded-full bg-emerald-100 text-emerald-700">
                        <Check className="h-3 w-3" />
                      </span>
                      {t}
                    </li>
                  ))}
                </ul>
                <div className="mt-7 flex gap-3 rounded-xl bg-signal/[.07] p-4">
                  <Wrench className="mt-0.5 h-5 w-5 flex-none text-signal-ink" />
                  <p>
                    <strong className="font-semibold">2 months of maintenance included:</strong>{" "}
                    <span className="text-graphite">
                      fixes, small text and photo updates, and checks that your site is running.
                    </span>
                  </p>
                </div>
                <Link
                  href="/contact"
                  className="btn-primary mt-8 h-13 w-full text-base sm:w-auto sm:self-start sm:px-8"
                >
                  Get your free quote <ArrowRight />
                </Link>
              </div>
            </Reveal>
            <Reveal delay={90}>
              <div className="panel flex h-full flex-col p-7 sm:p-10">
                <p className="text-sm font-semibold text-graphite">Optional add-on</p>
                <h3 className="mt-3 text-3xl">Ongoing website care</h3>
                <p className="mt-3 text-graphite">
                  Want us to keep running your site after the first 2 months? We look after it every day.
                </p>
                <ul className="mt-7 grid gap-3">
                  {care.map((t) => (
                    <li key={t} className="flex gap-3">
                      <span className="mt-0.5 grid h-5 w-5 flex-none place-items-center rounded-full bg-paper-2 text-coal">
                        <Check className="h-3 w-3" />
                      </span>
                      {t}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-8">
                  <Link href="/contact" className="btn-outline h-13 w-full text-base sm:w-auto sm:px-8">
                    Ask about website care
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
          <p className="mt-8 text-center text-sm text-graphite">Quotes are free and there&apos;s no obligation.</p>
        </div>
      </section>

      {/* ============ REVIEWS ============ */}
      <section className="bg-paper-2 py-20 md:py-28">
        <div className="wrap">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="eyebrow">Reviews</span>
            <h2 className="display-md">{reviews.length > 0 ? "What clients say" : "Be one of our first clients"}</h2>
            {reviewStats.count > 0 && (
              <p className="mt-4 flex items-center justify-center gap-3 text-graphite">
                <Stars rating={Math.round(reviewStats.average)} /> {reviewStats.average.toFixed(1)} out of 5 from{" "}
                {reviewStats.count} review{reviewStats.count === 1 ? "" : "s"}
              </p>
            )}
          </Reveal>
          {reviews.length > 0 ? (
            <div className="-mx-5 mt-12 no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
              {reviews.map((r, i) => (
                <Reveal key={r.id} delay={i * 80} className="w-[86%] flex-none snap-center md:w-auto">
                  <ReviewCard r={r} />
                </Reveal>
              ))}
            </div>
          ) : (
            <Reveal className="panel mx-auto mt-12 grid max-w-5xl gap-8 p-7 sm:p-10 lg:grid-cols-[1.1fr_1fr] lg:items-center">
              <div>
                <h3 className="text-2xl">WebDoorstep is new, and we&apos;re taking on our first clients now.</h3>
                <p className="mt-4 text-graphite">
                  That means you get the founder&apos;s full attention on your project. See the quality for yourself in{" "}
                  <Link href="/projects" className="font-semibold text-signal-ink underline underline-offset-4">
                    our work
                  </Link>
                  , then tell us about your business.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link href="/contact" className="btn-primary">
                    Get a free quote <ArrowRight />
                  </Link>
                  <a href={whatsappLink(whatsappMessage)} target="_blank" rel="noopener" className="btn-outline">
                    <WhatsApp className="h-4 w-4 text-[#1f9e57]" /> Chat on WhatsApp
                  </a>
                </div>
              </div>
              <ul className="grid gap-3">
                {[
                  "Free quote with no obligation, usually within 24 hours",
                  "You work directly with the person building your site",
                  "Mobile-first, fast and SEO-ready from day one",
                  "2 months of maintenance included free after launch",
                ].map((t) => (
                  <li key={t} className="flex items-start gap-3 rounded-xl bg-paper-2 p-4">
                    <Check className="mt-0.5 h-5 w-5 flex-none text-emerald-600" /> <span>{t}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          )}
        </div>
      </section>

      {/* ============ ABOUT ============ */}
      <section id="about" className="scroll-mt-20 py-20 md:py-28">
        <div className="wrap">
          <Reveal className="panel mx-auto grid max-w-5xl gap-8 p-7 sm:p-10 md:grid-cols-[auto_1fr] md:items-center md:gap-10">
            <div
              className="grid h-24 w-24 flex-none place-items-center rounded-2xl bg-gradient-to-br from-signal to-orange-400 font-grotesk text-4xl font-extrabold text-white shadow-lg shadow-signal/25"
              aria-hidden="true"
            >
              H
            </div>
            <div>
              <span className="eyebrow">About</span>
              <h2 className="text-2xl sm:text-3xl">Hi, I&apos;m Hamza, the founder of WebDoorstep.</h2>
              <p className="mt-4 text-graphite">
                I started WebDoorstep because too many good small businesses lose customers to slow, outdated or missing
                websites. I design, build and launch every site myself, so you talk to the person doing the work, not a
                sales team. You get a clear quote, a design you approve before anything is built, and 2 months of free
                maintenance after launch.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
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
      <section id="faq" className="scroll-mt-20 pb-20 md:pb-28">
        <div className="wrap grid gap-12 lg:grid-cols-[.8fr_1.2fr]">
          <Reveal>
            <span className="eyebrow">FAQ</span>
            <h2 className="display-md">Questions, answered</h2>
            <p className="mt-5 text-lg text-graphite">
              Something else on your mind?{" "}
              <a
                href={whatsappLink()}
                target="_blank"
                rel="noopener"
                className="font-semibold text-signal-ink underline underline-offset-4"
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
      <section id="contact" className="scroll-mt-20 px-4 pb-20 md:pb-28">
        <Reveal className="relative isolate mx-auto max-w-6xl overflow-hidden rounded-3xl bg-coal px-6 py-14 text-center sm:px-12 md:py-20">
          <div className="absolute -top-32 left-1/2 -z-10 h-80 w-[40rem] -translate-x-1/2 rounded-full bg-signal/30 blur-[110px]" />
          <h2 className="mx-auto max-w-3xl display-md !text-white">Your next customer is one step away</h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-slate-300">
            Tell us about your business and get a free quote. WhatsApp is the fastest way to reach us.
          </p>
          <div className="mx-auto mt-10 grid max-w-4xl gap-3 text-left sm:grid-cols-3">
            {[
              {
                href: whatsappLink(whatsappMessage),
                label: "WhatsApp",
                value: site.phoneDisplay,
                icon: WhatsApp,
                ext: true,
                tone: "bg-[#1f9e57]",
              },
              {
                href: `tel:${site.phoneE164}`,
                label: "Call us",
                value: site.phoneDisplay,
                icon: Phone,
                ext: false,
                tone: "bg-signal",
              },
              {
                href: `mailto:${site.email}?subject=${encodeURIComponent("Website quote")}`,
                label: "Email",
                value: site.email,
                icon: Mail,
                ext: false,
                tone: "bg-sky-600",
              },
            ].map((c) => (
              <a
                key={c.label}
                href={c.href}
                {...(c.ext ? { target: "_blank", rel: "noopener" } : {})}
                className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[.05] p-4 transition hover:-translate-y-0.5 hover:bg-white/10"
              >
                <span className={`grid h-11 w-11 flex-none place-items-center rounded-xl text-white ${c.tone}`}>
                  <c.icon className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs text-slate-400">{c.label}</span>
                  <span className="block font-semibold break-all text-white">{c.value}</span>
                </span>
              </a>
            ))}
          </div>
          <Link href="/contact" className="btn-primary mt-8 h-13 px-8 text-base">
            Or send us a message <ArrowRight />
          </Link>
        </Reveal>
      </section>
    </>
  );
}
