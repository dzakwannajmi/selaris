import type { Metadata } from "next";
import { BoxIcon, CategoryIcon, CheckCircleIcon, PersonIcon, ReceiptIcon, StarOutlineIcon, StoreIcon } from "@/components/icons";
import { RoleGate } from "@/features/akun/role-gate";

export const metadata: Metadata = { title: { default: "Dashboard admin", template: "%s | Dashboard admin" } };

const links = [
  { href: "/admin", label: "Antrean", icon: <CheckCircleIcon className="size-6" /> },
  { href: "/admin/toko", label: "Toko", icon: <StoreIcon className="size-6" /> },
  { href: "/admin/produk", label: "Produk", icon: <BoxIcon className="size-6" /> },
  { href: "/admin/ulasan", label: "Ulasan", icon: <StarOutlineIcon className="size-6" /> },
  { href: "/admin/pesanan", label: "Pesanan", icon: <ReceiptIcon className="size-6" /> },
  { href: "/admin/pengguna", label: "Pengguna", icon: <PersonIcon className="size-6" /> },
  { href: "/admin/kategori", label: "Kategori", icon: <CategoryIcon className="size-6" /> },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <RoleGate role="admin" path="/admin" label="Dashboard admin" links={links}>{children}</RoleGate>;
}
