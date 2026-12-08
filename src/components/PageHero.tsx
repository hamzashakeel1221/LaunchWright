import Link from "next/link";

export function PageHero({
  eyebrow,
  title,
  lead,
  crumbs,
  children,
}: {
  eyebrow: string;
  title: React.ReactNode;
  lead?: string;
  crumbs?: { name: string; href: string }[];
  children?: React.ReactNode;
}) {
  return (
    <section className="relative isolate mb-14 overflow-hidden border-b border-rule bg-paper-2 pt-32 pb-14 sm:mb-20 sm:pt-40 sm:pb-20">
      <div className="absolute inset-0 -z-10 bg-dots [mask-image:radial-gradient(ellipse_70%_80%_at_50%_0%,#000,transparent)]" />
      <div className="wrap">
        {crumbs && (
          <nav aria-label="Breadcrumb" className="mb-8 text-sm text-graphite">
            <ol className="flex flex-wrap items-center gap-2">
              {crumbs.map((c, i) => (
                <li key={c.href} className="flex items-center gap-2">
                  {i > 0 && <span className="text-slate-300">/</span>}
                  {i < crumbs.length - 1 ? (
                    <Link href={c.href} className="transition hover:text-coal">
                      {c.name}
                    </Link>
                  ) : (
                    <span className="font-medium text-coal">{c.name}</span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}
        <span className="animate-rise eyebrow">{eyebrow}</span>
        <h1 className="animate-rise max-w-4xl display-lg [animation-delay:60ms]">{title}</h1>
        {lead && (
          <p className="animate-rise mt-6 max-w-2xl text-[1.06rem] leading-relaxed text-graphite [animation-delay:140ms] sm:text-lg">
            {lead}
          </p>
        )}
        {children}
      </div>
    </section>
  );
}
