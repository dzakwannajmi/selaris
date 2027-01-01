import Link from "next/link";
import { formatDate } from "@/lib/format";
import type { Review, StoreReview } from "./queries";
import { Stars } from "./stars";

/** Buyers stay unnamed. A seller's list also says which product each review is about. */
export function ReviewList({ reviews }: { reviews: (Review | StoreReview)[] }) {
  return (
    <ul className="divide-y divide-garis-halus">
      {reviews.map((review) => (
        <li key={review.id} className="py-4">
          {"productId" in review && (
            <Link href={`/mitra/produk/${review.productId}`} className="inline-flex min-h-11 items-center font-medium hover:text-ulin-terang">
              {review.productName}
            </Link>
          )}
          <p className="flex flex-wrap items-center justify-between gap-x-4">
            <Stars rating={review.rating} />
            <span className="text-sm text-abu">{formatDate(review.createdAt)}</span>
          </p>
          <p className="text-sm text-abu">Pembeli terverifikasi</p>
          {review.comment && <p className="mt-1.5 break-words whitespace-pre-line">{review.comment}</p>}
        </li>
      ))}
    </ul>
  );
}
