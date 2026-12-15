// Server Component: Halaman Katalog Produk Rahmat Group
import KartuProduk from "@/components/KartuProduk";
import MarqueeProduk from "@/components/MarqueeProduk";
import { ambilProduk, ambilPengaturan } from "@/lib/data";

// Selalu ambil data terbaru langsung dari database Supabase tanpa stale cache
export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata = {
  title: "Katalog Produk Peci & Songkok - Rahmat Group",
  description:
    "Daftar lengkap produk peci dan songkok Rahmat Group. Tersedia berbagai pilihan ukuran, model hitam polos, bordir emas, peci rajut, dan peci haji.",
  keywords: [
    "katalog peci",
    "katalog songkok",
    "harga peci rahmat group",
    "peci hitam polos",
    "peci bordir emas",
    "peci rajut cokelat",
    "peci putih haji",
    "ukuran peci songkok",
  ],
};

export default async function ProdukPage() {
  const [daftarProduk, pengaturan] = await Promise.all([
    ambilProduk(),
    ambilPengaturan(),
  ]);

  return (
    <>
      {/* Header Halaman */}
      <section className="page-header">
        <div className="container">
          <h1>
            <i className="bi bi-grid-fill me-2"></i>Katalog Produk
          </h1>
          <p>Koleksi peci dan songkok pilihan dengan jaminan kualitas terbaik</p>
        </div>
      </section>

      {/* Grid Katalog Produk */}
      <section className="section-pad">
        <div className="container">
          <div className="mb-5">
            <MarqueeProduk daftarProduk={daftarProduk} />
          </div>

          <div className="text-center mb-4">
            <h2 className="section-title">Katalog Produk</h2>
            <div className="divider-emas mx-auto"></div>
          </div>

          <div className="row g-3 g-md-4">
            {daftarProduk.map((produk) => (
              <div className="col-6 col-md-6 col-lg-4" key={produk.id}>
                <KartuProduk produk={produk} />
              </div>
            ))}
          </div>

          {/* Banner Informasi Pemesanan Partai / Grosir */}
          <div className="mt-5 p-4 rounded-3 text-center bg-light border">
            <h5 className="fw-bold text-success mb-2">
              <i className="bi bi-info-circle me-2"></i>Pemesanan Grosir / Seragam
            </h5>
            <p className="text-muted small mb-3">
              Butuh peci seragam untuk pesantren, madrasah, kantor, atau acara keluarga dalam jumlah besar?
              Dapatkan potongan harga khusus grosir.
            </p>
            <a
              href={`https://wa.me/${pengaturan.nomor_wa}?text=${encodeURIComponent(
                "Halo Rahmat Group, saya tertarik pemesanan peci jumlah grosir/seragam"
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-wa btn-sm"
            >
              <i className="bi bi-whatsapp me-1"></i> Hubungi Admin Grosir
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
