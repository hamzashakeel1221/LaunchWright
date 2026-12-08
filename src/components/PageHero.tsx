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
    <section className="relative pt-32 pb-14 sm:pt-40 sm:pb-20">
      <div className="wrap">
        {crumbs && (
          <nav aria-label="Breadcrumb" className="mb-10 mono text-[0.75rem] text-graphite">
            <ol className="flex flex-wrap items-center gap-2">
              {crumbs.map((c, i) => (
                <li key={c.href} className="flex items-center gap-2">
                  {i > 0 && <span className="text-rule">/</span>}
                  {i < crumbs.length - 1 ? (
                    <Link href={c.href} className="transition hover:text-coal">
                      {c.name}
                    </Link>
                  ) : (
                    <span className="text-coal">{c.name}</span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}
        <span className="animate-rise eyebrow">{eyebrow}</span>
        <h1 className="animate-rise max-w-5xl display-lg [animation-delay:60ms]">{title}</h1>
        {lead && (
          <p className="animate-rise mt-7 max-w-2xl text-[1.06rem] leading-relaxed text-graphite [animation-delay:140ms] sm:text-lg">
            {lead}
          </p>
        )}
        {children}
      </div>
      <div className="wrap mt-14 sm:mt-20">
        <div className="h-px bg-coal" />
      </div>
    </section>
  );
}
