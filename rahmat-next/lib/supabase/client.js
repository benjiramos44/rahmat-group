// ============================================================
// SUPABASE CLIENT (BROWSER) - Rahmat Group
// Digunakan di Client Component ("use client") untuk auth, query, dsb.
// ============================================================

import { createBrowserClient } from "@supabase/ssr";

// Membuat instance Supabase untuk sisi browser.
// Variabel NEXT_PUBLIC_* otomatis tersedia di browser karena awalan "NEXT_PUBLIC_".
export function buatSupabaseBrowser() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}
