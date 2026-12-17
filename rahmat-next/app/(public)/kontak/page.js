// Server Component: Halaman Kontak (Informasi Kontak, Peta Toko, & Form Pesan Singkat)
import FormKontak from "@/components/FormKontak";
import { ambilPengaturan } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Kontak Kami - Rahmat Group | Layanan & Alamat",
  description:
    "Hubungi layanan pelanggan Rahmat Group melalui WhatsApp resmi atau kunjungi workshop toko peci kami.",
  keywords: ["kontak rahmat group", "alamat peci rahmat group", "whatsapp produsen peci"],
};

export default async function KontakPage() {
  const info = await ambilPengaturan();

  return (
    <>
      {/* Header Halaman */}
      <section className="page-header">
        <div className="container">
          <h1>
            <i className="bi bi-telephone-fill me-2"></i>Kontak
          </h1>
          <p>Kami siap membantu Anda — jangan ragu untuk menghubungi kami</p>
        </div>
      </section>

      {/* Konten Kontak */}
      <section className="section-pad">
        <div className="container">
          <div className="row g-5">
            {/* Kolom 1: Informasi Kontak */}
            <div className="col-lg-5">
              <h3 className="section-title mb-2">Informasi Kontak</h3>
              <div className="divider-emas"></div>
              <p className="text-muted mt-3 mb-4">
                Hubungi kami untuk pertanyaan produk, ketersediaan stok grosir, maupun konsultasi ukuran songkok.
              </p>

              {/* WhatsApp */}
              <div className="kontak-info-item">
                <div className="icon">
                  <i className="bi bi-whatsapp"></i>
                </div>
                <div>
                  <strong>WhatsApp Resmi</strong><br />
                  <a
                    href={`https://wa.me/${info.nomor_wa}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-success fw-bold text-decoration-none"
                  >
                    {info.nomor_wa_tampil}
                  </a><br />
                  <small className="text-muted">{info.jam_operasional}</small>
                </div>
              </div>

              {/* Alamat */}
              <div className="kontak-info-item">
                <div className="icon">
                  <i className="bi bi-geo-alt-fill"></i>
                </div>
                <div>
                  <strong>Alamat Workshop & Toko</strong><br />
                  <span className="text-muted">
                    {info.alamat}
                  </span>
                </div>
              </div>

              {/* Jam Operasional */}
              <div className="kontak-info-item">
                <div className="icon">
                  <i className="bi bi-clock-fill"></i>
                </div>
                <div>
                  <strong>Jam Pelayanan</strong><br />
                  <span className="text-muted">
                    {info.jam_operasional}
                  </span>
                </div>
              </div>
            </div>

            {/* Kolom 2: Peta Lokasi & Form Pesan Singkat */}
            <div className="col-lg-7">
              {/* Peta Lokasi */}
              <div className="mb-4">
                <h5 className="fw-bold mb-3" style={{ color: "#1a4731" }}>
                  <i className="bi bi-map me-2"></i>Lokasi Toko
                </h5>
                <div
                  style={{
                    borderRadius: "16px",
                    overflow: "hidden",
                    border: "2px solid #eaf4ee",
                  }}
                >
                  <iframe
                    title="Peta Lokasi Rahmat Group - Cerme Lor, Gresik"
                    src="https://maps.google.com/maps?q=QHFC%2BP2W%2C%20Cerme%20Lor%2C%20Kec.%20Cerme%2C%20Kabupaten%20Gresik&t=&z=16&ie=UTF8&iwloc=&output=embed"
                    width="100%"
                    height="300"
                    style={{ border: 0, display: "block" }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
                <div className="mt-2">
                  <a
                    href="https://www.google.com/maps/search/?api=1&query=QHFC%2BP2W%2C%20Cerme%20Lor%2C%20Kec.%20Cerme%2C%20Kabupaten%20Gresik"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-rahmat btn btn-sm"
                  >
                    <i className="bi bi-box-arrow-up-right me-1"></i>Buka di Google Maps
                  </a>
                </div>
              </div>

              {/* Form Pesan Singkat Interaktif */}
              <FormKontak />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
