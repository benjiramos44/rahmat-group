"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { buatSupabaseBrowser } from "@/lib/supabase/client";
import { formatRupiah } from "@/lib/format";
import { getGambarUrl, isStoragePath } from "@/lib/gambar";

export default function ProdukAdminClient() {
  const [daftarProduk, setDaftarProduk] = useState([]);
  const [sedangMuat, setSedangMuat] = useState(true);
  const [kataCari, setKataCari] = useState("");
  const [notifikasi, setNotifikasi] = useState({ tipe: "", teks: "" });
  const [sedangToggleId, setSedangToggleId] = useState(null);

  // State modal hapus
  const [modalHapus, setModalHapus] = useState({
    buka: false,
    produk: null,
    adaDiPesanan: false,
    sedangCek: false,
    sedangProses: false,
  });

  const muatProduk = useCallback(async () => {
    setSedangMuat(true);
    try {
      const supabase = buatSupabaseBrowser();
      const { data, error } = await supabase
        .from("produk")
        .select(`
          id,
          nama,
          harga,
          gambar_path,
          aktif,
          produk_ukuran (
            id,
            ukuran,
            stok
          )
        `)
        .order("id", { ascending: true });

      if (error) {
        setNotifikasi({ tipe: "error", teks: `Gagal memuat produk: ${error.message}` });
        return;
      }

      setDaftarProduk(data || []);
    } catch (err) {
      setNotifikasi({ tipe: "error", teks: "Terjadi kesalahan saat memuat daftar produk." });
    } finally {
      setSedangMuat(false);
    }
  }, []);

  useEffect(() => {
    muatProduk();
  }, [muatProduk]);

  const produkTersaring = daftarProduk.filter((p) =>
    p.nama.toLowerCase().includes(kataCari.trim().toLowerCase())
  );

  const ringkasUkuran = (ukuranList = []) => {
    if (ukuranList.length === 0) return "-";
    return ukuranList
      .map((u) => `${u.ukuran.split(" ")[0]}:${u.stok}`)
      .join(", ");
  };

  const hitungTotalStok = (ukuranList = []) =>
    ukuranList.reduce((acc, u) => acc + (u.stok || 0), 0);

  const handleToggleAktif = async (produk) => {
    const statusBaru = !produk.aktif;
    setSedangToggleId(produk.id);
    setNotifikasi({ tipe: "", teks: "" });

    try {
      const supabase = buatSupabaseBrowser();
      const { error } = await supabase
        .from("produk")
        .update({ aktif: statusBaru })
        .eq("id", produk.id);

      if (error) {
        setNotifikasi({ tipe: "error", teks: `Gagal mengubah status "${produk.nama}": ${error.message}` });
        return;
      }

      setDaftarProduk((prev) =>
        prev.map((item) => (item.id === produk.id ? { ...item, aktif: statusBaru } : item))
      );
      setNotifikasi({
        tipe: "sukses",
        teks: `Produk "${produk.nama}" berhasil ${statusBaru ? "diaktifkan" : "dinonaktifkan"}.`,
      });
    } catch (err) {
      setNotifikasi({ tipe: "error", teks: "Gagal memperbarui status produk." });
    } finally {
      setSedangToggleId(null);
    }
  };

  const bukaModalHapus = async (produk) => {
    setModalHapus({
      buka: true,
      produk,
      adaDiPesanan: false,
      sedangCek: true,
      sedangProses: false,
    });

    try {
      const supabase = buatSupabaseBrowser();
      const { count } = await supabase
        .from("pesanan_item")
        .select("id", { count: "exact", head: true })
        .eq("produk_id", produk.id);

      setModalHapus((prev) => ({
        ...prev,
        adaDiPesanan: (count || 0) > 0,
        sedangCek: false,
      }));
    } catch (err) {
      setModalHapus((prev) => ({ ...prev, sedangCek: false }));
    }
  };

  const tutupModalHapus = () => {
    if (modalHapus.sedangProses) return;
    setModalHapus({
      buka: false,
      produk: null,
      adaDiPesanan: false,
      sedangCek: false,
      sedangProses: false,
    });
  };

  const handleNonaktifkanSaja = async () => {
    const produk = modalHapus.produk;
    if (!produk) return;
    setModalHapus((prev) => ({ ...prev, sedangProses: true }));
    await handleToggleAktif({ ...produk, aktif: true });
    setModalHapus({
      buka: false,
      produk: null,
      adaDiPesanan: false,
      sedangCek: false,
      sedangProses: false,
    });
  };

  const handleHapusPermanen = async () => {
    const produk = modalHapus.produk;
    if (!produk) return;
    setModalHapus((prev) => ({ ...prev, sedangProses: true }));
    setNotifikasi({ tipe: "", teks: "" });

    try {
      const supabase = buatSupabaseBrowser();
      const { error } = await supabase.from("produk").delete().eq("id", produk.id);

      if (error) {
        setNotifikasi({ tipe: "error", teks: `Gagal menghapus "${produk.nama}": ${error.message}` });
        setModalHapus((prev) => ({ ...prev, sedangProses: false }));
        return;
      }

      if (isStoragePath(produk.gambar_path)) {
        await supabase.storage.from("produk").remove([produk.gambar_path]);
      }

      setDaftarProduk((prev) => prev.filter((item) => item.id !== produk.id));
      setNotifikasi({ tipe: "sukses", teks: `Produk "${produk.nama}" berhasil dihapus.` });
      setModalHapus({
        buka: false,
        produk: null,
        adaDiPesanan: false,
        sedangCek: false,
        sedangProses: false,
      });
    } catch (err) {
      setNotifikasi({ tipe: "error", teks: "Terjadi kesalahan saat menghapus produk." });
      setModalHapus((prev) => ({ ...prev, sedangProses: false }));
    }
  };

  return (
    <div>
      {/* Header Judul & Tombol Tambah */}
      <div className="panel-judul-area d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <h1 className="panel-judul">🎩 Produk</h1>
          <p className="panel-subjudul">Kelola katalog peci, harga, ukuran, dan status aktif</p>
        </div>
        <Link href="/admin/produk/baru" className="btn-simpan text-decoration-none">
          + Tambah Produk
        </Link>
      </div>

      {/* Notifikasi */}
      {notifikasi.teks && (
        <div
          className={`alert ${notifikasi.tipe === "error" ? "alert-danger" : "alert-success"} py-2 small mb-3`}
          role="alert"
        >
          {notifikasi.teks}
        </div>
      )}

      {/* Pencarian */}
      <div className="kotak-tabel mb-3" style={{ padding: "16px 20px" }}>
        <input
          type="text"
          className="form-input-admin"
          placeholder="Cari nama produk..."
          value={kataCari}
          onChange={(e) => setKataCari(e.target.value)}
        />
      </div>

      {sedangMuat ? (
        <div className="kotak-tabel text-center py-5">Memuat daftar produk...</div>
      ) : produkTersaring.length === 0 ? (
        <div className="kotak-tabel text-center py-5">
          {kataCari ? "Tidak ada produk yang cocok dengan pencarian." : "Belum ada produk."}
        </div>
      ) : (
        <>
          {/* Tampilan Tabel Desktop */}
          <div className="kotak-tabel d-none d-md-block">
            <table className="admin-tabel">
              <thead>
                <tr>
                  <th>Foto</th>
                  <th>Nama</th>
                  <th>Harga</th>
                  <th>Ukuran</th>
                  <th>Total Stok</th>
                  <th>Aktif</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {produkTersaring.map((p) => {
                  const totalStok = hitungTotalStok(p.produk_ukuran);
                  return (
                    <tr key={p.id}>
                      <td>
                        <img
                          src={getGambarUrl(p.gambar_path)}
                          alt={p.nama}
                          width={48}
                          height={48}
                          style={{ objectFit: "cover", borderRadius: "8px" }}
                          onError={(e) => {
                            e.currentTarget.src = "/gambar/placeholder.svg";
                          }}
                        />
                      </td>
                      <td className="fw-semibold">{p.nama}</td>
                      <td>{formatRupiah(p.harga)}</td>
                      <td className="small">{ringkasUkuran(p.produk_ukuran)}</td>
                      <td>
                        <span className={totalStok === 0 ? "badge-merah" : totalStok <= 5 ? "badge-kuning" : "badge-hijau"}>
                          {totalStok}
                        </span>
                      </td>
                      <td>
                        <div className="form-check form-switch m-0">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            role="switch"
                            checked={p.aktif}
                            disabled={sedangToggleId === p.id}
                            onChange={() => handleToggleAktif(p)}
                            aria-label={`Status aktif ${p.nama}`}
                          />
                        </div>
                      </td>
                      <td>
                        <div className="d-flex gap-2">
                          <Link
                            href={`/admin/produk/${p.id}`}
                            className="btn btn-sm btn-outline-light"
                          >
                            Edit
                          </Link>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => bukaModalHapus(p)}
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Tampilan Kartu Mobile */}
          <div className="d-md-none d-flex flex-column gap-3">
            {produkTersaring.map((p) => {
              const totalStok = hitungTotalStok(p.produk_ukuran);
              return (
                <div key={p.id} className="kotak-tabel mb-0" style={{ padding: "16px" }}>
                  <div className="d-flex gap-3 align-items-center mb-3">
                    <img
                      src={getGambarUrl(p.gambar_path)}
                      alt={p.nama}
                      width={56}
                      height={56}
                      style={{ objectFit: "cover", borderRadius: "8px", flexShrink: 0 }}
                      onError={(e) => {
                        e.currentTarget.src = "/gambar/placeholder.svg";
                      }}
                    />
                    <div className="flex-grow-1">
                      <div className="fw-bold">{p.nama}</div>
                      <div className="small" style={{ color: "var(--hijau-aksen)" }}>
                        {formatRupiah(p.harga)}
                      </div>
                    </div>
                    <div className="form-check form-switch m-0">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        role="switch"
                        checked={p.aktif}
                        disabled={sedangToggleId === p.id}
                        onChange={() => handleToggleAktif(p)}
                        aria-label={`Status aktif ${p.nama}`}
                      />
                    </div>
                  </div>
                  <div className="small mb-2" style={{ color: "var(--teks-redup)" }}>
                    Ukuran: {ringkasUkuran(p.produk_ukuran)}
                  </div>
                  <div className="d-flex justify-content-between align-items-center">
                    <span className={totalStok === 0 ? "badge-merah" : totalStok <= 5 ? "badge-kuning" : "badge-hijau"}>
                      Total Stok: {totalStok}
                    </span>
                    <div className="d-flex gap-2">
                      <Link href={`/admin/produk/${p.id}`} className="btn btn-sm btn-outline-light">
                        Edit
                      </Link>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => bukaModalHapus(p)}
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Modal Konfirmasi Hapus */}
      {modalHapus.buka && modalHapus.produk && (
        <div
          className="modal show d-block"
          style={{ backgroundColor: "rgba(0,0,0,0.65)" }}
          tabIndex="-1"
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content bg-dark text-white border-secondary">
              <div className="modal-header border-secondary">
                <h5 className="modal-title">Konfirmasi Hapus Produk</h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={tutupModalHapus}
                  disabled={modalHapus.sedangProses}
                ></button>
              </div>
              <div className="modal-body">
                {modalHapus.sedangCek ? (
                  <p className="mb-0 small">Memeriksa riwayat pesanan produk...</p>
                ) : modalHapus.adaDiPesanan ? (
                  <div className="alert alert-warning small mb-0">
                    Produk <strong>{modalHapus.produk.nama}</strong> pernah tercatat dalam riwayat pesanan.
                    Disarankan untuk menonaktifkannya saja agar katalog tetap rapi tanpa menghapus data produk.
                  </div>
                ) : (
                  <p className="mb-0">
                    Yakin ingin menghapus produk <strong>{modalHapus.produk.nama}</strong> beserta seluruh varian ukurannya?
                  </p>
                )}
              </div>
              <div className="modal-footer border-secondary">
                <button
                  type="button"
                  className="btn btn-outline-light btn-sm"
                  onClick={tutupModalHapus}
                  disabled={modalHapus.sedangProses}
                >
                  Batal
                </button>
                {!modalHapus.sedangCek && modalHapus.adaDiPesanan ? (
                  <>
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm"
                      onClick={handleHapusPermanen}
                      disabled={modalHapus.sedangProses}
                    >
                      Tetap Hapus
                    </button>
                    <button
                      type="button"
                      className="btn-simpan btn-sm"
                      onClick={handleNonaktifkanSaja}
                      disabled={modalHapus.sedangProses}
                    >
                      Nonaktifkan saja
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={handleHapusPermanen}
                    disabled={modalHapus.sedangCek || modalHapus.sedangProses}
                  >
                    {modalHapus.sedangProses ? "Menghapus..." : "Hapus Produk"}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
