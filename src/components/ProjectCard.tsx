import Link from "next/link";
import Image from "next/image";

export type ProjectCardData = {
  slug: string;
  title: string;
  category: string;
  description: string;
  isSample: boolean;
  imageId: number | null;
};

export function ProjectCover({
  imageId,
  title,
  priority = false,
  sizes = "(max-width: 768px) 100vw, 50vw",
}: {
  imageId: number | null;
  title: string;
  priority?: boolean;
  sizes?: string;
}) {
  return imageId ? (
    <Image
      src={`/api/images/${imageId}`}
      alt={`${title} website preview`}
      fill
      sizes={sizes}
      className="object-cover object-top"
      priority={priority}
      unoptimized
    />
  ) : (
    <div className="grid h-full w-full place-items-center bg-gradient-to-br from-paper-2 to-slate-200">
      <span className="font-grotesk text-xl font-bold text-coal/70">{title}</span>
    </div>
  );
}

export function SampleTag({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[0.72rem] font-semibold text-coal shadow-sm ring-1 ring-black/5 ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-signal" /> Sample
    </span>
  );
}

/** A thin browser window frame around a screenshot. */
export function BrowserFrame({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`overflow-hidden rounded-xl border border-rule bg-white shadow-sm ${className}`}>
      <div className="flex items-center gap-1.5 border-b border-rule bg-paper-2 px-3 py-2">
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
      </div>
      {children}
    </div>
  );
}

export function ProjectCard({ p }: { p: ProjectCardData; index?: number }) {
  return (
    <Link href={`/projects/${p.slug}`} className="group panel block h-full lift overflow-hidden p-3">
      <BrowserFrame>
        <div className="relative aspect-[16/10] overflow-hidden bg-paper-2 [&_img]:transition-transform [&_img]:duration-700 group-hover:[&_img]:scale-[1.03]">
          <ProjectCover imageId={p.imageId} title={p.title} />
          {p.isSample && <SampleTag className="absolute top-3 left-3" />}
        </div>
      </BrowserFrame>
      <div className="px-2 pt-5 pb-3">
        <p className="text-sm font-semibold text-signal-ink">{p.category}</p>
        <h3 className="mt-1 text-xl">{p.title}</h3>
        <p className="mt-2 line-clamp-2 text-[0.95rem] text-graphite">{p.description}</p>
        <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-coal transition-all group-hover:gap-2.5 group-hover:text-signal-ink">
          View project <span aria-hidden="true">→</span>
        </span>
      </div>
    </Link>
  );
}
