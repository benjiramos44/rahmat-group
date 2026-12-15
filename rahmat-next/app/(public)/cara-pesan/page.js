// Server Component: Halaman Cara Pesan Peci & Songkok
import FormPesanan from "@/components/FormPesanan";
import FaqAccordion from "@/components/FaqAccordion";
import { ambilProduk } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Cara Pemesanan - Toko Songkok Rahmat Group",
  description:
    "Panduan mudah langkah-langkah memesan peci dan songkok Rahmat Group secara online maupun lewat WhatsApp.",
  keywords: ["cara pesan peci", "order songkok online", "pesan peci lewat whatsapp"],
};

export default async function CaraPesanPage() {
  const daftarProduk = await ambilProduk();

  return (
    <>
      {/* Header Halaman */}
      <section className="page-header">
        <div className="container">
          <h1>
            <i className="bi bi-bag-check-fill me-2"></i>Cara Pemesanan
          </h1>
          <p>Panduan lengkap dan praktis untuk memesan songkok berkualitas Rahmat Group</p>
        </div>
      </section>

      {/* Konten Utama */}
      <section className="section-pad">
        <div className="container">
          <div className="row g-5">
            {/* Kolom 1: Alur Pemesanan & Info Pengiriman */}
            <div className="col-lg-6">
              <h3 className="section-title mb-2">4 Langkah Mudah Memesan</h3>
              <div className="divider-emas"></div>
              <p className="text-muted mt-3 mb-4">
                Kami melayani pesanan satuan maupun partai besar (grosir) ke seluruh wilayah Indonesia.
              </p>

              {/* Step 1 */}
              <div className="langkah-item">
                <div className="langkah-nomor">1</div>
                <div>
                  <h5 className="fw-bold mb-1">Pilih Produk &amp; Ukuran</h5>
                  <p className="text-muted small mb-0">
                    Buka katalog produk kami, pilih model peci yang diinginkan dan tentukan ukuran yang sesuai dengan lingkar kepala Anda.
                  </p>
                </div>
              </div>

              {/* Step 2 */}
              <div className="langkah-item">
                <div className="langkah-nomor">2</div>
                <div>
                  <h5 className="fw-bold mb-1">Isi Formulir Pesanan / Chat WhatsApp</h5>
                  <p className="text-muted small mb-0">
                    Gunakan form pemesanan di samping atau langsung klik tombol WhatsApp pada kartu produk untuk terhubung dengan CS kami.
                  </p>
                </div>
              </div>

              {/* Step 3 */}
              <div className="langkah-item">
                <div className="langkah-nomor">3</div>
                <div>
                  <h5 className="fw-bold mb-1">Konfirmasi Total &amp; Pembayaran</h5>
                  <p className="text-muted small mb-0">
                    Admin kami akan menghitung total biaya beserta ongkos kirim. Pembayaran dapat dilakukan via transfer bank atau e-wallet resmi.
                  </p>
                </div>
              </div>

              {/* Step 4 */}
              <div className="langkah-item">
                <div className="langkah-nomor">4</div>
                <div>
                  <h5 className="fw-bold mb-1">Pesanan Dikirim ke Alamat Anda</h5>
                  <p className="text-muted small mb-0">
                    Setelah pembayaran terverifikasi, peci dipacking rapi dan dikirim via ekspedisi terpercaya dengan nomor resi pelacakan.
                  </p>
                </div>
              </div>

              {/* Kotak Info Pengiriman */}
              <div className="info-box-pengiriman mt-4 p-4 rounded-3 border bg-light">
                <h6 className="fw-bold text-success mb-2">
                  <i className="bi bi-box-seam me-2"></i>Informasi Pengiriman &amp; Ekspedisi
                </h6>
                <p className="text-muted small mb-0">
                  Melayani pengiriman via JNE, J&amp;T, SiCepat, dan Pos Indonesia. Estimasi sampai di tujuan 2–4 hari kerja untuk wilayah Pulau Jawa, dan 3–6 hari untuk luar Jawa.
                </p>
              </div>
            </div>

            {/* Kolom 2: Form Pemesanan Interaktif */}
            <div className="col-lg-6">
              <FormPesanan daftarProduk={daftarProduk} />
            </div>
          </div>

          {/* Section FAQ Accordion Interaktif */}
          <div className="mt-5 pt-4">
            <div className="text-center mb-4">
              <h3 className="section-title">Pertanyaan yang Sering Diajukan (FAQ)</h3>
              <div className="divider-emas mx-auto"></div>
            </div>

            <FaqAccordion />
          </div>
        </div>
      </section>
    </>
  );
}
