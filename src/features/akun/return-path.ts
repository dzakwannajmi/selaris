const BASE = "http://selaris.invalid";
const ACCOUNT_PAGES = ["/masuk", "/daftar"];

export const isAccountPage = (pathname: string) => ACCOUNT_PAGES.includes(pathname);

/**
 * Where to go after signing in. The value comes from the address bar, so anything that could
 * lead to another website falls back to the landing page.
 */
export function returnPath(value: unknown): string {
  if (typeof value !== "string" || !URL.canParse(value, BASE)) return "/";
  const url = new URL(value, BASE);
  const path = url.pathname + url.search;
  // "/.//example.com" parses as our own site but would leave it when used as a path.
  if (url.origin !== BASE || path.startsWith("//") || isAccountPage(url.pathname)) return "/";
  return path;
}

/** A link to "/masuk" or "/daftar" that remembers the page the visitor came from. */
export function accountHref(page: "/masuk" | "/daftar", from: string | null): string {
  const path = returnPath(from);
  return path === "/" ? page : `${page}?dari=${encodeURIComponent(path)}`;
}
