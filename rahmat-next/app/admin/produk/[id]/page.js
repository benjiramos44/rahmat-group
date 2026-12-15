import Link from "next/link";
import { buatSupabaseServer } from "@/lib/supabase/server";
import FormProdukAdmin from "@/components/admin/FormProdukAdmin";

export const metadata = {
  title: "Edit Produk - Panel Admin Rahmat Group",
};

export const dynamic = "force-dynamic";

export default async function EditProdukPage({ params }) {
  const produkId = Number(params.id);
  if (!Number.isInteger(produkId) || produkId <= 0) {
    return (
      <div className="kotak-tabel text-center py-5">
        <p className="mb-3">ID produk tidak valid.</p>
        <Link href="/admin/produk" className="btn-simpan text-decoration-none">
          Kembali ke Produk
        </Link>
      </div>
    );
  }

  const supabase = buatSupabaseServer();
  const { data: produk, error } = await supabase
    .from("produk")
    .select(`
      id,
      nama,
      harga,
      deskripsi,
      gambar_path,
      aktif,
      produk_ukuran (
        id,
        ukuran,
        stok
      )
    `)
    .eq("id", produkId)
    .single();

  if (error || !produk) {
    return (
      <div className="kotak-tabel text-center py-5">
        <p className="mb-3">Produk tidak ditemukan.</p>
        <Link href="/admin/produk" className="btn-simpan text-decoration-none">
          Kembali ke Produk
        </Link>
      </div>
    );
  }

  const produkAwal = {
    ...produk,
    ukuranList: (produk.produk_ukuran || []).sort((a, b) => a.id - b.id),
  };

  return <FormProdukAdmin mode="edit" produkAwal={produkAwal} />;
}
