// ============================================================
// SUPABASE CLIENT (SERVER) - Rahmat Group
// Digunakan di Server Component, Route Handler, dan Middleware.
// Cookie diteruskan agar sesi Supabase dikenali di sisi server.
// ============================================================

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Membuat instance Supabase untuk sisi server (Server Component / Route Handler).
// Fungsi ini membaca dan menulis cookie supaya sesi auth tetap sinkron.
export function buatSupabaseServer() {
  const cookieStore = cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        get(name) {
          return cookieStore.get(name)?.value;
        },
        set(name, value, options) {
          try {
            cookieStore.set({ name, value, ...options });
          } catch {
            // Gagal set cookie di Server Component (read-only), abaikan.
            // Cookie hanya bisa ditulis di Route Handler / Server Action.
          }
        },
        remove(name, options) {
          try {
            cookieStore.set({ name, value: "", ...options });
          } catch {
            // Sama seperti di atas, abaikan di Server Component.
          }
        },
      },
    }
  );
}
