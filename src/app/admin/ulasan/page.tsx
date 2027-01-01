import type { Metadata } from "next";
import { Suspense } from "react";
import { ActionDialog } from "@/components/ui/action-dialog";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { PageTitle } from "@/components/ui/page-title";
import { Pagination } from "@/components/ui/pagination";
import { TabLinks } from "@/components/ui/tab-links";
import { setReviewHidden } from "@/features/admin/actions";
import { getReviewsForAdmin, type AdminReview } from "@/features/admin/queries";
import { listSchema } from "@/features/admin/schema";
import { listHref } from "@/features/admin/search-form";
import { requireRole } from "@/features/akun/session";
import { Stars } from "@/features/ulasan/stars";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Ulasan" };

const PATH = "/admin/ulasan";

export default function AdminReviewsPage({ searchParams }: PageProps<"/admin/ulasan">) {
  return (
    <div className="grid gap-5">
      <PageTitle title="Moderasi ulasan" />
      <Suspense fallback={<p role="status" className="py-16 text-center text-abu">Memuat ulasan...</p>}>
        <Reviews searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Reviews({ searchParams }: Pick<PageProps<"/admin/ulasan">, "searchParams">) {
  await requireRole("admin", PATH);
  const { status, hal } = listSchema.parse(await searchParams);
  const hidden = status === "tersembunyi";
  const tab = hidden ? status : "";
  const { items, total, page, pageCount } = await getReviewsForAdmin({ hidden, page: hal });

  return (
    <>
      <TabLinks
        label="Ulasan yang ditampilkan"
        tabs={[
          { href: PATH, label: "Semua", active: !hidden },
          { href: listHref(PATH, { status: "tersembunyi" }), label: "Disembunyikan", active: hidden },
        ]}
      />
      <p role="status" className="text-abu">{total} ulasan</p>
      {items.length === 0 ? (
        <EmptyState title={hidden ? "Tidak ada ulasan yang disembunyikan." : "Belum ada ulasan."} />
      ) : (
        <ul className="divide-y divide-garis-halus border-y border-garis-halus">
          {items.map((review) => <ReviewRow key={review.id} review={review} />)}
        </ul>
      )}
      <Pagination label="Halaman ulasan" page={page} pageCount={pageCount} href={(number) => listHref(PATH, { status: tab, hal: number })} />
    </>
  );
}

function ReviewRow({ review }: { review: AdminReview }) {
  const { id, rating, comment, createdAt, isHidden, writer, productName, storeName } = review;
  return (
    <li className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 py-4">
      <div className="min-w-0 flex-1 basis-64">
        <p className="font-medium">{productName}</p>
        <p className="text-abu">{storeName}. Ditulis {writer}, {formatDate(createdAt)}.</p>
        <p className="mt-1 flex flex-wrap items-center gap-3">
          <Stars rating={rating} />
          {isHidden && <Badge tone="bad">Disembunyikan</Badge>}
        </p>
        {comment && <p className="mt-1 break-words whitespace-pre-line">{comment}</p>}
      </div>
      {isHidden ? (
        <ActionDialog label="Tampilkan lagi" busy="Menyimpan..." title="Tampilkan ulasan ini lagi?" action={setReviewHidden} hidden={{ id, hidden: "tidak" }}>
          <p>Ulasan kembali tampil di halaman produk dan ikut dihitung dalam rating toko.</p>
        </ActionDialog>
      ) : (
        <ActionDialog label="Sembunyikan" busy="Menyembunyikan..." title="Sembunyikan ulasan ini?" action={setReviewHidden} hidden={{ id, hidden: "ya" }} danger>
          <p>Ulasan hilang dari halaman produk dan tidak dihitung dalam rating toko.</p>
        </ActionDialog>
      )}
    </li>
  );
}
