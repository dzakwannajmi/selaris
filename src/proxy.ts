import { NextResponse, type NextRequest } from "next/server";
import { accountHref, isAccountPage, returnPath } from "@/features/akun/return-path";
import { renewSession } from "@/lib/supabase/proxy";

const MEMBERS_ONLY = ["/keranjang", "/checkout", "/pesanan", "/gabung", "/mitra", "/admin"];

/**
 * Renews the session and sends guests to the sign-in page. This is a convenience, not the lock:
 * pages and actions check the session again, and the database rules guard the data.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search, searchParams } = request.nextUrl;
  const membersOnly = MEMBERS_ONLY.some((path) => pathname === path || pathname.startsWith(`${path}/`));

  const hasSession = request.cookies.getAll().some(({ name }) => name.startsWith("sb-"));
  if (!hasSession) {
    return membersOnly ? NextResponse.redirect(new URL(accountHref("/masuk", pathname + search), request.url)) : NextResponse.next();
  }

  const { response, signedIn } = await renewSession(request);
  let target: string | null = null;
  if (membersOnly && !signedIn) target = accountHref("/masuk", pathname + search);
  if (isAccountPage(pathname) && signedIn && request.method === "GET") target = returnPath(searchParams.get("dari"));
  if (!target) return response;

  const redirect = NextResponse.redirect(new URL(target, request.url));
  response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  return redirect;
}

export const config = {
  // Everything except build output and files such as logos and photos.
  matcher: ["/((?!_next/static|_next/image|.*\\.(?:svg|png|jpg|jpeg|webp|ico)$).*)"],
};
