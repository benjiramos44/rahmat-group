"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { buatSupabaseBrowser } from "@/lib/supabase/client";
import { formatRupiah } from "@/lib/format";
import { BadgeStatus } from "@/components/admin/PesananAdminClient";

function tanggalWIBHariIni() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function geserHariWIB(tglYMD, deltaHari) {
  const d = new Date(`${tglYMD}T00:00:00+07:00`);
  d.setUTCDate(d.getUTCDate() + deltaHari);
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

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

function keTanggalWIB(iso) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(iso));
}

function amanCSV(val) {
  let s = String(val ?? "");
  if (/^[=+\-@]/.test(s)) {
    s = "'" + s;
  }
  return `"${s.replace(/"/g, '""')}"`;
}

export default function LaporanAdminClient() {
  const hariIni = useMemo(() => tanggalWIBHariIni(), []);
  const [modePeriode, setModePeriode] = useState("bulan_ini");
  const [tglMulai, setTglMulai] = useState(`${hariIni.slice(0, 7)}-01`);
  const [tglSelesai, setTglSelesai] = useState(hariIni);
  const [daftarPesanan, setDaftarPesanan] = useState([]);
  const [sedangMuat, setSedangMuat] = useState(true);
  const [pesanError, setPesanError] = useState("");

  const pilihPreset = (preset) => {
    setModePeriode(preset);
    if (preset === "hari_ini") {
      setTglMulai(hariIni);
      setTglSelesai(hariIni);
    } else if (preset === "7_hari") {
      setTglMulai(geserHariWIB(hariIni, -6));
      setTglSelesai(hariIni);
    } else if (preset === "bulan_ini") {
      setTglMulai(`${hariIni.slice(0, 7)}-01`);
      setTglSelesai(hariIni);
    }
  };

  const muatLaporan = useCallback(async () => {
    if (!tglMulai || !tglSelesai) return;
    setSedangMuat(true);
    setPesanError("");

    try {
      const supabase = buatSupabaseBrowser();
      const mulaiISO = new Date(`${tglMulai}T00:00:00+07:00`).toISOString();
      const selesaiISO = new Date(`${tglSelesai}T23:59:59.999+07:00`).toISOString();

      let semua = [];
      let offset = 0;
      const batch = 1000;

      while (true) {
        const { data, error } = await supabase
          .from("pesanan")
          .select(`
            id,
            kode_pesanan,
            nama_pemesan,
            nomor_wa,
            status,
            total_harga,
            dibuat_pada,
            pesanan_item (
              nama_produk,
              ukuran,
              jumlah,
              subtotal
            )
          `)
          .gte("dibuat_pada", mulaiISO)
          .lte("dibuat_pada", selesaiISO)
          .order("dibuat_pada", { ascending: true })
          .range(offset, offset + batch - 1);

        if (error) {
          setPesanError(`Gagal memuat laporan: ${error.message}`);
          return;
        }

        const hasil = data || [];
        semua = semua.concat(hasil);
        if (hasil.length < batch) break;
        offset += batch;
      }

      setDaftarPesanan(semua);
    } catch (err) {
      setPesanError("Terjadi kesalahan saat memuat data laporan.");
    } finally {
      setSedangMuat(false);
    }
  }, [tglMulai, tglSelesai]);

  useEffect(() => {
    muatLaporan();
  }, [muatLaporan]);

  const pesananSelesai = useMemo(
    () => daftarPesanan.filter((p) => p.status === "selesai"),
    [daftarPesanan]
  );

  const totalPenjualan = useMemo(
    () => pesananSelesai.reduce((acc, p) => acc + (p.total_harga || 0), 0),
    [pesananSelesai]
  );

  const jumlahBatal = useMemo(
    () => daftarPesanan.filter((p) => p.status === "batal").length,
    [daftarPesanan]
  );

  const ringkasanStatus = useMemo(() => {
    const map = {
      baru: { jumlah: 0, total: 0 },
      dikonfirmasi: { jumlah: 0, total: 0 },
      selesai: { jumlah: 0, total: 0 },
      batal: { jumlah: 0, total: 0 },
    };
    daftarPesanan.forEach((p) => {
      if (map[p.status]) {
        map[p.status].jumlah += 1;
        map[p.status].total += p.total_harga || 0;
      }
    });
    return Object.entries(map);
  }, [daftarPesanan]);

  const produkTerlaris = useMemo(() => {
    const map = new Map();
    pesananSelesai.forEach((p) => {
      (p.pesanan_item || []).forEach((itm) => {
        const key = `${itm.nama_produk}__${itm.ukuran}`;
        const lama = map.get(key) || {
          nama: itm.nama_produk,
          ukuran: itm.ukuran,
          terjual: 0,
          pendapatan: 0,
        };
        lama.terjual += itm.jumlah || 0;
        lama.pendapatan += itm.subtotal || 0;
        map.set(key, lama);
      });
    });
    return Array.from(map.values()).sort((a, b) => b.terjual - a.terjual);
  }, [pesananSelesai]);

  const penjualanHarian = useMemo(() => {
    const map = new Map();
    pesananSelesai.forEach((p) => {
      const tgl = keTanggalWIB(p.dibuat_pada);
      map.set(tgl, (map.get(tgl) || 0) + (p.total_harga || 0));
    });
    return Array.from(map.entries()).map(([tanggal, total]) => ({ tanggal, total }));
  }, [pesananSelesai]);

  const maxHarian = Math.max(1, ...penjualanHarian.map((d) => d.total));

  const handleEksporCSV = () => {
    const header = ["Kode Pesanan", "Tanggal (WIB)", "Pembeli", "Nomor WA", "Status", "Total"];
    const baris = daftarPesanan.map((p) =>
      [
        amanCSV(p.kode_pesanan),
        amanCSV(formatTanggalWIB(p.dibuat_pada)),
        amanCSV(p.nama_pemesan),
        amanCSV(p.nomor_wa),
        amanCSV(p.status),
        amanCSV(p.total_harga),
      ].join(",")
    );

    const csv = "\uFEFF" + [header.map(amanCSV).join(","), ...baris].join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `laporan-pesanan-${tglMulai}-sd-${tglSelesai}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="panel-judul-area d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <h1 className="panel-judul">📈 Laporan</h1>
          <p className="panel-subjudul">Analisis penjualan, produk terlaris, dan ekspor CSV (zona waktu WIB)</p>
        </div>
        <button
          type="button"
          className="btn-simpan"
          disabled={sedangMuat || daftarPesanan.length === 0}
          onClick={handleEksporCSV}
        >
          ⬇ Ekspor CSV
        </button>
      </div>

      {pesanError && (
        <div className="alert alert-danger py-2 small mb-3" role="alert">
          {pesanError}
        </div>
      )}

      {/* Filter Periode */}
      <div className="kotak-tabel mb-4" style={{ padding: "16px 20px" }}>
        <div className="d-flex flex-wrap gap-2 mb-3">
          {[
            { key: "hari_ini", label: "Hari ini" },
            { key: "7_hari", label: "7 hari terakhir" },
            { key: "bulan_ini", label: "Bulan ini" },
            { key: "rentang", label: "Rentang tanggal" },
          ].map((p) => (
            <button
              key={p.key}
              type="button"
              className={`btn btn-sm ${modePeriode === p.key ? "btn-success" : "btn-outline-light"}`}
              onClick={() => pilihPreset(p.key)}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="row g-3 align-items-end">
          <div className="col-sm-4">
            <label className="form-label-admin">Dari Tanggal (WIB)</label>
            <input
              type="date"
              className="form-input-admin"
              value={tglMulai}
              onChange={(e) => {
                setModePeriode("rentang");
                setTglMulai(e.target.value);
              }}
            />
          </div>
          <div className="col-sm-4">
            <label className="form-label-admin">Sampai Tanggal (WIB)</label>
            <input
              type="date"
              className="form-input-admin"
              value={tglSelesai}
              onChange={(e) => {
                setModePeriode("rentang");
                setTglSelesai(e.target.value);
              }}
            />
          </div>
          <div className="col-sm-4">
            <button type="button" className="btn btn-outline-light w-100" onClick={muatLaporan} disabled={sedangMuat}>
              {sedangMuat ? "Memuat..." : "Terapkan Filter"}
            </button>
          </div>
        </div>
      </div>

      {/* Kartu Ringkasan */}
      <div className="stats-row">
        <div className="stat-box">
          <span className="stat-angka" style={{ color: "var(--teks-putih)" }}>{daftarPesanan.length}</span>
          <span className="stat-label">Jumlah Pesanan</span>
        </div>
        <div className="stat-box">
          <span className="stat-angka">{pesananSelesai.length}</span>
          <span className="stat-label">Pesanan Selesai</span>
        </div>
        <div className="stat-box">
          <span className="stat-angka" style={{ fontSize: "1.35rem" }}>{formatRupiah(totalPenjualan)}</span>
          <span className="stat-label">Total Penjualan (Selesai)</span>
        </div>
        <div className="stat-box">
          <span className="stat-angka" style={{ color: "#f87171" }}>{jumlahBatal}</span>
          <span className="stat-label">Pesanan Batal</span>
        </div>
      </div>

      {/* Grafik Batang Sederhana HTML/CSS */}
      <div className="kotak-chart">
        <h6 className="kotak-chart-judul">Penjualan Harian (Pesanan Selesai)</h6>
        {penjualanHarian.length === 0 ? (
          <p className="small mb-0" style={{ color: "var(--teks-redup)" }}>Belum ada penjualan selesai pada periode ini.</p>
        ) : (
          <div className="d-flex flex-column gap-2">
            {penjualanHarian.map((d) => {
              const persen = Math.max(4, Math.round((d.total / maxHarian) * 100));
              return (
                <div key={d.tanggal} className="d-flex align-items-center gap-3 small">
                  <div style={{ width: "92px", flexShrink: 0, color: "var(--teks-redup)" }}>{d.tanggal}</div>
                  <div className="flex-grow-1" style={{ background: "rgba(255,255,255,0.06)", borderRadius: "6px", height: "22px", overflow: "hidden" }}>
                    <div
                      style={{
                        width: `${persen}%`,
                        height: "100%",
                        background: "var(--hijau-kartu)",
                        borderRadius: "6px",
                      }}
                    />
                  </div>
                  <div style={{ width: "120px", textAlign: "right", flexShrink: 0 }} className="fw-semibold">
                    {formatRupiah(d.total)}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="row g-4">
        {/* Ringkasan per Status */}
        <div className="col-lg-5">
          <div className="kotak-tabel h-100 mb-0">
            <h6 className="kotak-tabel-judul">Ringkasan per Status</h6>
            <table className="admin-tabel">
              <thead>
                <tr>
                  <th>Status</th>
                  <th>Jumlah</th>
                  <th>Total Nilai</th>
                </tr>
              </thead>
              <tbody>
                {ringkasanStatus.map(([st, info]) => (
                  <tr key={st}>
                    <td><BadgeStatus status={st} /></td>
                    <td>{info.jumlah}</td>
                    <td>{formatRupiah(info.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Produk Terlaris */}
        <div className="col-lg-7">
          <div className="kotak-tabel h-100 mb-0">
            <h6 className="kotak-tabel-judul">Produk Terlaris (Pesanan Selesai)</h6>
            {produkTerlaris.length === 0 ? (
              <p className="small mb-0" style={{ color: "var(--teks-redup)" }}>Belum ada data produk terjual.</p>
            ) : (
              <table className="admin-tabel">
                <thead>
                  <tr>
                    <th>Produk</th>
                    <th>Ukuran</th>
                    <th>Terjual</th>
                    <th>Pendapatan</th>
                  </tr>
                </thead>
                <tbody>
                  {produkTerlaris.map((item) => (
                    <tr key={`${item.nama}-${item.ukuran}`}>
                      <td className="fw-semibold">{item.nama}</td>
                      <td>{item.ukuran}</td>
                      <td>{item.terjual}</td>
                      <td>{formatRupiah(item.pendapatan)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
