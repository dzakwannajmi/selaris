import { StarIcon, StarOutlineIcon } from "@/components/icons";

export const STARS = [1, 2, 3, 4, 5];

export function Star({ filled, className }: { filled: boolean; className: string }) {
  return filled ? <StarIcon className={className} /> : <StarOutlineIcon className={`text-garis ${className}`} />;
}

/** A given rating: five stars with the number beside them. */
export function Stars({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="inline-flex" aria-hidden="true">
        {STARS.map((star) => <Star key={star} filled={star <= rating} className="size-4" />)}
      </span>
      <span>
        <strong>{rating}</strong>
        <span className="sr-only"> dari 5 bintang</span>
      </span>
    </span>
  );
}
