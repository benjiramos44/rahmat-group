"use client";

import { useState, useEffect } from "react";
import { usePengaturan } from "@/components/PengaturanProvider";
import { buatSupabaseBrowser } from "@/lib/supabase/client";
import { formatRupiah } from "@/lib/format";
import { NOMOR_WA_DEFAULT } from "@/lib/config";

export default function FormPesanan({ daftarProduk = [] }) {
  const [nama, setNama] = useState("");
  const [noHp, setNoHp] = useState("");
  const [produkDipilih, setProdukDipilih] = useState(
    daftarProduk[0] ? String(daftarProduk[0].id) : ""
  );
  const [ukuran, setUkuran] = useState("");
  const [jumlah, setJumlah] = useState(1);
  const [alamat, setAlamat] = useState("");
  const [catatan, setCatatan] = useState("");
  const [sedangMengirim, setSedangMengirim] = useState(false);
  const [pesanError, setPesanError] = useState("");
  const [kodeSukses, setKodeSukses] = useState("");
  const { nomor_wa } = usePengaturan();

  const itemProduk = daftarProduk.find((p) => String(p.id) === String(produkDipilih));
  const listUkuran = itemProduk?.ukuranList || [];

  // Update ukuran default saat produk berubah
  useEffect(() => {
    if (listUkuran.length > 0) {
      const pertamaTersedia = listUkuran.find((u) => u.stok > 0)?.ukuran || listUkuran[0].ukuran;
      setUkuran(pertamaTersedia);
    } else {
      setUkuran("");
    }
  }, [produkDipilih, daftarProduk]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setPesanError("");
    setKodeSukses("");

    if (!produkDipilih || !ukuran) {
      setPesanError("Silakan pilih produk dan ukuran yang tersedia.");
      return;
    }

    setSedangMengirim(true);
    try {
      const supabase = buatSupabaseBrowser();
      const { data, error } = await supabase.rpc("buat_pesanan", {
        p_nama: nama,
        p_nomor_wa: noHp,
        p_alamat: alamat,
        p_catatan: catatan,
        p_items: [
          {
            produk_id: Number(produkDipilih),
            ukuran,
            jumlah: Number(jumlah),
          },
        ],
      });

      if (error || !data) {
        setPesanError(error?.message || "Gagal membuat pesanan. Silakan periksa data Anda.");
        return;
      }

      const rincianItem = (data.items || [])
        .map(
          (itm, idx) =>
            `${idx + 1}. ${itm.nama_produk} (${itm.ukuran}) x ${itm.jumlah} = ${formatRupiah(itm.subtotal)}`
        )
        .join("\n");

      const teksWA =
        `Halo Rahmat Group, saya ingin memesan:\n\n` +
        `Kode Pesanan : ${data.kode_pesanan}\n` +
        `Nama         : ${nama.trim()}\n` +
        `No. WA       : ${noHp.trim()}\n` +
        (alamat.trim() ? `Alamat       : ${alamat.trim()}\n` : "") +
        `\nRincian Pesanan:\n${rincianItem}\n\n` +
        `Total        : ${formatRupiah(data.total_harga)}\n` +
        (catatan.trim() ? `Catatan      : ${catatan.trim()}\n\n` : "\n") +
        `Mohon dikonfirmasi ketersediaan dan pembayarannya. Terima kasih 🙏`;

      setKodeSukses(data.kode_pesanan);
      const noWA = nomor_wa || NOMOR_WA_DEFAULT;
      const url = "https://wa.me/" + noWA + "?text=" + encodeURIComponent(teksWA);
      window.open(url, "_blank");
    } catch (err) {
      setPesanError("Terjadi kesalahan jaringan saat mengirim pesanan.");
    } finally {
      setSedangMengirim(false);
    }
  };

  return (
    <div className="form-section p-4 border rounded-3 bg-white shadow-sm mt-4">
      <h5 className="fw-bold mb-4" style={{ color: "#1a4731" }}>
        <i className="bi bi-pencil-square me-2"></i>Form Pemesanan
      </h5>

      {pesanError && (
        <div className="alert alert-danger py-2 small" role="alert">
          {pesanError}
        </div>
      )}

      {kodeSukses && (
        <div className="alert alert-success py-2 small" role="alert">
          Pesanan berhasil dibuat dengan kode <strong>{kodeSukses}</strong> dan diteruskan ke WhatsApp.
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label htmlFor="nama" className="form-label small fw-bold">
            Nama Lengkap *
          </label>
          <input
            type="text"
            className="form-control"
            id="nama"
            value={nama}
            minLength={2}
            maxLength={100}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Contoh: Budi Santoso"
            required
          />
        </div>

        <div className="mb-3">
          <label htmlFor="noHp" className="form-label small fw-bold">
            Nomor HP / WhatsApp *
          </label>
          <input
            type="tel"
            className="form-control"
            id="noHp"
            value={noHp}
            maxLength={20}
            pattern="^[0-9+\-\s]{8,20}$"
            title="Masukkan nomor WhatsApp yang valid (08xx atau 628xx)"
            onChange={(e) => setNoHp(e.target.value)}
            placeholder="Contoh: 08123456789"
            required
          />
        </div>

        <div className="mb-3">
          <label htmlFor="produkDipilih" className="form-label small fw-bold">
            Produk yang Dipesan *
          </label>
          <select
            className="form-select"
            id="produkDipilih"
            value={produkDipilih}
            onChange={(e) => setProdukDipilih(e.target.value)}
            required
          >
            {daftarProduk.map((p) => (
              <option key={p.id} value={p.id} disabled={!p.tersedia}>
                {p.nama} {!p.tersedia ? "(Stok habis)" : ""}
              </option>
            ))}
          </select>
        </div>

        <div className="row g-3 mb-3">
          <div className="col-md-6">
            <label htmlFor="ukuran" className="form-label small fw-bold">
              Pilihan Ukuran *
            </label>
            <select
              className="form-select"
              id="ukuran"
              value={ukuran}
              onChange={(e) => setUkuran(e.target.value)}
              required
            >
              {listUkuran.map((item) => {
                const habis = item.stok <= 0;
                let ket = "";
                if (habis) ket = " (Habis)";
                else if (item.stok <= 5) ket = ` (Sisa ${item.stok})`;
                return (
                  <option key={item.ukuran} value={item.ukuran} disabled={habis}>
                    {item.ukuran} {ket}
                  </option>
                );
              })}
            </select>
          </div>

          <div className="col-md-6">
            <label htmlFor="jumlah" className="form-label small fw-bold">
              Jumlah (pcs) *
            </label>
            <input
              type="number"
              className="form-control"
              id="jumlah"
              min={1}
              max={50}
              value={jumlah}
              onChange={(e) => setJumlah(parseInt(e.target.value, 10) || 1)}
              required
            />
          </div>
        </div>

        <div className="mb-3">
          <label htmlFor="alamat" className="form-label small fw-bold">
            Alamat Pengiriman (Opsional)
          </label>
          <textarea
            className="form-control"
            id="alamat"
            rows="3"
            maxLength={300}
            value={alamat}
            onChange={(e) => setAlamat(e.target.value)}
            placeholder="Jalan, No. Rumah, RT/RW, Kelurahan, Kecamatan, Kota/Kabupaten"
          ></textarea>
        </div>

        <div className="mb-4">
          <label htmlFor="catatan" className="form-label small fw-bold">
            Catatan Tambahan (Opsional)
          </label>
          <input
            type="text"
            className="form-control"
            id="catatan"
            maxLength={300}
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
            placeholder="Contoh: Dikemas dalam kardus terpisah"
          />
        </div>

        <button type="submit" className="btn-wa btn w-100 py-2" disabled={sedangMengirim}>
          <i className="bi bi-whatsapp me-2"></i>
          {sedangMengirim ? "Memproses Pesanan..." : "Kirim Pesanan via WhatsApp"}
        </button>
      </form>
    </div>
  );
}
