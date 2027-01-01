import Link from "next/link";
import { Fragment, Suspense } from "react";
import { button } from "@/components/ui/button";
import { FavoriteAccount } from "@/features/favorit/favorite-account";
import { signOut } from "./actions";
import { GuestLinks } from "./guest-links";
import { getCurrentUser, getRole, type Role } from "./session";

// The label stays small; the ::after box keeps the touch area at least 44 px high.
const small =
  "relative inline-flex min-w-11 items-center justify-center py-1 text-sm font-medium hover:text-ulin-terang after:absolute after:-inset-y-2.5 after:inset-x-0";

const ROLE_LINK: Record<Role, { href: string; label: string }> = {
  buyer: { href: "/gabung", label: "Buka toko" },
  seller: { href: "/mitra", label: "Toko saya" },
  admin: { href: "/admin", label: "Admin" },
};

/** Who is signed in, for the header. The rest of the page does not wait for it. */
export function AccountLinks({ landing = false }: { landing?: boolean }) {
  return (
    // Keeps the space without claiming that the visitor is a guest.
    <Suspense fallback={<span aria-hidden="true" className={landing ? "h-12 w-32" : "h-7 w-28"} />}>
      <Account />
      <Links landing={landing} />
    </Suspense>
  );
}

async function Account() {
  const user = await getCurrentUser();
  return <FavoriteAccount userId={user?.id ?? null} />;
}

async function Links({ landing }: { landing: boolean }) {
  const user = await getCurrentUser();
  if (!user) return <GuestLinks landing={landing} className={small} />;
  const role = await getRole(user.id).catch(() => null);
  const own = role && ROLE_LINK[role];

  if (landing) {
    return (
      <>
        <Link href={own && role !== "buyer" ? own.href : "/pesanan"} className="inline-flex min-h-11 items-center font-medium">
          <span className="sr-only">{own && role !== "buyer" ? own.label : "Pesanan saya"}, </span>
          <span className="max-w-20 truncate sm:max-w-48">{user.name}</span>
        </Link>
        <form action={signOut} className="flex">
          <button type="submit" className={`${button.secondary} border-transparent! px-4! md:px-6!`}>Keluar</button>
        </form>
      </>
    );
  }

  const links = [...(role === "admin" ? [] : [{ href: "/pesanan", label: "Pesanan" }]), ...(own ? [own] : [])];
  return (
    <>
      <span className="max-w-24 truncate text-sm font-medium sm:max-w-52"><span className="sr-only">Masuk sebagai </span>{user.name}</span>
      {links.map((link) => (
        <Fragment key={link.href}>
          <span aria-hidden="true" className="px-1.5 text-sm text-garis sm:px-2">|</span>
          <Link href={link.href} className={small}>{link.label}</Link>
        </Fragment>
      ))}
      <span aria-hidden="true" className="px-1.5 text-sm text-garis sm:px-2">|</span>
      <form action={signOut} className="flex"><button type="submit" className={small}>Keluar</button></form>
    </>
  );
}
