import Image from "next/image";
import Link from "next/link";
import { PaymentLogos } from "./payment-logos";
import { ShippingLogos } from "./shipping-logos";
import { SocialLinks } from "./social-links";

const link = "inline-flex min-h-11 min-w-11 items-center text-kapas/75 hover:text-kapas";

const columns = [
  {
    title: "Selaris",
    links: [
      { href: "/tentang", label: "Tentang Kami" },
      { href: "/kebijakan-privasi", label: "Kebijakan Privasi" },
      { href: "/disclaimer", label: "Disclaimer" },
      { href: "/syarat-ketentuan", label: "Syarat dan Ketentuan" },
    ],
  },
  {
    title: "Layanan & Bantuan",
    links: [
      { href: "/tips-belanja", label: "Tips Belanja" },
      { href: "/bantuan", label: "Bantuan" },
      { href: "/hubungi-kami", label: "Hubungi Kami" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="di-gelap mt-auto bg-tinta text-kapas">
      <div className="wadah grid grid-cols-2 gap-x-6 gap-y-10 py-14 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr] lg:gap-x-8">
        <div className="col-span-2 lg:col-span-1">
          <Image src="/logo-selaris.svg" alt="Selaris" width={129} height={64} className="h-16 w-auto" unoptimized />
          <p className="mt-4 max-w-sm text-kapas/75">
            Marketplace yang mempertemukan pembeli dengan pengrajin sasirangan, anyaman purun, dan rotan Kalimantan Selatan.
          </p>
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="font-medium">{column.title}</h2>
            <ul className="mt-2">
              {column.links.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={link}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <div className="col-span-2 lg:col-span-1">
          <h2 className="font-medium">Ikuti kami</h2>
          <SocialLinks />
          <h2 className="mt-6 font-medium">Pembayaran</h2>
          <PaymentLogos />
          <h2 className="mt-6 font-medium">Jasa pengiriman</h2>
          <ShippingLogos />
        </div>
      </div>
      <p className="wadah border-t border-kapas/15 py-6 text-center text-kapas/75">© 2026 Selaris. Semua Hak Dilindungi.</p>
    </footer>
  );
}
