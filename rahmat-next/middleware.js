// ============================================================
// MIDDLEWARE - Rahmat Group
// Melindungi semua rute /admin/*:
//   - Belum login → redirect ke /login
//   - Login tapi bukan admin → redirect ke / (beranda)
// Memakai getUser() (bukan getSession()) sesuai praktik keamanan Supabase.
// ============================================================

import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

export async function middleware(request) {
  const { pathname } = request.nextUrl;
  const pathTernormalisasi = pathname.toLowerCase();

  // Pengamanan ekstra: jika path memakai variasi huruf besar (misal /Admin)
  if (pathname !== pathTernormalisasi && pathTernormalisasi.startsWith("/admin")) {
    const url = request.nextUrl.clone();
    url.pathname = pathTernormalisasi;
    return NextResponse.redirect(url);
  }

  // Buat response awal yang bisa dimodifikasi cookie-nya
  let response = NextResponse.next({
    request: { headers: request.headers },
  });

  // Buat Supabase client khusus middleware (baca/tulis cookie dari request/response)
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        get(name) {
          return request.cookies.get(name)?.value;
        },
        set(name, value, options) {
          request.cookies.set({ name, value, ...options });
          response = NextResponse.next({
            request: { headers: request.headers },
          });
          response.cookies.set({ name, value, ...options });
        },
        remove(name, options) {
          request.cookies.set({ name, value: "", ...options });
          response = NextResponse.next({
            request: { headers: request.headers },
          });
          response.cookies.set({ name, value: "", ...options });
        },
      },
    }
  );

  // 1. Periksa apakah user sudah login (pakai getUser, bukan getSession)
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  // Belum login → redirect ke /login
  if (authError || !user) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  // 2. Periksa role di tabel profiles
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  // Jika gagal ambil profil atau bukan admin → redirect ke beranda
  if (profileError || !profile || profile.role !== "admin") {
    const homeUrl = new URL("/", request.url);
    return NextResponse.redirect(homeUrl);
  }

  // Admin terverifikasi → lanjutkan ke halaman yang diminta
  return response;
}

// Middleware mencakup rute /admin (baik dengan atau tanpa trailing slash dan sub-path)
export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
