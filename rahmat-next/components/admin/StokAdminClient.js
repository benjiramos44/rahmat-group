"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { buatSupabaseBrowser } from "@/lib/supabase/client";
import { getGambarUrl } from "@/lib/gambar";

const STOK_MAKS = 100000;

export default function StokAdminClient() {
  const router = useRouter();
  const [daftarProduk, setDaftarProduk] = useState([]);
  const [inputStok, setInputStok] = useState({});
  const [sedangMuat, setSedangMuat] = useState(true);
  const [sedangSimpanId, setSedangSimpanId] = useState(null);
  const [sedangSimpanSemua, setSedangSimpanSemua] = useState(false);
  const [filterStatus, setFilterStatus] = useState("semua");
  const [kataCari, setKataCari] = useState("");
  const [notifikasi, setNotifikasi] = useState({ tipe: "", teks: "" });

  const muatStok = useCallback(async () => {
    setSedangMuat(true);
    try {
      const supabase = buatSupabaseBrowser();
      const { data, error } = await supabase
        .from("produk")
        .select(`
          id,
          nama,
          gambar_path,
          produk_ukuran (
            id,
            ukuran,
            stok
          )
        `)
        .order("id", { ascending: true });

      if (error) {
        setNotifikasi({ tipe: "error", teks: `Gagal memuat stok: ${error.message}` });
        return;
      }

      const produkTerurut = (data || []).map((p) => ({
        ...p,
        produk_ukuran: [...(p.produk_ukuran || [])].sort((a, b) => a.id - b.id),
      }));

      setDaftarProduk(produkTerurut);
      const awal = {};
      produkTerurut.forEach((p) => {
        p.produk_ukuran.forEach((u) => {
          awal[u.id] = String(u.stok);
        });
      });
      setInputStok(awal);
    } catch (err) {
      setNotifikasi({ tipe: "error", teks: "Terjadi kesalahan saat memuat data stok." });
    } finally {
      setSedangMuat(false);
    }
  }, []);

  useEffect(() => {
    muatStok();
  }, [muatStok]);

  const semuaUkuran = useMemo(
    () =>
      daftarProduk.flatMap((p) =>
        (p.produk_ukuran || []).map((u) => ({
          ...u,
          namaProduk: p.nama,
        }))
      ),
    [daftarProduk]
  );

  const barisBerubah = useMemo(
    () =>
      semuaUkuran.filter((u) => {
        const val = String(inputStok[u.id] ?? "").trim();
        if (!/^\d+$/.test(val)) return false;
        const angka = parseInt(val, 10);
        return angka >= 0 && angka <= STOK_MAKS && angka !== u.stok;
      }),
    [semuaUkuran, inputStok]
  );

  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (barisBerubah.length > 0 && !sedangSimpanSemua) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [barisBerubah.length, sedangSimpanSemua]);

  const ubahAngkaLokal = (id, delta) => {
    setInputStok((prev) => {
      const saatIni = parseInt(prev[id], 10);
      const nilaiDasar = Number.isNaN(saatIni) ? 0 : saatIni;
      const hasil = Math.min(STOK_MAKS, Math.max(0, nilaiDasar + delta));
      return { ...prev, [id]: String(hasil) };
    });
  };

  const handleInputChange = (id, value) => {
    if (value === "") {
      setInputStok((prev) => ({ ...prev, [id]: "" }));
      return;
    }
    if (/^\d+$/.test(value)) {
      const angka = parseInt(value, 10);
      if (angka <= STOK_MAKS) {
        setInputStok((prev) => ({ ...prev, [id]: String(angka) }));
      }
    }
  };

  const handleSimpanBaris = async (row, namaProduk) => {
    setNotifikasi({ tipe: "", teks: "" });
    const nilaiStr = String(inputStok[row.id] ?? "").trim();

    if (!/^\d+$/.test(nilaiStr)) {
      setNotifikasi({ tipe: "error", teks: "Stok harus berupa bilangan bulat 0 sampai 100000." });
      return;
    }

    const stokBaru = parseInt(nilaiStr, 10);
    if (stokBaru < 0 || stokBaru > STOK_MAKS) {
      setNotifikasi({ tipe: "error", teks: "Stok harus antara 0 sampai 100000." });
      return;
    }

    setSedangSimpanId(row.id);
    try {
      const supabase = buatSupabaseBrowser();
      const { error } = await supabase
        .from("produk_ukuran")
        .update({ stok: stokBaru })
        .eq("id", row.id);

      if (error) {
        setNotifikasi({ tipe: "error", teks: `Gagal menyimpan stok: ${error.message}` });
        return;
      }

      setDaftarProduk((prev) =>
        prev.map((p) => ({
          ...p,
          produk_ukuran: p.produk_ukuran.map((u) =>
            u.id === row.id ? { ...u, stok: stokBaru } : u
          ),
        }))
      );
      setNotifikasi({
        tipe: "sukses",
        teks: `Stok "${namaProduk}" (${row.ukuran}) disimpan menjadi ${stokBaru}.`,
      });
      router.refresh();
    } catch (err) {
      setNotifikasi({ tipe: "error", teks: "Terjadi kesalahan saat menyimpan stok." });
    } finally {
      setSedangSimpanId(null);
    }
  };

  const handleSimpanSemua = async () => {
    if (barisBerubah.length === 0) return;
    setNotifikasi({ tipe: "", teks: "" });
    setSedangSimpanSemua(true);

    const supabase = buatSupabaseBrowser();
    let berhasil = 0;
    let gagal = 0;
    const petaBerhasil = new Map();

    for (const row of barisBerubah) {
      const stokBaru = parseInt(String(inputStok[row.id]).trim(), 10);
      const { error } = await supabase
        .from("produk_ukuran")
        .update({ stok: stokBaru })
        .eq("id", row.id);

      if (error) {
        gagal += 1;
      } else {
        berhasil += 1;
        petaBerhasil.set(row.id, stokBaru);
      }
    }

    if (petaBerhasil.size > 0) {
      setDaftarProduk((prev) =>
        prev.map((p) => ({
          ...p,
          produk_ukuran: p.produk_ukuran.map((u) =>
            petaBerhasil.has(u.id) ? { ...u, stok: petaBerhasil.get(u.id) } : u
          ),
        }))
      );
      router.refresh();
    }

    setNotifikasi({
      tipe: gagal > 0 ? "error" : "sukses",
      teks:
        gagal > 0
          ? `Tersimpan ${berhasil} ukuran, gagal ${gagal} ukuran.`
          : `Berhasil menyimpan semua (${berhasil} perubahan ukuran).`,
    });
    setSedangSimpanSemua(false);
  };

  const produkTersaring = useMemo(() => {
    const q = kataCari.trim().toLowerCase();
    return daftarProduk
      .filter((p) => (p.nama || "").toLowerCase().includes(q))
      .map((p) => {
        const ukuranCocok = (p.produk_ukuran || []).filter((u) => {
          if (filterStatus === "habis") return u.stok === 0;
          if (filterStatus === "menipis") return u.stok > 0 && u.stok <= 5;
          return true;
        });
        const totalStokProduk = (p.produk_ukuran || []).reduce((acc, u) => acc + (u.stok || 0), 0);
        return { ...p, ukuranCocok, totalStokProduk };
      })
      .filter((p) => p.ukuranCocok.length > 0);
  }, [daftarProduk, kataCari, filterStatus]);

  const totalUkuranTampil = produkTersaring.reduce((acc, p) => acc + p.ukuranCocok.length, 0);

  const renderBadgeStatus = (stok) => {
    if (stok === 0) return <span className="badge-merah">Habis</span>;
    if (stok <= 5) return <span className="badge-kuning">Menipis</span>;
    return <span className="badge-hijau">{stok}</span>;
  };

  const cekBerubah = (row) => {
    const val = String(inputStok[row.id] ?? "").trim();
    if (!/^\d+$/.test(val)) return false;
    return parseInt(val, 10) !== row.stok;
  };

  return (
    <div>
      <div className="panel-judul-area d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <h1 className="panel-judul">🏬 Stok &amp; Gudang</h1>
          <p className="panel-subjudul">Kelola stok per produk dan ukuran secara cepat</p>
        </div>
        <button
          type="button"
          className="btn-simpan"
          disabled={barisBerubah.length === 0 || sedangSimpanSemua}
          onClick={handleSimpanSemua}
        >
          {sedangSimpanSemua
            ? "Menyimpan..."
            : `Simpan semua perubahan (${barisBerubah.length})`}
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

      {/* Filter & Pencarian */}
      <div className="kotak-tabel mb-3" style={{ padding: "16px 20px" }}>
        <div className="row g-3 align-items-center">
          <div className="col-md-5">
            <input
              type="text"
              className="form-input-admin"
              placeholder="Cari nama produk..."
              value={kataCari}
              onChange={(e) => setKataCari(e.target.value)}
            />
          </div>
          <div className="col-md-7 d-flex flex-wrap justify-content-between justify-content-md-end align-items-center gap-2">
            <div className="d-flex flex-wrap gap-2">
              {[
                { key: "semua", label: "Semua" },
                { key: "menipis", label: "Menipis" },
                { key: "habis", label: "Habis" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  className={`btn btn-sm ${
                    filterStatus === tab.key ? "btn-success" : "btn-outline-light"
                  }`}
                  onClick={() => setFilterStatus(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <span className="small ms-md-2" style={{ color: "var(--teks-redup)" }}>
              {produkTersaring.length} produk ({totalUkuranTampil} ukuran)
            </span>
          </div>
        </div>
      </div>

      {sedangMuat ? (
        <div className="kotak-tabel text-center py-5">Memuat data stok...</div>
      ) : produkTersaring.length === 0 ? (
        <div className="kotak-tabel text-center py-5">Tidak ada produk yang cocok.</div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {produkTersaring.map((produk) => (
            <div key={produk.id} className="kotak-tabel mb-0" style={{ padding: "16px 20px" }}>
              {/* Header Grup Produk */}
              <div
                className="d-flex flex-wrap justify-content-between align-items-center gap-2 pb-3 mb-2"
                style={{ borderBottom: "1px solid var(--border-halus)" }}
              >
                <div className="d-flex align-items-center gap-3">
                  <img
                    src={getGambarUrl(produk.gambar_path)}
                    alt={produk.nama}
                    width={38}
                    height={38}
                    style={{ objectFit: "cover", borderRadius: "8px", flexShrink: 0 }}
                    onError={(e) => {
                      e.currentTarget.src = "/gambar/placeholder.svg";
                    }}
                  />
                  <span className="fw-bold">{produk.nama}</span>
                </div>
                <span className="badge-abu">Total stok: {produk.totalStokProduk}</span>
              </div>

              {/* Tabel Desktop (kontrol 1 baris) */}
              <div className="d-none d-md-block">
                <table className="admin-tabel">
                  <thead>
                    <tr>
                      <th>Ukuran</th>
                      <th>Status</th>
                      <th>Ubah Stok</th>
                      <th style={{ width: "120px" }}>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {produk.ukuranCocok.map((row) => {
                      const berubah = cekBerubah(row);
                      return (
                        <tr key={row.id} className={berubah ? "stok-baris-berubah" : ""}>
                          <td className="fw-semibold" style={{ whiteSpace: "nowrap" }}>
                            {row.ukuran}
                            {berubah && (
                              <span
                                className="ms-2 small"
                                style={{ color: "var(--aksen-emas)", fontSize: "0.74rem" }}
                              >
                                ● belum disimpan
                              </span>
                            )}
                          </td>
                          <td>{renderBadgeStatus(row.stok)}</td>
                          <td>
                            <div
                              className="d-inline-flex align-items-center flex-nowrap gap-1"
                              style={{ whiteSpace: "nowrap" }}
                            >
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-light"
                                style={{ padding: "4px 9px", fontSize: "0.8rem" }}
                                onClick={() => ubahAngkaLokal(row.id, -1)}
                              >
                                -1
                              </button>
                              <input
                                type="text"
                                inputMode="numeric"
                                className="form-input-admin text-center"
                                style={{ width: "68px", padding: "4px 6px", fontSize: "0.85rem" }}
                                value={inputStok[row.id] ?? "0"}
                                onChange={(e) => handleInputChange(row.id, e.target.value)}
                                aria-label={`Stok ${produk.nama} ${row.ukuran}`}
                              />
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-light"
                                style={{ padding: "4px 9px", fontSize: "0.8rem" }}
                                onClick={() => ubahAngkaLokal(row.id, 1)}
                              >
                                +1
                              </button>
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-light"
                                style={{ padding: "4px 9px", fontSize: "0.8rem" }}
                                onClick={() => ubahAngkaLokal(row.id, 10)}
                              >
                                +10
                              </button>
                            </div>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="btn-simpan btn-sm"
                              style={{
                                padding: "5px 14px",
                                fontSize: "0.82rem",
                                opacity: !berubah ? 0.5 : 1,
                              }}
                              disabled={!berubah || sedangSimpanId === row.id || sedangSimpanSemua}
                              onClick={() => handleSimpanBaris(row, produk.nama)}
                            >
                              {sedangSimpanId === row.id ? "..." : "Simpan"}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Tampilan Kartu 2 Tingkat Mobile (360px aman tanpa scroll horizontal) */}
              <div className="d-md-none d-flex flex-column gap-2 pt-1">
                {produk.ukuranCocok.map((row) => {
                  const berubah = cekBerubah(row);
                  return (
                    <div
                      key={row.id}
                      className={`p-2 rounded-3 ${berubah ? "stok-kartu-berubah" : ""}`}
                      style={{ border: "1px solid var(--border-halus)" }}
                    >
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className="fw-semibold small">
                          {row.ukuran}
                          {berubah && (
                            <span className="ms-2" style={{ color: "var(--aksen-emas)", fontSize: "0.72rem" }}>
                              ● belum disimpan
                            </span>
                          )}
                        </span>
                        {renderBadgeStatus(row.stok)}
                      </div>

                      <div className="d-flex justify-content-between align-items-center gap-2">
                        <div className="d-inline-flex align-items-center gap-1">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-light"
                            style={{ padding: "3px 8px", fontSize: "0.78rem" }}
                            onClick={() => ubahAngkaLokal(row.id, -1)}
                          >
                            -1
                          </button>
                          <input
                            type="text"
                            inputMode="numeric"
                            className="form-input-admin text-center"
                            style={{ width: "56px", padding: "3px 4px", fontSize: "0.82rem" }}
                            value={inputStok[row.id] ?? "0"}
                            onChange={(e) => handleInputChange(row.id, e.target.value)}
                            aria-label={`Stok ${produk.nama} ${row.ukuran}`}
                          />
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-light"
                            style={{ padding: "3px 8px", fontSize: "0.78rem" }}
                            onClick={() => ubahAngkaLokal(row.id, 1)}
                          >
                            +1
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-light"
                            style={{ padding: "3px 8px", fontSize: "0.78rem" }}
                            onClick={() => ubahAngkaLokal(row.id, 10)}
                          >
                            +10
                          </button>
                        </div>

                        <button
                          type="button"
                          className="btn-simpan btn-sm"
                          style={{
                            padding: "4px 10px",
                            fontSize: "0.78rem",
                            opacity: !berubah ? 0.5 : 1,
                          }}
                          disabled={!berubah || sedangSimpanId === row.id || sedangSimpanSemua}
                          onClick={() => handleSimpanBaris(row, produk.nama)}
                        >
                          {sedangSimpanId === row.id ? "..." : "Simpan"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
