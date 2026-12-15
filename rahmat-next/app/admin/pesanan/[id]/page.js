import Link from "next/link";
import { buatSupabaseServer } from "@/lib/supabase/server";
import DetailPesananClient from "@/components/admin/DetailPesananClient";

export const metadata = {
  title: "Detail Pesanan - Panel Admin Rahmat Group",
};

export const dynamic = "force-dynamic";

export default async function DetailPesananPage({ params }) {
  const pesananId = Number(params.id);
  if (!Number.isInteger(pesananId) || pesananId <= 0) {
    return (
      <div className="kotak-tabel text-center py-5">
        <p className="mb-3">ID pesanan tidak valid.</p>
        <Link href="/admin/pesanan" className="btn-simpan text-decoration-none">
          Kembali ke Daftar Pesanan
        </Link>
      </div>
    );
  }

  const supabase = buatSupabaseServer();
  const { data: pesanan, error } = await supabase
    .from("pesanan")
    .select(`
      id,
      kode_pesanan,
      nama_pemesan,
      nomor_wa,
      alamat,
      catatan,
      catatan_admin,
      total_harga,
      status,
      dibuat_pada,
      pesanan_item (
        id,
        nama_produk,
        ukuran,
        jumlah,
        harga_satuan,
        harga_asli,
        subtotal
      )
    `)
    .eq("id", pesananId)
    .single();

  if (error) {
    return (
      <div className="kotak-tabel text-center py-5">
        <div className="alert alert-danger d-inline-block small mb-3">
          {error.message || "Pesanan tidak ditemukan."}
        </div>
        <div>
          <Link href="/admin/pesanan" className="btn-simpan text-decoration-none">
            Kembali ke Daftar Pesanan
          </Link>
        </div>
      </div>
    );
  }

  const items = (pesanan.pesanan_item || []).sort((a, b) => a.id - b.id);

  return <DetailPesananClient pesananAwal={pesanan} items={items} />;
}
