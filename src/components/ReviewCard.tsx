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
    <figure className="panel flex h-full flex-col p-6 sm:p-8">
      <Stars rating={r.rating} />
      <blockquote className="mt-5 flex-1 font-serif text-[1.45rem] leading-snug whitespace-pre-line text-coal italic">
        “{r.comment}”
      </blockquote>
      <figcaption className="mt-7 flex items-center gap-3 border-t border-rule pt-5">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-coal font-grotesk font-bold text-paper">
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
