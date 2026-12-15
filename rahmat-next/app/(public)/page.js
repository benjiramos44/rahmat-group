// Server Component: Halaman Beranda Toko Songkok Rahmat Group
import Link from "next/link";
import MarqueeProduk from "@/components/MarqueeProduk";
import HeroParticles from "@/components/HeroParticles";
import { ambilProduk } from "@/lib/data";

// Selalu ambil data terbaru langsung dari database Supabase tanpa stale cache
export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata = {
  title: "Rahmat Group - Produsen Peci & Songkok Berkualitas Asli Indonesia",
  description:
    "Produsen peci dan songkok berkualitas tinggi langsung dari pengrajin terpercaya. Temukan koleksi peci hitam polos, peci bordir emas, peci rajut, dan peci haji terbaik untuk ibadah dan acara formal Anda.",
  keywords: [
    "peci",
    "songkok",
    "Rahmat Group",
    "peci hitam polos",
    "peci bordir emas",
    "produsen peci",
    "songkok berkualitas",
    "peci haji",
    "peci murah grosir",
  ],
};

export default async function BerandaPage() {
  const semuaProduk = await ambilProduk();

  return (
    <>
      {/* 1. HERO SECTION ASLI DENGAN LATAR BELAKANG GAMBAR PADI & PECI */}
      <section className="hero">
        {/* Latar Belakang Gambar Bergerak Lembut (Efek Padi & Lanskap Berayun) */}
        <div className="hero-bg" aria-hidden="true"></div>
        {/* Lapisan Gradasi Tipis Kontras Teks */}
        <div className="hero-overlay" aria-hidden="true"></div>
        {/* Canvas Partikel Emas Melayang */}
        <HeroParticles />

        <div className="container position-relative" style={{ zIndex: 4 }}>
          <div className="row align-items-center">
            <div className="col-lg-7 text-center text-lg-start">
              <h1>
                Peci Berkualitid<br />
                dari <span>Rahmat Group</span>
              </h1>
              <p className="lead mt-3 mb-4 mx-auto mx-lg-0">
                Peci &amp; songkok pilihan terbaik — dibuat dengan bahan premium,
                nyaman dipakai, dan tampil elegan di setiap kesempatan.
              </p>
              <div className="d-flex flex-wrap gap-3 justify-content-lg-start justify-content-center">
                <Link href="/produk" className="btn-emas btn">
                  <i className="bi bi-grid-fill me-1"></i> Lihat Produk
                </Link>
                <Link href="/cara-pesan" className="btn-wa btn">
                  <i className="bi bi-whatsapp me-1"></i> Pesan via WhatsApp
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. NILAI KEUNGGULAN (4 KARTU) - BACKGROUND PUTIH ASLI */}
      <section className="section-pad bg-white">
        <div className="container text-center">
          <h2 className="section-title">Mengapa Memilih Kami?</h2>
          <div className="divider-emas mx-auto"></div>
          <p className="section-subtitle">Kepercayaan Anda adalah prioritas kami</p>

          <div className="row g-4">
            <div className="col-sm-6 col-lg-3">
              <div className="keunggulan-card text-center p-4 rounded-3 bg-white shadow-sm h-100 border">
                <div className="keunggulan-icon mb-3">
                  <i className="bi bi-gem"></i>
                </div>
                <h5 className="fw-bold mb-2">Bahan Beludru Premium</h5>
                <p className="text-muted small mb-0">
                  Menggunakan beludru halus berkualitas tinggi yang awet, tidak mudah pudar, dan lembut di kepala.
                </p>
              </div>
            </div>

            <div className="col-sm-6 col-lg-3">
              <div className="keunggulan-card text-center p-4 rounded-3 bg-white shadow-sm h-100 border">
                <div className="keunggulan-icon mb-3">
                  <i className="bi bi-scissors"></i>
                </div>
                <h5 className="fw-bold mb-2">Jahitan Rapi &amp; Kuat</h5>
                <p className="text-muted small mb-0">
                  Dikerjakan dengan ketelitian tinggi menghasilkan jahitan yang kokoh, rapi, dan tahan lama.
                </p>
              </div>
            </div>

            <div className="col-sm-6 col-lg-3">
              <div className="keunggulan-card text-center p-4 rounded-3 bg-white shadow-sm h-100 border">
                <div className="keunggulan-icon mb-3">
                  <i className="bi bi-shield-check"></i>
                </div>
                <h5 className="fw-bold mb-2">Bentuk Presisi &amp; Kokoh</h5>
                <p className="text-muted small mb-0">
                  Struktur peci yang pas dan tidak mudah penyok, menjaga penampilan tetap gagah dan berwibawa.
                </p>
              </div>
            </div>

            <div className="col-sm-6 col-lg-3">
              <div className="keunggulan-card text-center p-4 rounded-3 bg-white shadow-sm h-100 border">
                <div className="keunggulan-icon mb-3">
                  <i className="bi bi-truck"></i>
                </div>
                <h5 className="fw-bold mb-2">Pengiriman Cepat &amp; Aman</h5>
                <p className="text-muted small mb-0">
                  Didukung kemasan kardus khusus agar peci sampai di tangan Anda dalam kondisi sempurna.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. PRODUK UNGGULAN (3 PRODUK) - BACKGROUND PUTIH ASLI */}
      <section className="section-pad bg-white">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="section-title">Produk Unggulan Kami</h2>
            <div className="divider-emas mx-auto"></div>
            <p className="section-subtitle">
              Pilihan favorit pelanggan untuk berbagai keperluan ibadah dan acara resmi
            </p>
          </div>

          <MarqueeProduk daftarProduk={semuaProduk} />

          <div className="text-center mt-5">
            <Link href="/produk" className="btn btn-rahmat px-4 py-2">
              Lihat Semua Produk <i className="bi bi-arrow-right ms-1"></i>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
