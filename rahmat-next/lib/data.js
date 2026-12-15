// ============================================================
// DATA ACCESS LAYER (SERVER) - Rahmat Group
// Fungsi pembacaan data katalog produk, stok, promo aktif, dan pengaturan dari Supabase.
// Berjalan di sisi server tanpa service_role key (hanya SELECT via RLS publik).
// ============================================================

import { buatSupabaseServer } from "@/lib/supabase/server";
import { NOMOR_WA_DEFAULT } from "@/lib/config";
import { formatRupiah } from "@/lib/format";

/**
 * Mengubah path gambar produk menjadi URL publik Supabase Storage
 * atau path lokal / placeholder fallback.
 */
export function getGambarUrl(gambarPath) {
  if (!gambarPath) return "/gambar/placeholder.svg";
  if (gambarPath.startsWith("http://") || gambarPath.startsWith("https://") || gambarPath.startsWith("/")) {
    return gambarPath;
  }
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  return `${supabaseUrl}/storage/v1/object/public/produk/${gambarPath}`;
}

/**
 * Menghitung satu promo terbaik yang sedang aktif untuk suatu produk.
 */
function hitungPromoTerbaik(hargaAsli, produkId, daftarPromo = []) {
  const sekarang = Date.now();
  let hargaTerbaik = hargaAsli;
  let promoTerbaik = null;

  for (const pr of daftarPromo) {
    if (!pr.aktif) continue;
    if (pr.produk_id !== null && pr.produk_id !== produkId) continue;

    const mulai = pr.mulai_pada ? new Date(pr.mulai_pada).getTime() : 0;
    const berakhir = pr.berakhir_pada ? new Date(pr.berakhir_pada).getTime() : null;
    if (mulai > sekarang) continue;
    if (berakhir !== null && berakhir < sekarang) continue;

    let hargaDiskon = hargaAsli;
    if (pr.tipe_diskon === "persen") {
      hargaDiskon = Math.max(0, Math.round((hargaAsli * (100 - pr.nilai_diskon)) / 100));
    } else if (pr.tipe_diskon === "nominal") {
      hargaDiskon = Math.max(0, hargaAsli - pr.nilai_diskon);
    }

    if (hargaDiskon < hargaTerbaik) {
      hargaTerbaik = hargaDiskon;
      promoTerbaik = {
        id: pr.id,
        nama: pr.nama,
        tipe_diskon: pr.tipe_diskon,
        nilai_diskon: pr.nilai_diskon,
        label:
          pr.tipe_diskon === "persen"
            ? `Diskon ${pr.nilai_diskon}%`
            : `Hemat ${formatRupiah(pr.nilai_diskon)}`,
      };
    }
  }

  return { harga: hargaTerbaik, hargaAsli, promo: promoTerbaik };
}

/**
 * Memetakan baris produk + ukuran + promo ke format komponen.
 */
function formatProdukItem(p, daftarPromo = []) {
  const listUkuran = [...(p.produk_ukuran || [])].sort((a, b) => (a.id || 0) - (b.id || 0));
  const totalStok = listUkuran.reduce((acc, u) => acc + (u.stok || 0), 0);
  const tersedia = p.aktif && totalStok > 0;
  const { harga, hargaAsli, promo } = hitungPromoTerbaik(p.harga, p.id, daftarPromo);

  return {
    id: p.id,
    nama: p.nama,
    harga,
    hargaAsli,
    promo,
    deskripsi: p.deskripsi,
    gambar: getGambarUrl(p.gambar_path),
    gambar_path: p.gambar_path,
    aktif: p.aktif,
    tersedia,
    totalStok,
    ukuranList: listUkuran.map((u) => ({
      ukuran: u.ukuran,
      stok: u.stok,
    })),
    ukuran: listUkuran.map((u) => u.ukuran),
  };
}

/**
 * Mengambil seluruh produk yang aktif beserta varian ukuran, stok, dan promo aktif.
 */
export async function ambilProduk() {
  try {
    const supabase = buatSupabaseServer();
    const [{ data, error }, { data: promoData }] = await Promise.all([
      supabase
        .from("produk")
        .select(`
          id,
          nama,
          harga,
          deskripsi,
          gambar_path,
          aktif,
          dibuat_pada,
          produk_ukuran (
            id,
            ukuran,
            stok
          )
        `)
        .eq("aktif", true)
        .order("id", { ascending: true }),
      supabase
        .from("promo")
        .select("id, nama, tipe_diskon, nilai_diskon, produk_id, mulai_pada, berakhir_pada, aktif")
        .eq("aktif", true),
    ]);

    if (error) {
      console.error("Error ambilProduk:", error.message);
      return [];
    }

    return (data || []).map((p) => formatProdukItem(p, promoData || []));
  } catch (err) {
    console.error("Gagal menjalankan ambilProduk:", err);
    return [];
  }
}

/**
 * Mengambil satu produk berdasarkan ID beserta varian ukuran, stok, dan promo aktif.
 */
export async function ambilProdukById(id) {
  try {
    const supabase = buatSupabaseServer();
    const [{ data, error }, { data: promoData }] = await Promise.all([
      supabase
        .from("produk")
        .select(`
          id,
          nama,
          harga,
          deskripsi,
          gambar_path,
          aktif,
          dibuat_pada,
          produk_ukuran (
            id,
            ukuran,
            stok
          )
        `)
        .eq("id", id)
        .single(),
      supabase
        .from("promo")
        .select("id, nama, tipe_diskon, nilai_diskon, produk_id, mulai_pada, berakhir_pada, aktif")
        .eq("aktif", true),
    ]);

    if (error || !data) {
      return null;
    }

    return formatProdukItem(data, promoData || []);
  } catch (err) {
    console.error("Gagal menjalankan ambilProdukById:", err);
    return null;
  }
}

/**
 * Mengambil pengaturan operasional toko (nomor WA, jam kerja, alamat, email).
 * Jika query gagal, menggunakan nilai cadangan yang aman.
 */
export async function ambilPengaturan() {
  const fallback = {
    nomor_wa: NOMOR_WA_DEFAULT,
    nomor_wa_tampil: "0856-0843-3105",
    jam_operasional: "Senin - Sabtu: 08.00 - 21.00 WIB | Minggu: 09.00 - 17.00 WIB",
    alamat: "Pusat Kerajinan Songkok, Jawa Timur, Indonesia",
    email: "rahmatgroup.official@gmail.com",
  };

  try {
    const supabase = buatSupabaseServer();
    const { data, error } = await supabase
      .from("pengaturan")
      .select("nomor_wa, jam_operasional, alamat, email")
      .eq("id", 1)
      .single();

    if (error || !data) {
      return fallback;
    }

    const wa = (data.nomor_wa || NOMOR_WA_DEFAULT).trim();
    let waTampil = wa;
    if (wa.startsWith("628")) {
      const sisa = wa.slice(2);
      waTampil = `08${sisa.slice(1, 4)}-${sisa.slice(4, 8)}-${sisa.slice(8)}`;
    }

    return {
      nomor_wa: wa,
      nomor_wa_tampil: waTampil,
      jam_operasional: data.jam_operasional || fallback.jam_operasional,
      alamat: data.alamat || fallback.alamat,
      email: data.email || fallback.email,
    };
  } catch (err) {
    console.error("Gagal menjalankan ambilPengaturan:", err);
    return fallback;
  }
}
