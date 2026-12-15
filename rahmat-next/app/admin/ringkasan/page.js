import Link from "next/link";
import { buatSupabaseServer } from "@/lib/supabase/server";
import { formatRupiah } from "@/lib/format";
import { BadgeStatus } from "@/components/admin/PesananAdminClient";
import GrafikRingkasan from "@/components/admin/GrafikRingkasan";

export const metadata = {
  title: "Ringkasan - Panel Admin Rahmat Group",
};

export const dynamic = "force-dynamic";

function tanggalWIB(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function geserHariWIB(tglYMD, deltaHari) {
  const d = new Date(`${tglYMD}T00:00:00+07:00`);
  d.setUTCDate(d.getUTCDate() + deltaHari);
  return tanggalWIB(d);
}

function awalBulanWIBISO() {
  const hariIni = tanggalWIB();
  return new Date(`${hariIni.slice(0, 7)}-01T00:00:00+07:00`).toISOString();
}

/**
 * Mengambil seluruh baris pesanan secara bertahap (.range) agar tidak terpotong
 * batas default 1000 baris per permintaan Supabase.
 */
async function ambilSemuaPesananBertahap(supabase, selectFields, applyFilter) {
  let semua = [];
  let offset = 0;
  const batch = 1000;

  while (true) {
    let query = supabase.from("pesanan").select(selectFields);
    if (applyFilter) query = applyFilter(query);
    const { data, error } = await query.range(offset, offset + batch - 1);

    if (error || !data || data.length === 0) break;
    semua = semua.concat(data);
    if (data.length < batch) break;
    offset += batch;
  }

  return semua;
}

export default async function RingkasanPage() {
  const supabase = buatSupabaseServer();
  const hariIniWIB = tanggalWIB();
  const mulaiBulanISO = awalBulanWIBISO();
  const mulai30HariWIB = geserHariWIB(hariIniWIB, -29);
  const mulai30HariISO = new Date(`${mulai30HariWIB}T00:00:00+07:00`).toISOString();

  const [
    semuaPesananRingkas,
    pesanan30HariSelesai,
    pesananItemSelesai,
    { data: semuaProdukStok },
    { count: jumlahPelanggan },
    { data: pesananTerbaru },
  ] = await Promise.all([
    // PERINGATAN: Gunakan pengambilan bertahap .range() agar tidak terpotong batas 1000 baris Supabase
    ambilSemuaPesananBertahap(supabase, "status, total_harga, dibuat_pada"),
    ambilSemuaPesananBertahap(
      supabase,
      "total_harga, dibuat_pada",
      (q) => q.eq("status", "selesai").gte("dibuat_pada", mulai30HariISO)
    ),
    // Ambil item terjual dari pesanan selesai secara bertahap
    (async () => {
      let semua = [];
      let offset = 0;
      const batch = 1000;
      while (true) {
        const { data, error } = await supabase
          .from("pesanan_item")
          .select("nama_produk, jumlah, pesanan!inner(status)")
          .eq("pesanan.status", "selesai")
          .range(offset, offset + batch - 1);
        if (error || !data || data.length === 0) break;
        semua = semua.concat(data);
        if (data.length < batch) break;
        offset += batch;
      }
      return semua;
    })(),
    supabase
      .from("produk")
      .select("id, nama, aktif, produk_ukuran (id, ukuran, stok)")
      .order("id", { ascending: true }),
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase
      .from("pesanan")
      .select("id, kode_pesanan, nama_pemesan, total_harga, status")
      .order("dibuat_pada", { ascending: false })
      .limit(5),
  ]);

  // Agregasi kartu status & omzet bulan ini
  let pesananBaru = 0;
  let jumlahSelesaiBulanIni = 0;
  let omzetBulanIni = 0;
  const hitunganStatus = { baru: 0, dikonfirmasi: 0, selesai: 0, batal: 0 };

  semuaPesananRingkas.forEach((p) => {
    if (hitunganStatus[p.status] !== undefined) hitunganStatus[p.status] += 1;
    if (p.status === "baru") pesananBaru += 1;
    if (p.status === "selesai" && p.dibuat_pada >= mulaiBulanISO) {
      jumlahSelesaiBulanIni += 1;
      omzetBulanIni += p.total_harga || 0;
    }
  });

  // Agregasi grafik 1: Penjualan Harian 30 hari WIB (hari kosong tetap bernilai 0)
  const petaHarian = new Map();
  for (let i = 29; i >= 0; i--) {
    const tgl = geserHariWIB(hariIniWIB, -i);
    const dObj = new Date(`${tgl}T00:00:00+07:00`);
    petaHarian.set(tgl, {
      tanggalKey: tgl,
      tanggalSingkat: new Intl.DateTimeFormat("id-ID", {
        timeZone: "Asia/Jakarta",
        day: "2-digit",
        month: "short",
      }).format(dObj),
      tanggalLabel: new Intl.DateTimeFormat("id-ID", {
        timeZone: "Asia/Jakarta",
        day: "2-digit",
        month: "long",
        year: "numeric",
      }).format(dObj),
      omzet: 0,
      jumlahPesanan: 0,
    });
  }

  pesanan30HariSelesai.forEach((p) => {
    const tgl = tanggalWIB(new Date(p.dibuat_pada));
    const slot = petaHarian.get(tgl);
    if (slot) {
      slot.omzet += p.total_harga || 0;
      slot.jumlahPesanan += 1;
    }
  });
  const penjualan30Hari = Array.from(petaHarian.values());

  // Agregasi grafik 2: Pesanan per Status
  const pesananPerStatus = [
    { status: "baru", label: "Baru", jumlah: hitunganStatus.baru, warna: "#3b82f6" },
    { status: "dikonfirmasi", label: "Dikonfirmasi", jumlah: hitunganStatus.dikonfirmasi, warna: "#fbbf24" },
    { status: "selesai", label: "Selesai", jumlah: hitunganStatus.selesai, warna: "#4ade80" },
    { status: "batal", label: "Batal", jumlah: hitunganStatus.batal, warna: "#9ca3af" },
  ];

  // Agregasi grafik 3: Top 5 Produk Terlaris (gabung semua ukuran)
  const petaTerlaris = new Map();
  pesananItemSelesai.forEach((itm) => {
    const nama = itm.nama_produk || "Produk";
    petaTerlaris.set(nama, (petaTerlaris.get(nama) || 0) + (itm.jumlah || 0));
  });
  const produkTerlaris = Array.from(petaTerlaris.entries())
    .map(([nama, terjual]) => ({ nama, terjual }))
    .sort((a, b) => b.terjual - a.terjual)
    .slice(0, 5);

  // Agregasi produk & stok (kartu + grafik 4 + daftar isi ulang)
  const daftarProduk = semuaProdukStok || [];
  const produkAktif = daftarProduk.filter((p) => p.aktif).length;
  const stokPerProduk = daftarProduk.map((p) => {
    const totalStok = (p.produk_ukuran || []).reduce((acc, u) => acc + (u.stok || 0), 0);
    return { id: p.id, nama: p.nama, totalStok };
  });

  const daftarStokRendah = [];
  daftarProduk.forEach((p) => {
    (p.produk_ukuran || []).forEach((u) => {
      if (u.stok <= 5) {
        daftarStokRendah.push({
          id: u.id,
          ukuran: u.ukuran,
          stok: u.stok,
          produk: { id: p.id, nama: p.nama },
        });
      }
    });
  });
  daftarStokRendah.sort((a, b) => a.stok - b.stok);

  const jumlahHabis = daftarStokRendah.filter((u) => u.stok === 0).length;
  const jumlahMenipis = daftarStokRendah.filter((u) => u.stok > 0 && u.stok <= 5).length;

  const kartuStats = [
    { label: "Pesanan Baru", angka: pesananBaru, href: "/admin/pesanan", warna: "#93c5fd" },
    { label: "Selesai Bulan Ini", angka: jumlahSelesaiBulanIni, href: "/admin/pesanan", warna: "var(--hijau-aksen)" },
    { label: "Omzet Bulan Ini", angka: formatRupiah(omzetBulanIni), href: "/admin/laporan", warna: "var(--hijau-aksen)" },
    { label: "Produk Aktif", angka: produkAktif, href: "/admin/produk", warna: "var(--teks-putih)" },
    { label: "Stok Menipis (≤ 5)", angka: jumlahMenipis, href: "/admin/stok", warna: "#fbbf24" },
    { label: "Stok Habis (0)", angka: jumlahHabis, href: "/admin/stok", warna: "#f87171" },
    { label: "Jumlah Pelanggan", angka: jumlahPelanggan || 0, href: "/admin/pelanggan", warna: "var(--teks-putih)" },
  ];

  return (
    <div>
      <div className="panel-judul-area">
        <h1 className="panel-judul">📊 Ringkasan</h1>
        <p className="panel-subjudul">Pantauan cepat pesanan, omzet bulan ini, grafik performa, dan stok</p>
      </div>

      {/* Kartu Angka */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
          gap: "16px",
          marginBottom: "24px",
        }}
      >
        {kartuStats.map((k) => (
          <Link
            key={k.label}
            href={k.href}
            className="stat-box text-decoration-none"
            style={{ display: "block" }}
          >
            <span className="stat-angka" style={{ color: k.warna, fontSize: "1.45rem" }}>
              {k.angka}
            </span>
            <span className="stat-label">{k.label} &rarr;</span>
          </Link>
        ))}
      </div>

      {/* 4 Grafik Ringkasan (Recharts) */}
      <GrafikRingkasan
        penjualan30Hari={penjualan30Hari}
        pesananPerStatus={pesananPerStatus}
        produkTerlaris={produkTerlaris}
        stokPerProduk={stokPerProduk}
      />

      <div className="row g-4">
        {/* 5 Pesanan Terbaru */}
        <div className="col-lg-6">
          <div className="kotak-tabel h-100 mb-0">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="kotak-tabel-judul mb-0">5 Pesanan Terbaru</h6>
              <Link href="/admin/pesanan" className="small text-decoration-none" style={{ color: "var(--hijau-aksen)" }}>
                Lihat semua &rarr;
              </Link>
            </div>
            {!pesananTerbaru || pesananTerbaru.length === 0 ? (
              <p className="small mb-0" style={{ color: "var(--teks-redup)" }}>Belum ada pesanan.</p>
            ) : (
              <div className="table-responsive">
                <table className="admin-tabel">
                  <thead>
                    <tr>
                      <th style={{ whiteSpace: "nowrap" }}>Kode</th>
                      <th>Pembeli</th>
                      <th>Total</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pesananTerbaru.map((p) => (
                      <tr key={p.id}>
                        <td style={{ whiteSpace: "nowrap" }}>
                          <Link
                            href={`/admin/pesanan/${p.id}`}
                            className="text-decoration-none fw-semibold"
                            style={{ color: "var(--hijau-aksen)" }}
                          >
                            {p.kode_pesanan}
                          </Link>
                        </td>
                        <td>{p.nama_pemesan}</td>
                        <td style={{ whiteSpace: "nowrap" }}>{formatRupiah(p.total_harga)}</td>
                        <td>
                          <BadgeStatus status={p.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Produk Perlu Diisi Ulang */}
        <div className="col-lg-6">
          <div className="kotak-tabel h-100 mb-0">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="kotak-tabel-judul mb-0">Perlu Diisi Ulang (Stok ≤ 5)</h6>
              <Link href="/admin/stok" className="small text-decoration-none" style={{ color: "var(--hijau-aksen)" }}>
                Kelola stok &rarr;
              </Link>
            </div>
            {daftarStokRendah.length === 0 ? (
              <p className="small mb-0" style={{ color: "var(--teks-redup)" }}>Semua stok dalam kondisi aman.</p>
            ) : (
              <div className="table-responsive">
                <table className="admin-tabel">
                  <thead>
                    <tr>
                      <th>Produk</th>
                      <th>Ukuran</th>
                      <th>Sisa Stok</th>
                    </tr>
                  </thead>
                  <tbody>
                    {daftarStokRendah.map((u) => (
                      <tr key={u.id}>
                        <td>
                          <Link
                            href={u.produk?.id ? `/admin/produk/${u.produk.id}` : "/admin/stok"}
                            className="text-decoration-none fw-semibold"
                            style={{ color: "var(--teks-putih)" }}
                          >
                            {u.produk?.nama || "-"}
                          </Link>
                        </td>
                        <td>{u.ukuran}</td>
                        <td>
                          <span className={u.stok === 0 ? "badge-merah" : "badge-kuning"}>
                            {u.stok === 0 ? "Habis (0)" : `Sisa ${u.stok}`}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
