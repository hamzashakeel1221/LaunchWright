export type FaqItem = { q: string; a: string };

export function Faq({ items }: { items: FaqItem[] }) {
  return (
    <div className="border-t border-coal">
      {items.map((f, i) => (
        <details key={f.q} className="group border-b border-rule" {...(i === 0 ? { open: true } : {})}>
          <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-6 [&::-webkit-details-marker]:hidden">
            <span className="flex gap-4 font-grotesk text-[1.2rem] leading-snug font-semibold tracking-[-0.02em] text-coal sm:text-[1.35rem]">
              <span className="mt-1.5 mono text-xs font-normal tracking-normal text-graphite">
                {String(i + 1).padStart(2, "0")}
              </span>
              {f.q}
            </span>
            <span
              className="relative mt-1 grid h-8 w-8 flex-none place-items-center rounded-full border-[1.5px] border-coal text-coal transition duration-300 group-open:rotate-45 group-open:border-signal group-open:bg-signal group-open:text-white"
              aria-hidden="true"
            >
              <span className="absolute h-[1.5px] w-3 bg-current" />
              <span className="absolute h-3 w-[1.5px] bg-current" />
            </span>
          </summary>
          <p className="max-w-2xl pb-7 pl-9 text-graphite">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
