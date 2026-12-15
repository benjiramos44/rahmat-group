"use client";

import { useState, useEffect } from "react";
import { useTheme } from "@/components/ThemeProvider";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
  BarChart,
  Bar,
} from "recharts";
import { formatRupiah } from "@/lib/format";

function potongTeks(teks, maks = 16) {
  const s = String(teks || "");
  return s.length > maks ? `${s.slice(0, maks - 1)}…` : s;
}

const TOOLTIP_STYLE = {
  backgroundColor: "#1e1f21",
  border: "1px solid rgba(255, 255, 255, 0.15)",
  borderRadius: "8px",
  color: "#ffffff",
  fontSize: "0.82rem",
};

function TooltipPenjualan({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  return (
    <div style={{ ...TOOLTIP_STYLE, padding: "10px 12px" }}>
      <div className="fw-bold mb-1">{item.tanggalLabel}</div>
      <div style={{ color: "#4ade80" }}>Omzet: {formatRupiah(item.omzet)}</div>
      <div style={{ color: "#d1d5db" }}>Pesanan selesai: {item.jumlahPesanan}</div>
    </div>
  );
}

function TooltipProduk({ active, payload, satuan = "pcs" }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  return (
    <div style={{ ...TOOLTIP_STYLE, padding: "10px 12px" }}>
      <div className="fw-bold mb-1">{item.nama}</div>
      <div style={{ color: "#4ade80" }}>
        Jumlah: {payload[0].value} {satuan}
      </div>
    </div>
  );
}

export default function GrafikRingkasan({
  penjualan30Hari = [],
  pesananPerStatus = [],
  produkTerlaris = [],
  stokPerProduk = [],
}) {
  const { tema } = useTheme();
  const [rentangHari, setRentangHari] = useState(7);
  const [siap, setSiap] = useState(false);

  const isTerang = tema === "terang";
  const warnaSumbu = isTerang ? "#1f3529" : "#e5e7eb";
  const warnaGrid = isTerang ? "rgba(26, 71, 49, 0.14)" : "rgba(255, 255, 255, 0.1)";
  const warnaGarisSumbu = isTerang ? "rgba(26, 71, 49, 0.24)" : "rgba(255, 255, 255, 0.18)";

  useEffect(() => {
    setSiap(true);
  }, []);

  const dataPenjualan =
    rentangHari === 7 ? penjualan30Hari.slice(-7) : penjualan30Hari;
  const adaPenjualan = dataPenjualan.some((d) => d.jumlahPesanan > 0);
  const totalStatus = pesananPerStatus.reduce((acc, s) => acc + s.jumlah, 0);

  if (!siap) {
    return (
      <div className="chart-dua-kolom mb-4">
        {[
          "Penjualan Harian",
          "Pesanan per Status",
          "Produk Terlaris",
          "Stok per Produk",
        ].map((judul) => (
          <div key={judul} className="kotak-chart mb-0">
            <h6 className="kotak-chart-judul">{judul}</h6>
            <div
              className="d-flex align-items-center justify-content-center small"
              style={{ height: "240px", color: "var(--teks-redup)" }}
            >
              Memuat...
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="chart-dua-kolom mb-4">
      {/* 1. Penjualan Harian */}
      <div className="kotak-chart mb-0" role="img" aria-label="Grafik Penjualan Harian">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <h6 className="kotak-chart-judul mb-0">Penjualan Harian</h6>
          <div className="d-flex gap-1">
            {[7, 30].map((hari) => (
              <button
                key={hari}
                type="button"
                className={`btn btn-sm ${
                  rentangHari === hari ? "btn-success" : "btn-outline-light"
                }`}
                style={{ padding: "2px 10px", fontSize: "0.75rem" }}
                onClick={() => setRentangHari(hari)}
              >
                {hari} hari
              </button>
            ))}
          </div>
        </div>

        {!adaPenjualan ? (
          <div
            className="d-flex align-items-center justify-content-center small"
            style={{ height: "250px", color: "var(--teks-redup)" }}
          >
            Belum ada data
          </div>
        ) : (
          <div style={{ width: "100%", height: "250px" }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dataPenjualan} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradOmzet" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4ade80" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#4ade80" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={warnaGrid} />
                <XAxis
                  dataKey="tanggalSingkat"
                  tick={{ fill: warnaSumbu, fontSize: 11 }}
                  axisLine={{ stroke: warnaGarisSumbu }}
                />
                <YAxis
                  tick={{ fill: warnaSumbu, fontSize: 11 }}
                  width={70}
                  tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}rb` : `${v}`)}
                  axisLine={{ stroke: warnaGarisSumbu }}
                />
                <Tooltip content={<TooltipPenjualan />} />
                <Area
                  type="monotone"
                  dataKey="omzet"
                  name="Omzet"
                  stroke="#4ade80"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#gradOmzet)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* 2. Pesanan per Status */}
      <div className="kotak-chart mb-0" role="img" aria-label="Grafik Pesanan per Status">
        <h6 className="kotak-chart-judul">Pesanan per Status</h6>
        {totalStatus === 0 ? (
          <div
            className="d-flex align-items-center justify-content-center small"
            style={{ height: "250px", color: "var(--teks-redup)" }}
          >
            Belum ada data
          </div>
        ) : (
          <div style={{ width: "100%", height: "250px" }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pesananPerStatus}
                  dataKey="jumlah"
                  nameKey="label"
                  cx="50%"
                  cy="45%"
                  innerRadius={52}
                  outerRadius={80}
                  paddingAngle={2}
                >
                  {pesananPerStatus.map((entry) => (
                    <Cell key={entry.status} fill={entry.warna} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={TOOLTIP_STYLE}
                  formatter={(value, name) => [`${value} pesanan`, name]}
                />
                <Legend
                  verticalAlign="bottom"
                  formatter={(value, entry) => (
                    <span style={{ color: warnaSumbu, fontSize: "0.78rem" }}>
                      {value} ({entry?.payload?.jumlah ?? 0})
                    </span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* 3. Produk Terlaris */}
      <div className="kotak-chart mb-0" role="img" aria-label="Grafik 5 Produk Terlaris">
        <h6 className="kotak-chart-judul">Produk Terlaris (Top 5)</h6>
        {produkTerlaris.length === 0 ? (
          <div
            className="d-flex align-items-center justify-content-center small"
            style={{ height: "250px", color: "var(--teks-redup)" }}
          >
            Belum ada data
          </div>
        ) : (
          <div style={{ width: "100%", height: "250px" }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={produkTerlaris}
                layout="vertical"
                margin={{ top: 6, right: 16, left: 6, bottom: 6 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={warnaGrid} />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tick={{ fill: warnaSumbu, fontSize: 11 }}
                  axisLine={{ stroke: warnaGarisSumbu }}
                />
                <YAxis
                  type="category"
                  dataKey="nama"
                  width={110}
                  tick={{ fill: warnaSumbu, fontSize: 11 }}
                  tickFormatter={(v) => potongTeks(v, 14)}
                  axisLine={{ stroke: warnaGarisSumbu }}
                />
                <Tooltip content={<TooltipProduk satuan="pcs" />} />
                <Bar dataKey="terjual" name="Terjual" fill="#4ade80" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* 4. Stok per Produk */}
      <div className="kotak-chart mb-0" role="img" aria-label="Grafik Stok per Produk">
        <h6 className="kotak-chart-judul">Stok per Produk</h6>
        {stokPerProduk.length === 0 ? (
          <div
            className="d-flex align-items-center justify-content-center small"
            style={{ height: "250px", color: "var(--teks-redup)" }}
          >
            Belum ada data
          </div>
        ) : (
          <div style={{ width: "100%", height: "250px" }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={stokPerProduk}
                margin={{ top: 8, right: 12, left: 0, bottom: 16 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={warnaGrid} />
                <XAxis
                  dataKey="nama"
                  tick={{ fill: warnaSumbu, fontSize: 10 }}
                  tickFormatter={(v) => potongTeks(v, 10)}
                  interval={0}
                  axisLine={{ stroke: warnaGarisSumbu }}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: warnaSumbu, fontSize: 11 }}
                  axisLine={{ stroke: warnaGarisSumbu }}
                />
                <Tooltip content={<TooltipProduk satuan="pcs" />} />
                <Bar dataKey="totalStok" name="Total Stok" radius={[6, 6, 0, 0]}>
                  {stokPerProduk.map((entry) => {
                    let warna = "#4ade80";
                    if (entry.totalStok === 0) warna = "#f87171";
                    else if (entry.totalStok <= 5) warna = "#fbbf24";
                    return <Cell key={entry.id} fill={warna} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
