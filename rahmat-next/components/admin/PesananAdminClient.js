"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { buatSupabaseBrowser } from "@/lib/supabase/client";
import { formatRupiah } from "@/lib/format";

const PER_HALAMAN = 20;

const STATUS_BADGE = {
  baru: { label: "Baru", style: { background: "#1e3a8a", color: "#93c5fd" } },
  dikonfirmasi: { label: "Dikonfirmasi", className: "badge-kuning" },
  selesai: { label: "Selesai", className: "badge-hijau" },
  batal: { label: "Batal", className: "badge-abu" },
};

function formatTanggalWIB(iso) {
  if (!iso) return "-";
  return (
    new Intl.DateTimeFormat("id-ID", {
      timeZone: "Asia/Jakarta",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso)) + " WIB"
  );
}

export function BadgeStatus({ status }) {
  const info = STATUS_BADGE[status] || { label: status, className: "badge-abu" };
  if (info.style) {
    return (
      <span
        style={{
          ...info.style,
          padding: "3px 10px",
          borderRadius: "20px",
          fontSize: "0.75rem",
          fontWeight: 600,
          display: "inline-block",
        }}
      >
        {info.label}
      </span>
    );
  }
  return <span className={info.className}>{info.label}</span>;
}

export default function PesananAdminClient() {
  const [daftarPesanan, setDaftarPesanan] = useState([]);
  const [totalData, setTotalData] = useState(0);
  const [jumlahBaru, setJumlahBaru] = useState(0);
  const [halaman, setHalaman] = useState(1);
  const [filterStatus, setFilterStatus] = useState("semua");
  const [kataCari, setKataCari] = useState("");
  const [sedangMuat, setSedangMuat] = useState(true);
  const [pesanError, setPesanError] = useState("");

  const muatPesanan = useCallback(async () => {
    setSedangMuat(true);
    setPesanError("");
    try {
      const supabase = buatSupabaseBrowser();
      const dari = (halaman - 1) * PER_HALAMAN;
      const sampai = dari + PER_HALAMAN - 1;

      let query = supabase
        .from("pesanan")
        .select("id, kode_pesanan, nama_pemesan, total_harga, status, dibuat_pada", {
          count: "exact",
        })
        .order("dibuat_pada", { ascending: false })
        .range(dari, sampai);

      if (filterStatus !== "semua") {
        query = query.eq("status", filterStatus);
      }

      const qBersih = kataCari.trim().replace(/[,()%_\\]/g, "");
      if (qBersih) {
        query = query.or(
          `nama_pemesan.ilike.%${qBersih}%,kode_pesanan.ilike.%${qBersih}%`
        );
      }

      const [{ data, count, error }, { count: countBaru, error: errBaru }] = await Promise.all([
        query,
        supabase
          .from("pesanan")
          .select("id", { count: "exact", head: true })
          .eq("status", "baru"),
      ]);

      if (error || errBaru) {
        setPesanError(error?.message || errBaru?.message || "Gagal memuat data pesanan.");
        return;
      }

      setDaftarPesanan(data || []);
      setTotalData(count || 0);
      setJumlahBaru(countBaru || 0);
    } catch (err) {
      setPesanError("Terjadi kesalahan saat memuat daftar pesanan.");
    } finally {
      setSedangMuat(false);
    }
  }, [halaman, filterStatus, kataCari]);

  useEffect(() => {
    muatPesanan();
  }, [muatPesanan]);

  const totalHalaman = Math.max(1, Math.ceil(totalData / PER_HALAMAN));

  return (
    <div>
      <div className="panel-judul-area d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <h1 className="panel-judul d-flex align-items-center gap-2">
            <span>📦 Pesanan</span>
            <span
              style={{
                background: "#1e3a8a",
                color: "#93c5fd",
                padding: "3px 12px",
                borderRadius: "20px",
                fontSize: "0.82rem",
                fontWeight: 600,
              }}
            >
              {jumlahBaru} Baru
            </span>
          </h1>
          <p className="panel-subjudul">Kelola pesanan masuk, konfirmasi stok, dan status pengiriman</p>
        </div>
        <button type="button" className="btn btn-outline-light btn-sm" onClick={muatPesanan} disabled={sedangMuat}>
          {sedangMuat ? "Memuat..." : "↻ Muat ulang"}
        </button>
      </div>

      {pesanError && (
        <div className="alert alert-danger py-2 small mb-3" role="alert">
          {pesanError}
        </div>
      )}

      {/* Filter Status & Pencarian */}
      <div className="kotak-tabel mb-3" style={{ padding: "16px 20px" }}>
        <div className="row g-3 align-items-center">
          <div className="col-lg-6 d-flex flex-wrap gap-2">
            {[
              { key: "semua", label: "Semua" },
              { key: "baru", label: "Baru" },
              { key: "dikonfirmasi", label: "Dikonfirmasi" },
              { key: "selesai", label: "Selesai" },
              { key: "batal", label: "Batal" },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                className={`btn btn-sm ${
                  filterStatus === tab.key ? "btn-success" : "btn-outline-light"
                }`}
                onClick={() => {
                  setFilterStatus(tab.key);
                  setHalaman(1);
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div className="col-lg-6">
            <input
              type="text"
              className="form-input-admin"
              placeholder="Cari nama pemesan atau kode pesanan..."
              value={kataCari}
              onChange={(e) => {
                setKataCari(e.target.value);
                setHalaman(1);
              }}
            />
          </div>
        </div>
      </div>

      {sedangMuat ? (
        <div className="kotak-tabel text-center py-5">Memuat daftar pesanan...</div>
      ) : daftarPesanan.length === 0 ? (
        <div className="kotak-tabel text-center py-5">Belum ada pesanan yang sesuai.</div>
      ) : (
        <>
          {/* Tabel Desktop */}
          <div className="kotak-tabel d-none d-md-block">
            <table className="admin-tabel">
              <thead>
                <tr>
                  <th>Kode Pesanan</th>
                  <th>Nama Pemesan</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Tanggal (WIB)</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {daftarPesanan.map((p) => (
                  <tr key={p.id}>
                    <td className="fw-semibold">{p.kode_pesanan}</td>
                    <td>{p.nama_pemesan}</td>
                    <td>{formatRupiah(p.total_harga)}</td>
                    <td>
                      <BadgeStatus status={p.status} />
                    </td>
                    <td className="small">{formatTanggalWIB(p.dibuat_pada)}</td>
                    <td>
                      <Link href={`/admin/pesanan/${p.id}`} className="btn btn-sm btn-outline-light">
                        Detail
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Kartu Mobile */}
          <div className="d-md-none d-flex flex-column gap-3">
            {daftarPesanan.map((p) => (
              <div key={p.id} className="kotak-tabel mb-0" style={{ padding: "16px" }}>
                <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                  <div>
                    <div className="fw-bold">{p.kode_pesanan}</div>
                    <div className="small" style={{ color: "var(--teks-redup)" }}>
                      {p.nama_pemesan}
                    </div>
                  </div>
                  <BadgeStatus status={p.status} />
                </div>
                <div className="d-flex justify-content-between align-items-center mt-2">
                  <div>
                    <div className="fw-semibold" style={{ color: "var(--hijau-aksen)" }}>
                      {formatRupiah(p.total_harga)}
                    </div>
                    <div className="small" style={{ color: "var(--teks-redup)", fontSize: "0.75rem" }}>
                      {formatTanggalWIB(p.dibuat_pada)}
                    </div>
                  </div>
                  <Link href={`/admin/pesanan/${p.id}`} className="btn btn-sm btn-outline-light">
                    Detail
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Paginasi 20 per halaman */}
          <div className="d-flex justify-content-between align-items-center mt-3">
            <span className="small" style={{ color: "var(--teks-redup)" }}>
              Halaman {halaman} dari {totalHalaman} ({totalData} pesanan)
            </span>
            <div className="d-flex gap-2">
              <button
                type="button"
                className="btn btn-sm btn-outline-light"
                disabled={halaman <= 1}
                onClick={() => setHalaman((h) => Math.max(1, h - 1))}
              >
                &larr; Sebelumnya
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline-light"
                disabled={halaman >= totalHalaman}
                onClick={() => setHalaman((h) => Math.min(totalHalaman, h + 1))}
              >
                Berikutnya &rarr;
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
