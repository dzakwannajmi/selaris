import { Suspense } from "react";
import { DashboardNav, type DashboardLink } from "@/components/dashboard-nav";
import { SiteHeader } from "@/components/site-header";
import { requireRole, type Role } from "./session";

type RoleGateProps = { role: Role; path: string; label: string; links: DashboardLink[]; children: React.ReactNode };

/**
 * Page frame for /mitra and /admin. It redirects anyone without the role, but the page itself must call
 * requireRole too: Next.js renders a page apart from its layout and would send its content regardless.
 */
export function RoleGate({ role, path, label, links, children }: RoleGateProps) {
  return (
    <>
      <SiteHeader />
      <Suspense fallback={<p role="status" className="wadah py-16 text-center text-abu">Memeriksa akses...</p>}>
        <Checked role={role} path={path}>
          {/* The bottom padding keeps the last row clear of the bar on phones. */}
          <div className="wadah grid items-start gap-8 pt-6 pb-28 lg:grid-cols-[13rem_minmax(0,1fr)] lg:pb-16">
            <DashboardNav label={label} links={links} />
            <main className="min-w-0">{children}</main>
          </div>
        </Checked>
      </Suspense>
    </>
  );
}

async function Checked({ role, path, children }: { role: Role; path: string; children: React.ReactNode }) {
  await requireRole(role, path);
  return children;
}
