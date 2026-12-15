// ============================================================
// HELPER AUTENTIKASI - Rahmat Group
// Berisi fungsi pembantu untuk menerjemahkan error Supabase
// ke pesan Bahasa Indonesia yang ramah pengguna.
// ============================================================

/**
 * Menerjemahkan pesan error Supabase ke Bahasa Indonesia.
 * Daftar terjemahan dipertahankan persis dari kode auth.js lama.
 */
export function terjemahkanErrorSupabase(error) {
  if (!error) return "Terjadi kesalahan yang tidak diketahui.";

  const pesan = (error.message || "").toLowerCase();

  if (pesan.includes("invalid login credentials")) {
    return "Email atau kata sandi salah. Silakan periksa kembali.";
  }
  if (pesan.includes("user already registered")) {
    return "Email sudah terdaftar. Silakan gunakan email lain atau langsung masuk.";
  }
  if (pesan.includes("password should be at least")) {
    return "Kata sandi terlalu pendek, minimal harus 6 karakter.";
  }
  if (pesan.includes("invalid email")) {
    return "Format alamat email tidak valid.";
  }
  if (pesan.includes("email not confirmed")) {
    return "Email belum dikonfirmasi. Silakan periksa kotak masuk atau spam email Anda.";
  }
  if (pesan.includes("failed to fetch") || pesan.includes("network")) {
    return "Gagal terhubung ke server. Periksa koneksi internet Anda atau pastikan variabel Supabase di .env.local sudah benar.";
  }

  return error.message || "Terjadi kesalahan saat memproses permintaan.";
}
