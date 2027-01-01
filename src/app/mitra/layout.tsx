import type { Metadata } from "next";
import { BoxIcon, DashboardIcon, ReceiptIcon, StarOutlineIcon, StoreIcon } from "@/components/icons";
import { RoleGate } from "@/features/akun/role-gate";

export const metadata: Metadata = { title: { default: "Dashboard toko", template: "%s | Dashboard toko" } };

const links = [
  { href: "/mitra", label: "Ringkasan", icon: <DashboardIcon className="size-6" /> },
  { href: "/mitra/pesanan", label: "Pesanan", icon: <ReceiptIcon className="size-6" /> },
  { href: "/mitra/produk", label: "Produk", icon: <BoxIcon className="size-6" /> },
  { href: "/mitra/ulasan", label: "Ulasan", icon: <StarOutlineIcon className="size-6" /> },
  { href: "/mitra/toko", label: "Toko", icon: <StoreIcon className="size-6" /> },
];

export default function MitraLayout({ children }: { children: React.ReactNode }) {
  return <RoleGate role="seller" path="/mitra" label="Dashboard toko" links={links}>{children}</RoleGate>;
}
