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
    <div className="grid h-full w-full place-items-center bg-paper-2">
      <span className="font-grotesk text-2xl font-bold tracking-tight text-coal/80">{title}</span>
    </div>
  );
}

export function SampleTag({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full bg-coal px-2.5 py-1 mono text-[0.66rem] font-medium tracking-[0.12em] text-paper uppercase ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-signal" /> Sample
    </span>
  );
}

export function ProjectCard({ p, index }: { p: ProjectCardData; index?: number }) {
  return (
    <Link href={`/projects/${p.slug}`} className="group block">
      <div className="relative aspect-[16/11] overflow-hidden rounded-2xl border border-rule bg-paper-2 [&_img]:transition-transform [&_img]:duration-700 [&_img]:ease-[cubic-bezier(.2,.7,.2,1)] group-hover:[&_img]:scale-[1.04]">
        <ProjectCover imageId={p.imageId} title={p.title} />
        {p.isSample && <SampleTag className="absolute top-3 left-3" />}
      </div>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="mono text-[0.72rem] tracking-[0.1em] text-graphite uppercase">
            {index !== undefined && <span className="mr-2 text-coal">{String(index + 1).padStart(2, "0")}</span>}
            {p.category}
          </p>
          <h3 className="mt-1.5 text-[1.45rem] leading-tight">{p.title}</h3>
          <p className="mt-1.5 line-clamp-2 text-[0.95rem] text-graphite">{p.description}</p>
        </div>
        <span className="mt-1 grid h-10 w-10 flex-none place-items-center rounded-full border-[1.5px] border-coal text-coal transition duration-300 group-hover:rotate-45 group-hover:border-signal group-hover:bg-signal group-hover:text-white">
          ↗
        </span>
      </div>
    </Link>
  );
}
