"use client";

import Image from "next/image";
import { useState, useMemo } from "react";
import { formatRupiah } from "@/lib/format";
import { useCart } from "@/components/CartProvider";
import { usePengaturan } from "@/components/PengaturanProvider";

export default function KartuProduk({ produk }) {
  const [imgSrc, setImgSrc] = useState(produk.gambar || "/gambar/placeholder.svg");
  const { tambahKeKeranjang } = useCart();
  const { nomor_wa } = usePengaturan();

  const listUkuran = useMemo(() => {
    if (produk.ukuranList && produk.ukuranList.length > 0) {
      return produk.ukuranList;
    }
    if (produk.ukuran && produk.ukuran.length > 0) {
      return produk.ukuran.map((uk) => ({ ukuran: uk, stok: produk.tersedia ? 10 : 0 }));
    }
    return [];
  }, [produk]);

  const ukuranTersediaList = listUkuran.filter((u) => u.stok > 0);
  const semuaStokHabis = listUkuran.length === 0 || ukuranTersediaList.length === 0;
  const produkTersedia = produk.aktif && !semuaStokHabis;

  const ukuranPertamaTersedia = ukuranTersediaList[0]?.ukuran || listUkuran[0]?.ukuran || "";
  const [ukuranTerpilih, setUkuranTerpilih] = useState(ukuranPertamaTersedia);

  const ukuranObjek = listUkuran.find((u) => u.ukuran === ukuranTerpilih);
  const stokUkuranTerpilih = ukuranObjek ? ukuranObjek.stok : 0;
  const ukuranHabis = stokUkuranTerpilih <= 0;

  const pesanViaWA = () => {
    if (!produkTersedia || ukuranHabis) return;
    const pesan =
      "Halo Rahmat Group, saya ingin memesan:\n\n" +
      "Produk : " + produk.nama + "\n" +
      "Harga  : " + formatRupiah(produk.harga) + "\n" +
      "Ukuran : " + (ukuranTerpilih || "Belum dipilih") + "\n" +
      "Jumlah : 1\n\n" +
      "Mohon informasi ketersediaan dan cara pembayarannya. Terima kasih 🙏";

    const noWA = nomor_wa || "6285608433105";
    const url = "https://wa.me/" + noWA + "?text=" + encodeURIComponent(pesan);
    window.open(url, "_blank");
  };

  return (
    <div className="card h-100 shadow-sm border-0 produk-card">
      <div className="position-relative" style={{ width: "100%", aspectRatio: "1 / 1" }}>
        <Image
          src={imgSrc}
          alt={produk.nama || "Peci Rahmat Group"}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="card-img-top object-fit-cover"
          onError={() => setImgSrc("/gambar/placeholder.svg")}
        />
        {!produkTersedia && (
          <span className="position-absolute top-0 end-0 badge bg-danger m-2 px-3 py-2">
            Stok habis
          </span>
        )}
        {produkTersedia && produk.promo && (
          <span className="position-absolute top-0 start-0 badge bg-danger m-2 px-2 py-1">
            {produk.promo.label}
          </span>
        )}
      </div>

      <div className="card-body d-flex flex-column">
        <div className="mb-2">
          {produkTersedia ? (
            <span className="badge-tersedia">✓ Tersedia</span>
          ) : (
            <span className="badge-tersedia" style={{ background: "#f8d7da", color: "#721c24" }}>
              Stok habis
            </span>
          )}
        </div>

        <h5 className="card-title fw-bold text-dark mb-2">{produk.nama}</h5>

        <div className="mb-3">
          {produk.promo && produk.harga < produk.hargaAsli ? (
            <div>
              <del className="text-muted d-block" style={{ fontSize: "0.78rem" }}>
                {formatRupiah(produk.hargaAsli)}
              </del>
              <div className="d-flex align-items-center justify-content-between gap-2">
                <span className="harga mb-0">{formatRupiah(produk.harga)}</span>
                <span className="badge bg-danger ms-auto">{produk.promo.label}</span>
              </div>
            </div>
          ) : (
            <p className="harga mb-0">{formatRupiah(produk.harga)}</p>
          )}
        </div>

        <div className="mb-3">
          <div className="d-flex justify-content-between align-items-center mb-1">
            <label className="form-label small fw-bold text-muted mb-0">Pilih Ukuran:</label>
            {stokUkuranTerpilih > 0 && stokUkuranTerpilih <= 5 && (
              <span className="badge bg-warning text-dark small" style={{ fontSize: "0.72rem" }}>
                Sisa {stokUkuranTerpilih}
              </span>
            )}
            {ukuranHabis && (
              <span className="badge bg-danger small" style={{ fontSize: "0.72rem" }}>
                Habis
              </span>
            )}
          </div>

          <select
            className="form-select form-select-sm"
            value={ukuranTerpilih}
            disabled={!produkTersedia}
            onChange={(e) => setUkuranTerpilih(e.target.value)}
          >
            {listUkuran.map((item) => {
              const habis = item.stok <= 0;
              let keteranganStok = "";
              if (habis) {
                keteranganStok = " (Habis)";
              } else if (item.stok <= 5) {
                keteranganStok = ` (Sisa ${item.stok})`;
              }

              return (
                <option key={item.ukuran} value={item.ukuran} disabled={habis}>
                  {item.ukuran} {keteranganStok}
                </option>
              );
            })}
          </select>
        </div>

        <div className="mt-auto d-flex flex-column gap-2">
          {produkTersedia ? (
            <>
              <button
                type="button"
                className="btn btn-rahmat w-100"
                disabled={ukuranHabis}
                onClick={() =>
                  tambahKeKeranjang(
                    {
                      ...produk,
                      stok: stokUkuranTerpilih,
                    },
                    ukuranTerpilih,
                    1
                  )
                }
              >
                <i className="bi bi-cart-plus me-1"></i> + Keranjang
              </button>
              <button
                type="button"
                className="btn-wa w-100 text-center justify-content-center"
                disabled={ukuranHabis}
                onClick={pesanViaWA}
              >
                <i className="bi bi-whatsapp me-1"></i> Chat WhatsApp
              </button>
            </>
          ) : (
            <button type="button" className="btn btn-secondary w-100" disabled>
              Stok Habis
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
