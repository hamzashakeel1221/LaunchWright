"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { ProjectCard, ProjectCover, SampleTag, type ProjectCardData } from "./ProjectCard";

/**
 * Work index. On large screens each project is a big text row and a preview of the
 * site follows the cursor while you hover it. On phones it falls back to image cards.
 */
export function WorkList({ projects }: { projects: ProjectCardData[] }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  const onMove = (e: React.PointerEvent) => {
    const r = wrapRef.current?.getBoundingClientRect();
    if (r) setPos({ x: e.clientX - r.left, y: e.clientY - r.top });
  };

  return (
    <>
      {/* Phones and tablets */}
      <div className="-mx-5 no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-2 lg:hidden">
        {projects.map((p, i) => (
          <div key={p.slug} className="w-[84%] flex-none snap-start sm:w-[46%]">
            <ProjectCard p={p} index={i} />
          </div>
        ))}
      </div>

      {/* Desktop: hover-preview index */}
      <div
        ref={wrapRef}
        onPointerMove={onMove}
        onPointerLeave={() => setActive(null)}
        className="relative hidden border-t border-coal lg:block"
      >
        {projects.map((p, i) => (
          <Link
            key={p.slug}
            href={`/projects/${p.slug}`}
            onPointerEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            onBlur={() => setActive(null)}
            className="group grid grid-cols-[4rem_1fr_14rem_7rem_3rem] items-center gap-6 border-b border-rule py-7 transition-colors"
          >
            <span className="mono text-sm text-graphite">{String(i + 1).padStart(2, "0")}</span>
            <span className="font-grotesk text-[clamp(2rem,3.6vw,3.4rem)] leading-none font-bold tracking-[-0.045em] text-coal transition-transform duration-500 ease-[cubic-bezier(.2,.7,.2,1)] group-hover:translate-x-3">
              {p.title}
            </span>
            <span className="mono text-[0.78rem] tracking-[0.08em] text-graphite uppercase">{p.category}</span>
            <span>{p.isSample && <SampleTag />}</span>
            <span className="grid h-11 w-11 place-items-center rounded-full border-[1.5px] border-coal text-coal transition duration-300 group-hover:rotate-45 group-hover:border-signal group-hover:bg-signal group-hover:text-white">
              ↗
            </span>
          </Link>
        ))}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-10 w-[24rem] transition-[opacity,scale] duration-300 ease-out"
          style={{
            transform: `translate3d(${pos.x + 28}px, ${pos.y - 140}px, 0) rotate(-2deg)`,
            opacity: active === null ? 0 : 1,
            scale: active === null ? "0.92" : "1",
          }}
        >
          <div className="relative aspect-[16/11] overflow-hidden rounded-xl border-[6px] border-coal bg-paper-2 shadow-[0_30px_60px_-25px_rgba(20,19,18,.55)]">
            {projects.map((p, i) => (
              <div
                key={p.slug}
                className="absolute inset-0 transition-opacity duration-300"
                style={{ opacity: active === i ? 1 : 0 }}
              >
                <ProjectCover imageId={p.imageId} title={p.title} sizes="384px" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
