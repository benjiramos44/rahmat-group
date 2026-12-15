import Link from "next/link";
import Image from "next/image";

export default function Footer({ pengaturan }) {
  const info = pengaturan || {
    nomor_wa_tampil: "0856-0843-3105",
    nomor_wa: "6285608433105",
    alamat: "Pusat Kerajinan Songkok, Jawa Timur, Indonesia",
    jam_operasional: "Senin - Sabtu: 08.00 - 21.00 WIB | Minggu: 09.00 - 17.00 WIB",
    email: "rahmatgroup.official@gmail.com",
  };

  return (
    <footer className="footer bg-dark text-light pt-5 pb-3 mt-auto">
      <div className="container">
        <div className="row g-4">
          <div className="col-lg-4 col-md-6">
            <div className="d-flex align-items-center gap-2 mb-3">
              <Image
                src="/gambar/logo.png"
                alt="Logo Rahmat Group Cerme"
                width={40}
                height={40}
                className="rounded-circle object-fit-contain bg-white p-1"
              />
              <h5 className="text-warning fw-bold mb-0">RAHMAT GROUP</h5>
            </div>
            <p className="text-secondary small">
              Produsen peci dan songkok berkualitas tinggi dengan sentuhan tradisi dan bahan premium. Mengutamakan kenyamanan dan kerapian untuk ibadah dan acara formal Anda.
            </p>
          </div>
          <div className="col-lg-2 col-md-6">
            <h6 className="text-white fw-bold mb-3">Menu</h6>
            <ul className="list-unstyled small">
              <li className="mb-2"><Link href="/" className="text-secondary text-decoration-none">Beranda</Link></li>
              <li className="mb-2"><Link href="/produk" className="text-secondary text-decoration-none">Produk</Link></li>
              <li className="mb-2"><Link href="/cara-pesan" className="text-secondary text-decoration-none">Cara Pesan</Link></li>
              <li className="mb-2"><Link href="/tentang" className="text-secondary text-decoration-none">Tentang Kami</Link></li>
              <li className="mb-2"><Link href="/kontak" className="text-secondary text-decoration-none">Kontak</Link></li>
            </ul>
          </div>
          <div className="col-lg-3 col-md-6">
            <h6 className="text-white fw-bold mb-3">Kontak</h6>
            <ul className="list-unstyled small text-secondary">
              <li className="mb-2">
                <i className="bi bi-geo-alt me-2 text-warning"></i>
                {info.alamat}
              </li>
              <li className="mb-2">
                <i className="bi bi-whatsapp me-2 text-warning"></i>
                <a
                  href={`https://wa.me/${info.nomor_wa}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-secondary text-decoration-none"
                >
                  {info.nomor_wa_tampil}
                </a>
              </li>
              <li className="mb-2">
                <i className="bi bi-envelope me-2 text-warning"></i>
                {info.email}
              </li>
            </ul>
          </div>
          <div className="col-lg-3 col-md-6">
            <h6 className="text-white fw-bold mb-3">Jam Operasional</h6>
            <p className="text-secondary small mb-1">{info.jam_operasional}</p>
          </div>
        </div>
        <hr className="border-secondary my-4" />
        <div className="text-center text-secondary small">
          &copy; {new Date().getFullYear()} Rahmat Group. Hak cipta dilindungi undang-undang.
        </div>
      </div>
    </footer>
  );
}
