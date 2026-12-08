export type FaqItem = { q: string; a: string };

export function Faq({ items }: { items: FaqItem[] }) {
  return (
    <div className="space-y-3">
      {items.map((f, i) => (
        <details
          key={f.q}
          className="group panel overflow-hidden transition-colors open:border-signal/30"
          {...(i === 0 ? { open: true } : {})}
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 px-5 py-5 sm:px-6 [&::-webkit-details-marker]:hidden">
            <span className="font-grotesk text-[1.05rem] font-semibold text-coal">{f.q}</span>
            <span
              className="relative grid h-8 w-8 flex-none place-items-center rounded-full bg-paper-2 text-coal transition duration-300 group-open:rotate-45 group-open:bg-signal group-open:text-white"
              aria-hidden="true"
            >
              <span className="absolute h-[1.5px] w-3 bg-current" />
              <span className="absolute h-3 w-[1.5px] bg-current" />
            </span>
          </summary>
          <p className="px-5 pb-6 text-graphite sm:px-6">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
