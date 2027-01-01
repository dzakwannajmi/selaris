import type { Metadata } from "next";
import { Suspense } from "react";
import { ActionDialog } from "@/components/ui/action-dialog";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { PageTitle } from "@/components/ui/page-title";
import { Pagination } from "@/components/ui/pagination";
import { TabLinks } from "@/components/ui/tab-links";
import { setUserActive } from "@/features/admin/actions";
import { getUsersForAdmin, type AdminUser } from "@/features/admin/queries";
import { listSchema } from "@/features/admin/schema";
import { listHref, SearchForm } from "@/features/admin/search-form";
import { requireRole, type Role } from "@/features/akun/session";
import { STORE_STATUS } from "@/features/toko/status";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Pengguna" };

const PATH = "/admin/pengguna";
const ROLE_LABEL: Record<Role, string> = { buyer: "Pembeli", seller: "Penjual", admin: "Admin" };

export default function AdminUsersPage({ searchParams }: PageProps<"/admin/pengguna">) {
  return (
    <div className="grid gap-5">
      <PageTitle title="Pengguna" />
      <Suspense fallback={<p role="status" className="py-16 text-center text-abu">Memuat pengguna...</p>}>
        <Users searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Users({ searchParams }: Pick<PageProps<"/admin/pengguna">, "searchParams">) {
  await requireRole("admin", PATH);
  const { q, status, hal } = listSchema.parse(await searchParams);
  const inactive = status === "nonaktif";
  const tab = inactive ? status : "";
  const { items, total, page, pageCount } = await getUsersForAdmin({ q, inactive, page: hal });

  return (
    <>
      <TabLinks
        label="Akun yang ditampilkan"
        tabs={[
          { href: listHref(PATH, { q }), label: "Semua", active: !inactive },
          { href: listHref(PATH, { q, status: "nonaktif" }), label: "Nonaktif", active: inactive },
        ]}
      />
      <SearchForm action={PATH} label="Cari nama pengguna" q={q} status={tab} />
      <p role="status" className="text-abu">{total} akun</p>
      {items.length === 0 ? (
        <EmptyState title={q ? "Tidak ada akun dengan nama itu." : inactive ? "Tidak ada akun yang nonaktif." : "Belum ada akun."} />
      ) : (
        <ul className="divide-y divide-garis-halus border-y border-garis-halus">
          {items.map((user) => <UserRow key={user.id} user={user} />)}
        </ul>
      )}
      <Pagination label="Halaman pengguna" page={page} pageCount={pageCount} href={(number) => listHref(PATH, { q, status: tab, hal: number })} />
    </>
  );
}

function UserRow({ user }: { user: AdminUser }) {
  const { id, name, phone, role, isActive, createdAt, store } = user;
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4">
      <div className="min-w-0 flex-1 basis-64">
        <p className="flex flex-wrap items-center gap-2">
          <span className="font-medium break-words">{name}</span>
          {!isActive && <Badge tone="bad">Nonaktif</Badge>}
        </p>
        <p className="text-abu">{ROLE_LABEL[role]}, {phone || "tanpa nomor telepon"}, daftar {formatDate(createdAt)}</p>
        {store && <p className="text-abu">Toko {store.name} ({STORE_STATUS[store.status].label.toLowerCase()})</p>}
      </div>
      {role !== "admin" && (isActive ? (
        <ActionDialog label="Nonaktifkan" busy="Menonaktifkan..." title={`Nonaktifkan ${name}?`} action={setUserActive} hidden={{ id, active: "tidak" }} danger>
          <p>Akun ini tidak bisa lagi berbelanja, mengulas, atau membuka dashboard toko.</p>
          {store && <p className="mt-2">Tokonya ikut ditangguhkan. Mengaktifkan akun tidak mengaktifkan toko; lakukan itu di halaman Toko.</p>}
        </ActionDialog>
      ) : (
        <ActionDialog label="Aktifkan lagi" busy="Mengaktifkan..." title={`Aktifkan ${name} lagi?`} action={setUserActive} hidden={{ id, active: "ya" }}>
          <p>Akun bisa dipakai lagi.</p>
          {store?.status === "ditangguhkan" && <p className="mt-2">Tokonya tetap ditangguhkan sampai diaktifkan di halaman Toko.</p>}
        </ActionDialog>
      ))}
    </li>
  );
}
