"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { buatSupabaseBrowser } from "@/lib/supabase/client";
import { formatRupiah } from "@/lib/format";
import { susunPesanAdmin } from "@/lib/pesan";
import { BadgeStatus } from "@/components/admin/PesananAdminClient";

function formatTanggalWIB(iso) {
  if (!iso) return "-";
  return (
    new Intl.DateTimeFormat("id-ID", {
      timeZone: "Asia/Jakarta",
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso)) + " WIB"
  );
}

export default function DetailPesananClient({ pesananAwal, items = [] }) {
  const router = useRouter();
  const [status, setStatus] = useState(pesananAwal.status);
  const [catatanAdmin, setCatatanAdmin] = useState(pesananAwal.catatan_admin || "");
  const [sedangSimpanCatatan, setSedangSimpanCatatan] = useState(false);
  const [notifikasi, setNotifikasi] = useState({ tipe: "", teks: "" });

  const [modalStatus, setModalStatus] = useState({
    buka: false,
    targetStatus: "",
    judul: "",
    efekStok: "",
    sedangProses: false,
  });

  const [modalWA, setModalWA] = useState(false);
  const [sudahSalin, setSudahSalin] = useState(false);

  const teksPesanWA = susunPesanAdmin(pesananAwal, items, status);
  const urlWA = `https://wa.me/${pesananAwal.nomor_wa}?text=${encodeURIComponent(teksPesanWA)}`;

  const handleSalinPesan = async () => {
    try {
      await navigator.clipboard.writeText(teksPesanWA);
      setSudahSalin(true);
      setTimeout(() => setSudahSalin(false), 2000);
    } catch {
      setNotifikasi({ tipe: "error", teks: "Gagal menyalin pesan ke clipboard." });
    }
  };

  const bukaModalUbahStatus = (targetStatus) => {
    let judul = "Konfirmasi Perubahan Status";
    let efekStok = "";

    if (status === "baru" && targetStatus === "dikonfirmasi") {
      judul = "Konfirmasi Pesanan";
      efekStok = "Stok akan dikurangi sesuai jumlah item pada pesanan ini.";
    } else if (status === "dikonfirmasi" && targetStatus === "batal") {
      judul = "Batalkan Pesanan";
      efekStok = "Stok akan dikembalikan sesuai jumlah item pada pesanan ini.";
    } else if (status === "baru" && targetStatus === "batal") {
      judul = "Batalkan Pesanan";
      efekStok = "Pesanan akan dibatalkan (stok belum dikurangi sehingga tidak berubah).";
    } else if (status === "dikonfirmasi" && targetStatus === "selesai") {
      judul = "Selesaikan Pesanan";
      efekStok = "Pesanan akan ditandai selesai (stok tetap).";
    }

    setNotifikasi({ tipe: "", teks: "" });
    setModalStatus({
      buka: true,
      targetStatus,
      judul,
      efekStok,
      sedangProses: false,
    });
  };

  const handleKonfirmasiStatus = async () => {
    setModalStatus((prev) => ({ ...prev, sedangProses: true }));
    setNotifikasi({ tipe: "", teks: "" });

    try {
      const supabase = buatSupabaseBrowser();
      const { error } = await supabase.rpc("ubah_status_pesanan", {
        p_pesanan_id: pesananAwal.id,
        p_status_baru: modalStatus.targetStatus,
      });

      if (error) {
        setNotifikasi({ tipe: "error", teks: error.message });
        setModalStatus((prev) => ({ ...prev, buka: false, sedangProses: false }));
        return;
      }

      setStatus(modalStatus.targetStatus);
      setModalStatus({ buka: false, targetStatus: "", judul: "", efekStok: "", sedangProses: false });
      setNotifikasi({
        tipe: "sukses",
        teks: `Status pesanan berhasil diubah menjadi "${modalStatus.targetStatus}".`,
      });
      router.refresh();
    } catch (err) {
      setNotifikasi({ tipe: "error", teks: "Terjadi kesalahan saat mengubah status pesanan." });
      setModalStatus((prev) => ({ ...prev, buka: false, sedangProses: false }));
    }
  };

  const handleSimpanCatatan = async (e) => {
    e.preventDefault();
    setNotifikasi({ tipe: "", teks: "" });
    setSedangSimpanCatatan(true);

    try {
      const supabase = buatSupabaseBrowser();
      const { error } = await supabase.rpc("simpan_catatan_pesanan", {
        p_pesanan_id: pesananAwal.id,
        p_catatan: catatanAdmin,
      });

      if (error) {
        setNotifikasi({ tipe: "error", teks: error.message });
        return;
      }

      setNotifikasi({ tipe: "sukses", teks: "Catatan admin berhasil disimpan." });
      router.refresh();
    } catch (err) {
      setNotifikasi({ tipe: "error", teks: "Gagal menyimpan catatan admin." });
    } finally {
      setSedangSimpanCatatan(false);
    }
  };

  return (
    <div>
      <div className="panel-judul-area d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <div className="mb-2">
            <Link href="/admin/pesanan" className="text-decoration-none small" style={{ color: "var(--hijau-aksen)" }}>
              &larr; Kembali ke Daftar Pesanan
            </Link>
          </div>
          <h1 className="panel-judul d-flex align-items-center gap-2 flex-wrap">
            <span>{pesananAwal.kode_pesanan}</span>
            <BadgeStatus status={status} />
          </h1>
          <p className="panel-subjudul">Dibuat pada {formatTanggalWIB(pesananAwal.dibuat_pada)}</p>
        </div>

        <button
          type="button"
          className="btn btn-success btn-sm"
          onClick={() => {
            setSudahSalin(false);
            setModalWA(true);
          }}
        >
          <i className="bi bi-whatsapp me-1"></i> Hubungi pembeli
        </button>
      </div>

      {notifikasi.teks && (
        <div
          className={`alert ${notifikasi.tipe === "error" ? "alert-danger" : "alert-success"} py-2 small mb-3`}
          role="alert"
        >
          {notifikasi.teks}
        </div>
      )}

      <div className="row g-4">
        {/* Data Pembeli & Aksi Status */}
        <div className="col-lg-5">
          <div className="kotak-tabel mb-4">
            <h6 className="kotak-tabel-judul">Data Pembeli</h6>
            <div className="small d-flex flex-column gap-2">
              <div>
                <span style={{ color: "var(--teks-redup)" }}>Nama:</span>{" "}
                <strong>{pesananAwal.nama_pemesan}</strong>
              </div>
              <div>
                <span style={{ color: "var(--teks-redup)" }}>Nomor WA:</span>{" "}
                <strong>{pesananAwal.nomor_wa}</strong>
              </div>
              <div>
                <span style={{ color: "var(--teks-redup)" }}>Alamat:</span>{" "}
                <span>{pesananAwal.alamat || "-"}</span>
              </div>
              <div>
                <span style={{ color: "var(--teks-redup)" }}>Catatan Pembeli:</span>{" "}
                <span>{pesananAwal.catatan || "-"}</span>
              </div>
            </div>
          </div>

          {/* Aksi Status */}
          {(status === "baru" || status === "dikonfirmasi") && (
            <div className="kotak-tabel mb-4">
              <h6 className="kotak-tabel-judul">Aksi Status Pesanan</h6>
              <div className="d-flex flex-wrap gap-2">
                {status === "baru" && (
                  <>
                    <button
                      type="button"
                      className="btn-simpan btn-sm"
                      onClick={() => bukaModalUbahStatus("dikonfirmasi")}
                    >
                      Konfirmasi
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm"
                      onClick={() => bukaModalUbahStatus("batal")}
                    >
                      Batalkan
                    </button>
                  </>
                )}
                {status === "dikonfirmasi" && (
                  <>
                    <button
                      type="button"
                      className="btn-simpan btn-sm"
                      onClick={() => bukaModalUbahStatus("selesai")}
                    >
                      Tandai Selesai
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm"
                      onClick={() => bukaModalUbahStatus("batal")}
                    >
                      Batalkan
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Catatan Admin */}
          <form onSubmit={handleSimpanCatatan} className="kotak-tabel">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h6 className="kotak-tabel-judul mb-0">Catatan Admin</h6>
              <span className="small" style={{ color: "var(--teks-redup)" }}>
                {catatanAdmin.length}/500
              </span>
            </div>
            <textarea
              rows={3}
              maxLength={500}
              className="form-input-admin mb-3"
              placeholder="Tulis catatan internal admin (resi, keterangan pembayaran, dll)..."
              value={catatanAdmin}
              onChange={(e) => setCatatanAdmin(e.target.value)}
            />
            <button type="submit" className="btn-simpan btn-sm" disabled={sedangSimpanCatatan}>
              {sedangSimpanCatatan ? "Menyimpan..." : "Simpan"}
            </button>
          </form>
        </div>

        {/* Daftar Item Pesanan */}
        <div className="col-lg-7">
          <div className="kotak-tabel">
            <h6 className="kotak-tabel-judul">Daftar Item Pesanan</h6>
            <table className="admin-tabel">
              <thead>
                <tr>
                  <th>Produk</th>
                  <th>Ukuran</th>
                  <th>Jumlah</th>
                  <th>Harga Satuan</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {items.map((itm) => (
                  <tr key={itm.id}>
                    <td className="fw-semibold">{itm.nama_produk}</td>
                    <td>{itm.ukuran}</td>
                    <td>{itm.jumlah}</td>
                    <td>
                      {itm.harga_asli > itm.harga_satuan && (
                        <del className="small me-2" style={{ color: "var(--teks-redup)" }}>
                          {formatRupiah(itm.harga_asli)}
                        </del>
                      )}
                      {formatRupiah(itm.harga_satuan)}
                    </td>
                    <td className="fw-semibold">{formatRupiah(itm.subtotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="d-flex justify-content-between align-items-center mt-3 pt-3 border-top border-secondary">
              <span className="fw-bold">Total Pesanan</span>
              <span className="fs-5 fw-bold" style={{ color: "var(--hijau-aksen)" }}>
                {formatRupiah(pesananAwal.total_harga)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Konfirmasi Perubahan Status */}
      {modalStatus.buka && (
        <div
          className="modal show d-block"
          style={{ backgroundColor: "rgba(0,0,0,0.65)" }}
          tabIndex="-1"
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content bg-dark text-white border-secondary">
              <div className="modal-header border-secondary">
                <h5 className="modal-title">{modalStatus.judul}</h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  disabled={modalStatus.sedangProses}
                  onClick={() => setModalStatus((prev) => ({ ...prev, buka: false }))}
                ></button>
              </div>
              <div className="modal-body">
                <p className="mb-2">
                  Ubah status pesanan <strong>{pesananAwal.kode_pesanan}</strong> menjadi{" "}
                  <strong>{modalStatus.targetStatus}</strong>?
                </p>
                <div className="alert alert-warning small mb-0">{modalStatus.efekStok}</div>
              </div>
              <div className="modal-footer border-secondary">
                <button
                  type="button"
                  className="btn btn-outline-light btn-sm"
                  disabled={modalStatus.sedangProses}
                  onClick={() => setModalStatus((prev) => ({ ...prev, buka: false }))}
                >
                  Batal
                </button>
                <button
                  type="button"
                  className="btn-simpan btn-sm"
                  disabled={modalStatus.sedangProses}
                  onClick={handleKonfirmasiStatus}
                >
                  {modalStatus.sedangProses ? "Memproses..." : "Ya, Lanjutkan"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Modal Pratinjau Pesan WhatsApp */}
      {modalWA && (
        <div
          className="modal show d-block"
          style={{ backgroundColor: "rgba(0,0,0,0.65)" }}
          tabIndex="-1"
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content bg-dark text-white border-secondary">
              <div className="modal-header border-secondary">
                <h5 className="modal-title">Pratinjau Pesan WhatsApp ({status})</h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setModalWA(false)}
                ></button>
              </div>
              <div className="modal-body">
                <pre
                  className="form-input-admin small mb-0"
                  style={{ whiteSpace: "pre-wrap", fontFamily: "inherit", maxHeight: "320px", overflowY: "auto" }}
                >
                  {teksPesanWA}
                </pre>
              </div>
              <div className="modal-footer border-secondary">
                <button
                  type="button"
                  className="btn btn-outline-light btn-sm"
                  onClick={handleSalinPesan}
                >
                  {sudahSalin ? "✓ Tersalin" : "Salin pesan"}
                </button>
                <a
                  href={urlWA}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-success btn-sm"
                >
                  <i className="bi bi-whatsapp me-1"></i> Buka WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
