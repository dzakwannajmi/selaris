import { NextResponse, type NextRequest } from "next/server";
import { createSessionClient } from "@/lib/supabase/server";

/**
 * Where the link in a password email lands. The code only works in the browser that asked for it,
 * and only once; it becomes a session, and the visitor chooses a new password.
 */
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  if (code) {
    const supabase = await createSessionClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL("/atur-sandi", request.url));
  }
  return NextResponse.redirect(new URL("/lupa-sandi?gagal=1", request.url));
}
