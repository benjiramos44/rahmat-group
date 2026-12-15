"use client";

import { useState, useEffect, useCallback } from "react";
import { buatSupabaseBrowser } from "@/lib/supabase/client";
import { formatRupiah } from "@/lib/format";

function keInputWIB(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  const parts = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(d);
  const get = (t) => parts.find((p) => p.type === t)?.value || "00";
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}

function dariInputWIBkeISO(nilaiInput) {
  if (!nilaiInput) return null;
  return new Date(`${nilaiInput}:00+07:00`).toISOString();
}

function formatTampilWIB(iso) {
  if (!iso) return "Tanpa batas";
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

function hitungStatusPromo(promo) {
  if (!promo.aktif) return { label: "Nonaktif", className: "badge-abu" };
  const sekarang = Date.now();
  const mulai = new Date(promo.mulai_pada).getTime();
  const berakhir = promo.berakhir_pada ? new Date(promo.berakhir_pada).getTime() : null;
  if (mulai > sekarang) return { label: "Belum mulai", className: "badge-kuning" };
  if (berakhir !== null && berakhir < sekarang) return { label: "Berakhir", className: "badge-merah" };
  return { label: "Berlaku", className: "badge-hijau" };
}

export default function PromoAdminClient() {
  const [daftarPromo, setDaftarPromo] = useState([]);
  const [daftarProduk, setDaftarProduk] = useState([]);
  const [sedangMuat, setSedangMuat] = useState(true);
  const [notifikasi, setNotifikasi] = useState({ tipe: "", teks: "" });

  const [modalForm, setModalForm] = useState({
    buka: false,
    id: null,
    nama: "",
    deskripsi: "",
    tipe_diskon: "persen",
    nilai_diskon: "",
    produk_id: "",
    mulai_pada: "",
    berakhir_pada: "",
    aktif: true,
    error: "",
    sedangSimpan: false,
  });

  const [modalHapus, setModalHapus] = useState({
    buka: false,
    promo: null,
    sedangHapus: false,
  });

  const muatData = useCallback(async () => {
    setSedangMuat(true);
    try {
      const supabase = buatSupabaseBrowser();
      const [{ data: promoData, error: errPromo }, { data: prodData }] = await Promise.all([
        supabase
          .from("promo")
          .select("id, nama, deskripsi, tipe_diskon, nilai_diskon, produk_id, mulai_pada, berakhir_pada, aktif, produk (id, nama, harga)")
          .order("id", { ascending: false }),
        supabase.from("produk").select("id, nama, harga").order("id", { ascending: true }),
      ]);

      if (errPromo) {
        setNotifikasi({ tipe: "error", teks: `Gagal memuat promo: ${errPromo.message}` });
        return;
      }

      setDaftarPromo(promoData || []);
      setDaftarProduk(prodData || []);
    } catch (err) {
      setNotifikasi({ tipe: "error", teks: "Terjadi kesalahan saat memuat data promo." });
    } finally {
      setSedangMuat(false);
    }
  }, []);

  useEffect(() => {
    muatData();
  }, [muatData]);

  const bukaTambah = () => {
    setModalForm({
      buka: true,
      id: null,
      nama: "",
      deskripsi: "",
      tipe_diskon: "persen",
      nilai_diskon: "",
      produk_id: "",
      mulai_pada: keInputWIB(new Date().toISOString()),
      berakhir_pada: "",
      aktif: true,
      error: "",
      sedangSimpan: false,
    });
  };

  const bukaEdit = (p) => {
    setModalForm({
      buka: true,
      id: p.id,
      nama: p.nama,
      deskripsi: p.deskripsi || "",
      tipe_diskon: p.tipe_diskon,
      nilai_diskon: String(p.nilai_diskon),
      produk_id: p.produk_id ? String(p.produk_id) : "",
      mulai_pada: keInputWIB(p.mulai_pada),
      berakhir_pada: keInputWIB(p.berakhir_pada),
      aktif: Boolean(p.aktif),
      error: "",
      sedangSimpan: false,
    });
  };

  const handleSimpan = async (e) => {
    e.preventDefault();
    const nama = modalForm.nama.trim();
    if (!nama) {
      setModalForm((prev) => ({ ...prev, error: "Nama promo wajib diisi." }));
      return;
    }

    if (!/^\d+$/.test(String(modalForm.nilai_diskon).trim())) {
      setModalForm((prev) => ({ ...prev, error: "Nilai diskon harus bilangan bulat." }));
      return;
    }

    const nilai = parseInt(modalForm.nilai_diskon, 10);
    if (modalForm.tipe_diskon === "persen" && (nilai < 1 || nilai > 100)) {
      setModalForm((prev) => ({ ...prev, error: "Diskon persen harus antara 1 sampai 100." }));
      return;
    }

    if (modalForm.tipe_diskon === "nominal") {
      if (nilai < 1) {
        setModalForm((prev) => ({ ...prev, error: "Diskon nominal minimal Rp 1." }));
        return;
      }
      if (modalForm.produk_id) {
        const prod = daftarProduk.find((pr) => String(pr.id) === String(modalForm.produk_id));
        if (prod && nilai > prod.harga) {
          setModalForm((prev) => ({
            ...prev,
            error: `Diskon nominal tidak boleh melebihi harga produk (${formatRupiah(prod.harga)}).`,
          }));
          return;
        }
      }
    }

    if (!modalForm.mulai_pada) {
      setModalForm((prev) => ({ ...prev, error: "Waktu mulai wajib diisi." }));
      return;
    }

    const mulaiISO = dariInputWIBkeISO(modalForm.mulai_pada);
    const berakhirISO = modalForm.berakhir_pada ? dariInputWIBkeISO(modalForm.berakhir_pada) : null;

    if (berakhirISO && new Date(berakhirISO) < new Date(mulaiISO)) {
      setModalForm((prev) => ({
        ...prev,
        error: "Waktu berakhir tidak boleh sebelum waktu mulai.",
      }));
      return;
    }

    setModalForm((prev) => ({ ...prev, error: "", sedangSimpan: true }));
    try {
      const supabase = buatSupabaseBrowser();
      const payload = {
        nama,
        deskripsi: modalForm.deskripsi.trim(),
        tipe_diskon: modalForm.tipe_diskon,
        nilai_diskon: nilai,
        produk_id: modalForm.produk_id ? Number(modalForm.produk_id) : null,
        mulai_pada: mulaiISO,
        berakhir_pada: berakhirISO,
        aktif: modalForm.aktif,
      };

      const { error } = modalForm.id
        ? await supabase.from("promo").update(payload).eq("id", modalForm.id)
        : await supabase.from("promo").insert(payload);

      if (error) {
        setModalForm((prev) => ({ ...prev, error: error.message, sedangSimpan: false }));
        return;
      }

      setModalForm((prev) => ({ ...prev, buka: false, sedangSimpan: false }));
      setNotifikasi({
        tipe: "sukses",
        teks: `Promo "${nama}" berhasil ${modalForm.id ? "diperbarui" : "ditambahkan"}.`,
      });
      muatData();
    } catch (err) {
      setModalForm((prev) => ({ ...prev, error: "Gagal menyimpan promo.", sedangSimpan: false }));
    }
  };

  const handleToggleAktif = async (p) => {
    const statusBaru = !p.aktif;
    const supabase = buatSupabaseBrowser();
    const { error } = await supabase.from("promo").update({ aktif: statusBaru }).eq("id", p.id);
    if (error) {
      setNotifikasi({ tipe: "error", teks: error.message });
      return;
    }
    setDaftarPromo((prev) => prev.map((x) => (x.id === p.id ? { ...x, aktif: statusBaru } : x)));
  };

  const handleHapus = async () => {
    if (!modalHapus.promo) return;
    setModalHapus((prev) => ({ ...prev, sedangHapus: true }));
    const supabase = buatSupabaseBrowser();
    const { error } = await supabase.from("promo").delete().eq("id", modalHapus.promo.id);
    if (error) {
      setNotifikasi({ tipe: "error", teks: error.message });
      setModalHapus({ buka: false, promo: null, sedangHapus: false });
      return;
    }
    setDaftarPromo((prev) => prev.filter((x) => x.id !== modalHapus.promo.id));
    setNotifikasi({ tipe: "sukses", teks: `Promo "${modalHapus.promo.nama}" berhasil dihapus.` });
    setModalHapus({ buka: false, promo: null, sedangHapus: false });
  };

  return (
    <div>
      <div className="panel-judul-area d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <h1 className="panel-judul">🎟️ Promo</h1>
          <p className="panel-subjudul">Atur diskon persen atau potongan nominal untuk produk Rahmat Group</p>
        </div>
        <button type="button" className="btn-simpan" onClick={bukaTambah}>
          + Tambah Promo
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

      {sedangMuat ? (
        <div className="kotak-tabel text-center py-5">Memuat daftar promo...</div>
      ) : daftarPromo.length === 0 ? (
        <div className="kotak-tabel text-center py-5">Belum ada promo.</div>
      ) : (
        <div className="kotak-tabel">
          <table className="admin-tabel">
            <thead>
              <tr>
                <th>Nama Promo</th>
                <th>Diskon</th>
                <th>Produk</th>
                <th>Masa Berlaku</th>
                <th>Status</th>
                <th>Aktif</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {daftarPromo.map((p) => {
                const st = hitungStatusPromo(p);
                return (
                  <tr key={p.id}>
                    <td className="fw-semibold">{p.nama}</td>
                    <td>
                      {p.tipe_diskon === "persen"
                        ? `${p.nilai_diskon}%`
                        : formatRupiah(p.nilai_diskon)}
                    </td>
                    <td>{p.produk?.nama || "Semua produk"}</td>
                    <td className="small">
                      <div>{formatTampilWIB(p.mulai_pada)}</div>
                      <div style={{ color: "var(--teks-redup)" }}>s/d {formatTampilWIB(p.berakhir_pada)}</div>
                    </td>
                    <td>
                      <span className={st.className}>{st.label}</span>
                    </td>
                    <td>
                      <div className="form-check form-switch m-0">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          role="switch"
                          checked={p.aktif}
                          onChange={() => handleToggleAktif(p)}
                          aria-label={`Aktifkan promo ${p.nama}`}
                        />
                      </div>
                    </td>
                    <td>
                      <div className="d-flex gap-2">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-light"
                          onClick={() => bukaEdit(p)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => setModalHapus({ buka: true, promo: p, sedangHapus: false })}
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
      )}

      {/* Modal Tambah / Edit Promo */}
      {modalForm.buka && (
        <div
          className="modal show d-block"
          style={{ backgroundColor: "rgba(0,0,0,0.65)", overflowY: "auto" }}
          tabIndex="-1"
        >
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content bg-dark text-white border-secondary">
              <div className="modal-header border-secondary">
                <h5 className="modal-title">{modalForm.id ? "Edit Promo" : "Tambah Promo"}</h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  disabled={modalForm.sedangSimpan}
                  onClick={() => setModalForm((prev) => ({ ...prev, buka: false }))}
                ></button>
              </div>
              <form onSubmit={handleSimpan}>
                <div className="modal-body">
                  {modalForm.error && (
                    <div className="alert alert-danger py-2 small">{modalForm.error}</div>
                  )}
                  <div className="alert alert-info py-2 small">
                    Jika ada beberapa promo berlaku, sistem memakai harga terendah.
                  </div>

                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label-admin">Nama Promo *</label>
                      <input
                        type="text"
                        className="form-input-admin"
                        value={modalForm.nama}
                        onChange={(e) => setModalForm((prev) => ({ ...prev, nama: e.target.value }))}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label-admin">Berlaku Untuk Produk</label>
                      <select
                        className="form-input-admin"
                        value={modalForm.produk_id}
                        onChange={(e) => setModalForm((prev) => ({ ...prev, produk_id: e.target.value }))}
                      >
                        <option value="">Semua produk</option>
                        {daftarProduk.map((pr) => (
                          <option key={pr.id} value={pr.id}>
                            {pr.nama} ({formatRupiah(pr.harga)})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label-admin">Tipe Diskon *</label>
                      <select
                        className="form-input-admin"
                        value={modalForm.tipe_diskon}
                        onChange={(e) => setModalForm((prev) => ({ ...prev, tipe_diskon: e.target.value }))}
                      >
                        <option value="persen">Persen (%)</option>
                        <option value="nominal">Nominal (Rp)</option>
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label-admin">
                        Nilai Diskon ({modalForm.tipe_diskon === "persen" ? "1-100%" : "Rupiah"}) *
                      </label>
                      <input
                        type="number"
                        min={1}
                        step={1}
                        className="form-input-admin"
                        value={modalForm.nilai_diskon}
                        onChange={(e) => setModalForm((prev) => ({ ...prev, nilai_diskon: e.target.value }))}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label-admin">Mulai Pada (WIB) *</label>
                      <input
                        type="datetime-local"
                        className="form-input-admin"
                        value={modalForm.mulai_pada}
                        onChange={(e) => setModalForm((prev) => ({ ...prev, mulai_pada: e.target.value }))}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label-admin">Berakhir Pada (WIB, Opsional)</label>
                      <input
                        type="datetime-local"
                        className="form-input-admin"
                        value={modalForm.berakhir_pada}
                        onChange={(e) => setModalForm((prev) => ({ ...prev, berakhir_pada: e.target.value }))}
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label-admin">Deskripsi</label>
                      <textarea
                        rows={2}
                        className="form-input-admin"
                        value={modalForm.deskripsi}
                        onChange={(e) => setModalForm((prev) => ({ ...prev, deskripsi: e.target.value }))}
                      />
                    </div>
                    <div className="col-12">
                      <div className="form-check form-switch">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          role="switch"
                          id="promoAktif"
                          checked={modalForm.aktif}
                          onChange={(e) => setModalForm((prev) => ({ ...prev, aktif: e.target.checked }))}
                        />
                        <label className="form-check-label small" htmlFor="promoAktif">
                          Promo aktif
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="modal-footer border-secondary">
                  <button
                    type="button"
                    className="btn btn-outline-light btn-sm"
                    disabled={modalForm.sedangSimpan}
                    onClick={() => setModalForm((prev) => ({ ...prev, buka: false }))}
                  >
                    Batal
                  </button>
                  <button type="submit" className="btn-simpan btn-sm" disabled={modalForm.sedangSimpan}>
                    {modalForm.sedangSimpan ? "Menyimpan..." : "Simpan Promo"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Hapus */}
      {modalHapus.buka && modalHapus.promo && (
        <div className="modal show d-block" style={{ backgroundColor: "rgba(0,0,0,0.65)" }} tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content bg-dark text-white border-secondary">
              <div className="modal-header border-secondary">
                <h5 className="modal-title">Hapus Promo</h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  disabled={modalHapus.sedangHapus}
                  onClick={() => setModalHapus({ buka: false, promo: null, sedangHapus: false })}
                ></button>
              </div>
              <div className="modal-body">
                Yakin ingin menghapus promo <strong>{modalHapus.promo.nama}</strong>?
              </div>
              <div className="modal-footer border-secondary">
                <button
                  type="button"
                  className="btn btn-outline-light btn-sm"
                  disabled={modalHapus.sedangHapus}
                  onClick={() => setModalHapus({ buka: false, promo: null, sedangHapus: false })}
                >
                  Batal
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  disabled={modalHapus.sedangHapus}
                  onClick={handleHapus}
                >
                  {modalHapus.sedangHapus ? "Menghapus..." : "Hapus"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
