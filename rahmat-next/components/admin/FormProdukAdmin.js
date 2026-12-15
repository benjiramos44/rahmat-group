"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { buatSupabaseBrowser } from "@/lib/supabase/client";
import { getGambarUrl, isStoragePath } from "@/lib/gambar";

const TIPE_GAMBAR_DIIZINKAN = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
const UKURAN_MAKS_FILE = 2 * 1024 * 1024; // 2 MB

export default function FormProdukAdmin({ mode = "tambah", produkAwal = null }) {
  const router = useRouter();
  const isEdit = mode === "edit" && produkAwal;

  const [nama, setNama] = useState(isEdit ? produkAwal.nama : "");
  const [harga, setHarga] = useState(isEdit ? String(produkAwal.harga) : "");
  const [deskripsi, setDeskripsi] = useState(isEdit ? produkAwal.deskripsi || "" : "");
  const [aktif, setAktif] = useState(isEdit ? Boolean(produkAwal.aktif) : true);
  const [ukuranList, setUkuranList] = useState(
    isEdit && produkAwal.ukuranList?.length > 0
      ? produkAwal.ukuranList.map((u) => ({
          id: u.id,
          ukuran: u.ukuran,
          stok: String(u.stok),
        }))
      : [{ ukuran: "M (56)", stok: "10" }]
  );

  const [fileFoto, setFileFoto] = useState(null);
  const [pratinjauFoto, setPratinjauFoto] = useState(
    isEdit ? getGambarUrl(produkAwal.gambar_path) : "/gambar/placeholder.svg"
  );
  const [adaPerubahan, setAdaPerubahan] = useState(false);
  const [sedangSimpan, setSedangSimpan] = useState(false);
  const [pesanError, setPesanError] = useState("");

  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (adaPerubahan && !sedangSimpan) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [adaPerubahan, sedangSimpan]);

  const tandaiBerubah = () => setAdaPerubahan(true);

  const handlePilihFoto = (e) => {
    setPesanError("");
    const file = e.target.files?.[0];
    if (!file) return;

    if (!TIPE_GAMBAR_DIIZINKAN[file.type]) {
      setPesanError("Format foto harus JPG, PNG, atau WEBP.");
      e.target.value = "";
      return;
    }

    if (file.size > UKURAN_MAKS_FILE) {
      setPesanError("Ukuran foto maksimal 2 MB.");
      e.target.value = "";
      return;
    }

    setFileFoto(file);
    setPratinjauFoto(URL.createObjectURL(file));
    tandaiBerubah();
  };

  const tambahBarisUkuran = () => {
    setUkuranList((prev) => [...prev, { ukuran: "", stok: "0" }]);
    tandaiBerubah();
  };

  const hapusBarisUkuran = (index) => {
    setUkuranList((prev) => prev.filter((_, i) => i !== index));
    tandaiBerubah();
  };

  const ubahBarisUkuran = (index, field, value) => {
    setUkuranList((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row))
    );
    tandaiBerubah();
  };

  const handleBatal = () => {
    if (adaPerubahan && !window.confirm("Ada perubahan yang belum disimpan. Yakin ingin kembali?")) {
      return;
    }
    router.push("/admin/produk");
  };

  const validasiForm = () => {
    const namaBersih = nama.trim();
    if (!namaBersih) return "Nama produk wajib diisi.";
    if (namaBersih.length > 100) return "Nama produk maksimal 100 karakter.";

    if (!/^\d+$/.test(String(harga).trim())) {
      return "Harga harus berupa bilangan bulat >= 0.";
    }

    if (ukuranList.length === 0) {
      return "Minimal harus ada satu baris ukuran.";
    }

    const daftarNamaUkuran = new Set();
    for (let i = 0; i < ukuranList.length; i++) {
      const uk = ukuranList[i].ukuran.trim();
      const st = String(ukuranList[i].stok).trim();

      if (!uk) return `Nama ukuran pada baris ke-${i + 1} tidak boleh kosong.`;
      if (daftarNamaUkuran.has(uk.toLowerCase())) {
        return `Ukuran "${uk}" tidak boleh kembar.`;
      }
      daftarNamaUkuran.add(uk.toLowerCase());

      if (!/^\d+$/.test(st)) {
        return `Stok pada ukuran "${uk}" harus berupa bilangan bulat >= 0.`;
      }
    }

    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setPesanError("");

    const errorValidasi = validasiForm();
    if (errorValidasi) {
      setPesanError(errorValidasi);
      return;
    }

    setSedangSimpan(true);
    const supabase = buatSupabaseBrowser();
    let pathFotoBaru = null;
    const pathFotoLama = isEdit ? produkAwal.gambar_path : null;

    try {
      // 1. Unggah foto baru ke bucket "produk" dengan nama acak jika ada
      if (fileFoto) {
        const ekstensi = TIPE_GAMBAR_DIIZINKAN[fileFoto.type];
        pathFotoBaru = `${crypto.randomUUID()}.${ekstensi}`;
        const { error: uploadError } = await supabase.storage
          .from("produk")
          .upload(pathFotoBaru, fileFoto, {
            contentType: fileFoto.type,
            upsert: false,
          });

        if (uploadError) {
          setPesanError(`Gagal mengunggah foto: ${uploadError.message}`);
          setSedangSimpan(false);
          return;
        }
      }

      const payloadProduk = {
        nama: nama.trim(),
        harga: parseInt(harga, 10),
        deskripsi: deskripsi.trim(),
        gambar_path: pathFotoBaru || pathFotoLama || null,
        aktif,
      };

      let produkId;
      if (isEdit) {
        const { error: updateErr } = await supabase
          .from("produk")
          .update(payloadProduk)
          .eq("id", produkAwal.id);

        if (updateErr) throw new Error(updateErr.message);
        produkId = produkAwal.id;
      } else {
        const { data: inserted, error: insertErr } = await supabase
          .from("produk")
          .insert(payloadProduk)
          .select("id")
          .single();

        if (insertErr || !inserted) throw new Error(insertErr?.message || "Gagal menambah produk.");
        produkId = inserted.id;
      }

      // 2. Sinkronkan produk_ukuran: hapus yang dibuang, perbarui yang berubah, tambah yang baru
      const ukuranAwal = isEdit ? produkAwal.ukuranList || [] : [];
      const idTersisa = new Set(ukuranList.filter((u) => u.id).map((u) => u.id));
      const idDihapus = ukuranAwal.filter((u) => !idTersisa.has(u.id)).map((u) => u.id);

      if (idDihapus.length > 0) {
        const { error: delErr } = await supabase
          .from("produk_ukuran")
          .delete()
          .in("id", idDihapus);
        if (delErr) throw new Error(delErr.message);
      }

      for (const row of ukuranList) {
        const uk = row.ukuran.trim();
        const st = parseInt(row.stok, 10);

        if (row.id) {
          const lama = ukuranAwal.find((u) => u.id === row.id);
          if (!lama || lama.ukuran !== uk || lama.stok !== st) {
            const { error: updUkErr } = await supabase
              .from("produk_ukuran")
              .update({ ukuran: uk, stok: st })
              .eq("id", row.id);
            if (updUkErr) throw new Error(updUkErr.message);
          }
        } else {
          const { error: insUkErr } = await supabase
            .from("produk_ukuran")
            .insert({ produk_id: produkId, ukuran: uk, stok: st });
          if (insUkErr) throw new Error(insUkErr.message);
        }
      }

      // 3. Hapus foto lama dari bucket jika diganti foto baru
      if (pathFotoBaru && isStoragePath(pathFotoLama)) {
        await supabase.storage.from("produk").remove([pathFotoLama]);
      }

      setAdaPerubahan(false);
      router.push("/admin/produk");
      router.refresh();
    } catch (err) {
      // Bersihkan foto yang terlanjur diunggah jika penyimpanan DB gagal
      if (pathFotoBaru) {
        await supabase.storage.from("produk").remove([pathFotoBaru]);
      }
      setPesanError(err?.message || "Gagal menyimpan data produk.");
    } finally {
      setSedangSimpan(false);
    }
  };

  return (
    <div>
      <div className="panel-judul-area">
        <h1 className="panel-judul">{isEdit ? "✏️ Edit Produk" : "➕ Tambah Produk"}</h1>
        <p className="panel-subjudul">
          {isEdit ? `Perbarui informasi untuk ${produkAwal.nama}` : "Tambahkan produk peci baru ke katalog"}
        </p>
      </div>

      {pesanError && (
        <div className="alert alert-danger py-2 small mb-3" role="alert">
          {pesanError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="kotak-tabel">
        <div className="row g-4">
          <div className="col-lg-8">
            <div className="form-grup">
              <label className="form-label-admin">Nama Produk *</label>
              <input
                type="text"
                className="form-input-admin"
                maxLength={100}
                value={nama}
                onChange={(e) => {
                  setNama(e.target.value);
                  tandaiBerubah();
                }}
                placeholder="Contoh: Peci Hitam Polos Premium"
                required
              />
            </div>

            <div className="form-grup">
              <label className="form-label-admin">Harga (Rupiah) *</label>
              <input
                type="number"
                className="form-input-admin"
                min={0}
                step={1}
                value={harga}
                onChange={(e) => {
                  setHarga(e.target.value);
                  tandaiBerubah();
                }}
                placeholder="Contoh: 85000"
                required
              />
            </div>

            <div className="form-grup">
              <label className="form-label-admin">Deskripsi</label>
              <textarea
                rows={4}
                className="form-input-admin"
                value={deskripsi}
                onChange={(e) => {
                  setDeskripsi(e.target.value);
                  tandaiBerubah();
                }}
                placeholder="Jelaskan bahan, detail bordir, dan keunggulan produk..."
              />
            </div>

            <div className="form-grup">
              <div className="form-check form-switch">
                <input
                  className="form-check-input"
                  type="checkbox"
                  role="switch"
                  id="saklarAktif"
                  checked={aktif}
                  onChange={(e) => {
                    setAktif(e.target.checked);
                    tandaiBerubah();
                  }}
                />
                <label className="form-check-label small" htmlFor="saklarAktif">
                  Tampilkan produk di katalog publik (Aktif)
                </label>
              </div>
            </div>
          </div>

          <div className="col-lg-4">
            <label className="form-label-admin">Foto Produk (JPG/PNG/WEBP, maks 2 MB)</label>
            <div className="mb-3 text-center">
              <img
                src={pratinjauFoto}
                alt="Pratinjau foto produk"
                style={{
                  width: "100%",
                  maxWidth: "240px",
                  aspectRatio: "1 / 1",
                  objectFit: "cover",
                  borderRadius: "12px",
                  border: "1px solid var(--border-halus)",
                }}
                onError={(e) => {
                  e.currentTarget.src = "/gambar/placeholder.svg";
                }}
              />
            </div>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="form-input-admin"
              onChange={handlePilihFoto}
            />
          </div>
        </div>

        <hr style={{ borderColor: "var(--border-halus)", margin: "24px 0" }} />

        {/* Daftar Ukuran & Stok */}
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h6 className="mb-0 fw-semibold">Varian Ukuran &amp; Stok</h6>
          <button
            type="button"
            className="btn btn-sm btn-outline-light"
            onClick={tambahBarisUkuran}
          >
            + Tambah Ukuran
          </button>
        </div>

        <div className="d-flex flex-column gap-2 mb-4">
          {ukuranList.map((row, index) => (
            <div key={index} className="row g-2 align-items-center">
              <div className="col-6 col-md-5">
                <input
                  type="text"
                  className="form-input-admin"
                  placeholder="Contoh: M (56)"
                  value={row.ukuran}
                  onChange={(e) => ubahBarisUkuran(index, "ukuran", e.target.value)}
                />
              </div>
              <div className="col-4 col-md-4">
                <input
                  type="number"
                  className="form-input-admin"
                  min={0}
                  step={1}
                  placeholder="Stok"
                  value={row.stok}
                  onChange={(e) => ubahBarisUkuran(index, "stok", e.target.value)}
                />
              </div>
              <div className="col-2 col-md-3">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger w-100"
                  disabled={ukuranList.length <= 1}
                  onClick={() => hapusBarisUkuran(index)}
                >
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="d-flex gap-2 justify-content-end">
          <button
            type="button"
            className="btn btn-outline-light"
            onClick={handleBatal}
            disabled={sedangSimpan}
          >
            Batal
          </button>
          <button type="submit" className="btn-simpan" disabled={sedangSimpan}>
            {sedangSimpan ? "Menyimpan..." : "Simpan Produk"}
          </button>
        </div>
      </form>
    </div>
  );
}
