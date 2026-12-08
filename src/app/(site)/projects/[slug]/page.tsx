import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProjectBySlug, safe } from "@/lib/queries";
import { BrowserFrame, ProjectCover, SampleTag } from "@/components/ProjectCard";
import { JsonLd } from "@/components/JsonLd";
import { ArrowRight, External } from "@/components/Icons";
import { breadcrumbSchema, pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await safe(getProjectBySlug((await params).slug), null);
  return p
    ? pageMeta({
        title: `${p.title}: ${p.category} Website`,
        description: p.description.slice(0, 160),
        path: `/projects/${p.slug}`,
      })
    : { title: "Project not found" };
}

export default async function ProjectPage({ params }: Props) {
  const p = await safe(getProjectBySlug((await params).slug), null);
  if (!p) notFound();
  return (
    <section className="relative pt-32 pb-24 sm:pt-40">
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Our work", path: "/projects" },
          { name: p.title, path: `/projects/${p.slug}` },
        ])}
      />
      <div className="wrap max-w-5xl">
        <Link href="/projects" className="text-sm font-medium text-graphite transition hover:text-coal">
          ← All projects
        </Link>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <span className="text-sm font-semibold text-signal-ink">{p.category}</span>
          {p.isSample && <SampleTag className="ring-rule" />}
        </div>
        <h1 className="mt-4 display-lg">{p.title}</h1>
        {p.isSample && (
          <p className="mt-4 text-graphite">
            This is a sample design made to show our work. It is not a client website.
          </p>
        )}
        {!p.isSample && <p className="mt-4 text-graphite">A real website designed and built by WebDoorstep.</p>}
        <BrowserFrame className="mt-10 shadow-[0_40px_80px_-30px_rgba(11,19,36,.35)]">
          <div className="relative aspect-[16/10] overflow-hidden rounded-[0.6rem] bg-paper-2">
            <ProjectCover imageId={p.imageId} title={p.title} priority />
          </div>
        </BrowserFrame>
        <div className="mt-10 max-w-3xl space-y-4 text-lg leading-relaxed whitespace-pre-line text-coal/85">
          {p.description}
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          {p.liveUrl && (
            <a href={p.liveUrl} target="_blank" rel="noopener" className="btn-outline">
              Visit website <External />
            </a>
          )}
          <Link href="/contact" className="btn-primary">
            Get a website like this <ArrowRight />
          </Link>
        </div>
      </div>
    </section>
  );
}
