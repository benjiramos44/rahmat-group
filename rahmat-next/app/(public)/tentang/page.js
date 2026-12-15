// Server Component: Halaman Profil & Cerita Rahmat Group
export const metadata = {
  title: "Tentang Kami - Rahmat Group | Mengenal Produsen Peci",
  description:
    "Kenali lebih dekat Rahmat Group — produsen peci dan songkok berkualitas tinggi yang mengedepankan tradisi dan keunggulan bahan.",
  keywords: ["tentang rahmat group", "profil rahmat group", "produsen peci", "songkok indonesia"],
};

export default function TentangPage() {
  return (
    <>
      {/* Header Halaman */}
      <section className="page-header">
        <div className="container">
          <h1>
            <i className="bi bi-people-fill me-2"></i>Tentang Kami
          </h1>
          <p>Mengenal lebih dekat Rahmat Group</p>
        </div>
      </section>

      {/* Cerita Usaha */}
      <section className="section-pad">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <h2 className="section-title">Cerita Rahmat Group</h2>
              <div className="divider-emas"></div>
              <p className="mt-3 text-muted">
                Rahmat Group berdiri dengan semangat untuk menghadirkan peci dan songkok berkualitas
                tinggi yang terjangkau bagi masyarakat luas. Berawal dari usaha yang dirintis
                dengan penuh kecintaan terhadap kerajinan lokal, kami terus berkembang dan melayani
                pelanggan dari berbagai penjuru Indonesia.
              </p>
              <p className="text-muted">
                Setiap produk yang kami buat menggunakan bahan pilihan dan melewati proses quality
                control yang ketat, agar setiap peci yang Anda terima memenuhi standar kualitas
                terbaik yang kami janjikan.
              </p>
              <p className="text-muted">
                Kepercayaan pelanggan adalah aset terbesar kami. Itulah mengapa kami selalu mengutamakan
                kejujuran, kualitas produk, dan pelayanan yang ramah dalam setiap transaksi.
              </p>
            </div>
            <div className="col-lg-6 text-center">
              <div
                style={{
                  background: "#eaf4ee",
                  borderRadius: "20px",
                  padding: "3rem",
                  minHeight: "300px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexDirection: "column",
                }}
              >
                <i
                  className="bi bi-shop"
                  style={{ fontSize: "5rem", color: "#2d7a4f", opacity: 0.4 }}
                ></i>
                <p className="text-muted mt-3">Foto workshop / toko akan tampil di sini</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Visi & Misi */}
      <section className="section-pad bg-hijau-muda">
        <div className="container text-center">
          <h2 className="section-title">Visi & Misi</h2>
          <div className="divider-emas mx-auto"></div>

          <div className="row g-4 mt-3">
            <div className="col-md-6">
              <div className="keunggulan-card h-100">
                <div className="icon">🎯</div>
                <h5>Visi</h5>
                <p className="text-muted small">
                  Menjadi merek peci dan songkok terpercaya di Indonesia yang dikenal karena
                  kualitas, keindahan, dan kenyamanan produknya.
                </p>
              </div>
            </div>
            <div className="col-md-6">
              <div className="keunggulan-card h-100">
                <div className="icon">🚀</div>
                <h5>Misi</h5>
                <ul className="list-unstyled text-muted small text-start mb-0">
                  <li className="mb-2">✅ Memproduksi peci berkualitas tinggi dengan harga terjangkau</li>
                  <li className="mb-2">✅ Memberikan pelayanan yang ramah dan cepat kepada setiap pelanggan</li>
                  <li className="mb-2">✅ Terus berinovasi dalam desain dan kenyamanan bahan produk</li>
                  <li>✅ Mendukung serta memajukan kerajinan lokal Indonesia</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Statistik / Angka Utama */}
      <section
        className="section-pad"
        style={{
          background: "linear-gradient(135deg, #1a4731, #2d7a4f)",
          color: "white",
          textAlign: "center",
        }}
      >
        <div className="container">
          <div className="row g-4">
            <div className="col-6 col-md-3">
              <div className="fw-bold" style={{ fontSize: "2.5rem", color: "#f0c040" }}>
                500+
              </div>
              <div style={{ opacity: 0.85 }}>Pelanggan Puas</div>
            </div>
            <div className="col-6 col-md-3">
              <div className="fw-bold" style={{ fontSize: "2.5rem", color: "#f0c040" }}>
                6
              </div>
              <div style={{ opacity: 0.85 }}>Varian Produk</div>
            </div>
            <div className="col-6 col-md-3">
              <div className="fw-bold" style={{ fontSize: "2.5rem", color: "#f0c040" }}>
                34
              </div>
              <div style={{ opacity: 0.85 }}>Provinsi Terkirim</div>
            </div>
            <div className="col-6 col-md-3">
              <div className="fw-bold" style={{ fontSize: "2.5rem", color: "#f0c040" }}>
                5★
              </div>
              <div style={{ opacity: 0.85 }}>Rating Pelanggan</div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
