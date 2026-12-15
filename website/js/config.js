// ============================================================
// KONFIGURASI SUPABASE - RAHMAT GROUP
// ============================================================

const SUPABASE_CONFIG = {
  url: "https://jskigocdqlbqdivnlrik.supabase.co",
  anonKey: "sb_publishable_Gk4Gvb0-hnNbPbb3VKXxJw_zB9z7hnv"
};

// Cek apakah konfigurasi masih berupa placeholder
function isSupabaseConfigured() {
  return (
    SUPABASE_CONFIG.url &&
    SUPABASE_CONFIG.anonKey &&
    !SUPABASE_CONFIG.url.includes("GANTI_DENGAN") &&
    !SUPABASE_CONFIG.anonKey.includes("GANTI_DENGAN")
  );
}

// Inisialisasi Supabase client (pastikan script @supabase/supabase-js sudah dimuat di HTML)
let supabaseClient = null;
if (window.supabase && typeof window.supabase.createClient === "function") {
  supabaseClient = window.supabase.createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey);
}
