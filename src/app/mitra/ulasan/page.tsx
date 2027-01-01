import type { Metadata } from "next";
import { Suspense } from "react";
import { EmptyState } from "@/components/ui/empty-state";
import { PageTitle } from "@/components/ui/page-title";
import { requireStore } from "@/features/toko/my-store";
import { getStoreReviews } from "@/features/ulasan/queries";
import { ReviewList } from "@/features/ulasan/review-list";

export const metadata: Metadata = { title: "Ulasan" };

export default function StoreReviewsPage() {
  return (
    <div className="grid gap-5">
      <PageTitle title="Ulasan pembeli" />
      <Suspense fallback={<p role="status" className="py-16 text-center text-abu">Memuat ulasan...</p>}>
        <StoreReviews />
      </Suspense>
    </div>
  );
}

async function StoreReviews() {
  const { store } = await requireStore("/mitra/ulasan");
  const { reviews, total } = await getStoreReviews(store.id);
  if (total === 0) {
    return (
      <EmptyState title="Belum ada ulasan.">
        <p>Ulasan muncul setelah pembeli menilai barang dari pesanan yang selesai.</p>
      </EmptyState>
    );
  }
  return (
    <div>
      <p className="text-abu">{total > reviews.length ? `${reviews.length} ulasan terbaru dari ${total}` : `${total} ulasan`}</p>
      <ReviewList reviews={reviews} />
    </div>
  );
}
