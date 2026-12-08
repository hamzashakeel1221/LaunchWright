import { Stars } from "./Stars";

export type ReviewCardData = {
  id: number;
  name: string;
  businessName: string | null;
  rating: number;
  comment: string;
  createdAt: Date;
};

export function ReviewCard({ r }: { r: ReviewCardData }) {
  return (
    <figure className="panel flex h-full flex-col p-6 sm:p-7">
      <Stars rating={r.rating} />
      <blockquote className="mt-4 flex-1 text-[1.02rem] leading-relaxed whitespace-pre-line text-coal">
        “{r.comment}”
      </blockquote>
      <figcaption className="mt-6 flex items-center gap-3 border-t border-rule pt-5">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-signal/10 font-grotesk font-bold text-signal-ink">
          {r.name.trim().charAt(0).toUpperCase()}
        </span>
        <span>
          <span className="block font-semibold text-coal">{r.name}</span>
          {r.businessName && <span className="block text-sm text-graphite">{r.businessName}</span>}
        </span>
      </figcaption>
    </figure>
  );
}
