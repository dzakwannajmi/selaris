import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StarIcon, StoreIcon, TruckIcon } from "@/components/icons";
import { RecommendationRow } from "@/components/recommendation-row";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Disclosure } from "@/components/ui/disclosure";
import { HoldHeight } from "@/components/ui/hold-height";
import { WhySelaris } from "@/components/why-selaris";
import { BuyBox } from "@/features/katalog/buy-box";
import { ProductInfo } from "@/features/katalog/product-info";
import { Gallery } from "@/features/katalog/gallery";
import { getProduct, getProductIds, getRecommendations, getStore } from "@/features/katalog/queries";
import { getProductReviews } from "@/features/ulasan/queries";
import { ReviewList } from "@/features/ulasan/review-list";
import { formatRating, formatRupiah } from "@/lib/format";

/* After a change the page waits for the new catalog. An instant shell would first show the old one. */
export const instant = false;

export async function generateStaticParams() {
  const ids = await getProductIds();
  // Cache Components needs at least one entry. An empty shop gets a placeholder, which ends in "not found".
  return (ids.length ? ids : ["kosong"]).map((id) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/produk/[id]">): Promise<Metadata> {
  const product = await getProduct(params.then(({ id }) => id));
  return product
    ? { title: product.name, description: product.description }
    : { title: "Produk tidak ditemukan" };
}

export default async function ProductPage({ params }: PageProps<"/produk/[id]">) {
  const product = await getProduct(params.then(({ id }) => id));
  if (!product) notFound();
  const [store, rows, { reviews, total }] = await Promise.all([
    getStore(product.storeSlug),
    getRecommendations(product),
    getProductReviews(product.id),
  ]);

  return (
    <>
      <Breadcrumb
        items={[
          { label: "Beranda", href: "/" },
          { label: product.categoryName, href: `/katalog?kategori=${product.categorySlug}` },
          { label: product.name },
        ]}
      />

      <div className="wadah grid items-start gap-8 pt-6 md:grid-cols-2 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-12">
        <div className="md:sticky md:top-4">
          <Gallery
            key={product.id}
            name={product.name}
            category={product.categorySlug}
            photos={product.photos}
            soldOut={product.stock === 0}
          />
        </div>

        <HoldHeight className="min-w-0">
          <p className="text-4xl font-medium tracking-tight">{formatRupiah(product.price)}</p>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4">
            <Link href={`/toko/${product.storeSlug}`} className="inline-flex min-h-11 items-center gap-2 text-lg font-medium hover:text-ulin-terang">
              <StoreIcon className="size-6" /> {product.storeName}
            </Link>
            <p className="rounded-full border border-garis-halus px-3 py-0.5">
              {product.ratingCount > 0 ? (
                <span className="inline-flex items-center gap-1.5">
                  <strong>{formatRating(product.ratingAvg)}</strong>
                  <StarIcon className="size-4" />
                  <span className="text-abu">{product.ratingCount}</span>
                  <span className="sr-only">ulasan toko</span>
                </span>
              ) : (
                <span className="text-abu">Belum ada ulasan</span>
              )}
            </p>
          </div>
          <h1 className="text-xl">{product.name}</h1>

          <div className="mt-4 flex items-start gap-3 border-y border-garis-halus py-3">
            <TruckIcon className="mt-1 size-6" />
            <p>
              <strong>Dikirim dari {product.city}</strong>
              {store && <span className="block text-abu">Ongkos kirim toko: {formatRupiah(store.shippingFee)}</span>}
            </p>
          </div>

          <BuyBox key={product.id} product={product} />

          <WhySelaris />

          <Disclosure title="Informasi produk">
            <ProductInfo product={product} />
          </Disclosure>

          <section className="border-t border-garis-halus pt-4">
            <h2 className="text-lg font-medium">Ulasan pembeli{total > 0 && ` (${total})`}</h2>
            {total === 0 ? (
              <p className="mt-2 text-abu">Belum ada ulasan. Ulasan hanya bisa ditulis pembeli yang pesanannya sudah selesai.</p>
            ) : (
              <ReviewList reviews={reviews} />
            )}
            {total > reviews.length && <p className="text-abu">Menampilkan {reviews.length} ulasan terbaru.</p>}
          </section>
        </HoldHeight>
      </div>

      <RecommendationRow title="Rekomendasi untuk Anda" products={rows.forYou} />
      <RecommendationRow title="Lengkapi penampilan" products={rows.completeLook} />
      <RecommendationRow title="Anda mungkin juga suka" products={rows.mayLike} />
    </>
  );
}
