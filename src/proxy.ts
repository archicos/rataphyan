import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseConfig } from "@/lib/supabase/config";

/**
 * Berjalan sebelum setiap halaman: memperbarui sesi yang hampir habis,
 * lalu mengarahkan pengunjung yang belum login ke /login.
 */
export async function proxy(request: NextRequest) {
  const isLogin = request.nextUrl.pathname === "/login";
  const config = supabaseConfig();
  if (!config) {
    return isLogin ? NextResponse.next() : NextResponse.redirect(new URL("/login", request.url));
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(config.url, config.key, {
    cookieOptions: { httpOnly: true, secure: process.env.NODE_ENV === "production" },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(items, headers) {
        for (const { name, value } of items) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of items) response.cookies.set(name, value, options);
        for (const [key, value] of Object.entries(headers)) response.headers.set(key, value);
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  if (Boolean(data) !== isLogin) return response;

  const redirect = NextResponse.redirect(new URL(data ? "/" : "/login", request.url));
  for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
  redirect.headers.set("Cache-Control", "private, no-store");
  return redirect;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|manifest.webmanifest|favicon.ico|.*\\.png$).*)"],
};
