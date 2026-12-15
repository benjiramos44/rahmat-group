"use client";

import { useState, useEffect, useCallback } from "react";
import { buatSupabaseBrowser } from "@/lib/supabase/client";

function formatTanggalWIB(iso) {
  if (!iso) return "-";
  return (
    new Intl.DateTimeFormat("id-ID", {
      timeZone: "Asia/Jakarta",
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(iso))
  );
}

function formatPreview62(angka) {
  const bersih = String(angka || "").replace(/\D/g, "");
  if (!bersih) return "-";
  if (bersih.startsWith("0")) return "62" + bersih.slice(1);
  if (bersih.startsWith("62")) return bersih;
  return "62" + bersih;
}

export default function PelangganAdminClient({ currentUserId = "" }) {
  const [daftarProfil, setDaftarProfil] = useState([]);
  const [sedangMuat, setSedangMuat] = useState(true);
  const [kataCari, setKataCari] = useState("");
  const [notifikasi, setNotifikasi] = useState({ tipe: "", teks: "" });

  // Modal edit nama & WA
  const [modalEdit, setModalEdit] = useState({
    buka: false,
    profil: null,
    nama: "",
    nomor_wa: "",
    error: "",
    sedangSimpan: false,
  });

  // Modal ubah role
  const [modalRole, setModalRole] = useState({
    buka: false,
    profil: null,
    roleBaru: "user",
    sedangProses: false,
  });

  const muatProfil = useCallback(async () => {
    setSedangMuat(true);
    try {
      const supabase = buatSupabaseBrowser();
      const { data, error } = await supabase
        .from("profiles")
        .select("id, nama, nomor_wa, role, created_at")
        .order("created_at", { ascending: false });

      if (error) {
        setNotifikasi({ tipe: "error", teks: `Gagal memuat data pelanggan: ${error.message}` });
        return;
      }

      setDaftarProfil(data || []);
    } catch (err) {
      setNotifikasi({ tipe: "error", teks: "Terjadi kesalahan saat memuat data pelanggan." });
    } finally {
      setSedangMuat(false);
    }
  }, []);

  useEffect(() => {
    muatProfil();
  }, [muatProfil]);

  const profilTersaring = daftarProfil.filter((p) => {
    const q = kataCari.trim().toLowerCase();
    if (!q) return true;
    return (
      (p.nama || "").toLowerCase().includes(q) ||
      (p.nomor_wa || "").toLowerCase().includes(q)
    );
  });

  const bukaModalEdit = (p) => {
    setModalEdit({
      buka: true,
      profil: p,
      nama: p.nama || "",
      nomor_wa: p.nomor_wa || "",
      error: "",
      sedangSimpan: false,
    });
  };

  const handleSimpanEdit = async (e) => {
    e.preventDefault();
    const namaBersih = modalEdit.nama.trim();
    const waBersih = modalEdit.nomor_wa.trim();

    if (!namaBersih) {
      setModalEdit((prev) => ({ ...prev, error: "Nama wajib diisi." }));
      return;
    }

    if (!/^[0-9]{9,15}$/.test(waBersih)) {
      setModalEdit((prev) => ({
        ...prev,
        error: "Nomor WA harus berupa angka 9 hingga 15 digit.",
      }));
      return;
    }

    setModalEdit((prev) => ({ ...prev, error: "", sedangSimpan: true }));
    try {
      const supabase = buatSupabaseBrowser();
      const { error } = await supabase
        .from("profiles")
        .update({ nama: namaBersih, nomor_wa: waBersih })
        .eq("id", modalEdit.profil.id);

      if (error) {
        setModalEdit((prev) => ({ ...prev, error: error.message, sedangSimpan: false }));
        return;
      }

      setDaftarProfil((prev) =>
        prev.map((item) =>
          item.id === modalEdit.profil.id
            ? { ...item, nama: namaBersih, nomor_wa: waBersih }
            : item
        )
      );
      setModalEdit({ buka: false, profil: null, nama: "", nomor_wa: "", error: "", sedangSimpan: false });
      setNotifikasi({ tipe: "sukses", teks: `Data "${namaBersih}" berhasil diperbarui.` });
    } catch (err) {
      setModalEdit((prev) => ({
        ...prev,
        error: "Terjadi kesalahan saat menyimpan.",
        sedangSimpan: false,
      }));
    }
  };

  const bukaModalRole = (p) => {
    if (p.id === currentUserId) return;
    setNotifikasi({ tipe: "", teks: "" });
    setModalRole({
      buka: true,
      profil: p,
      roleBaru: p.role === "admin" ? "user" : "admin",
      sedangProses: false,
    });
  };

  const handleKonfirmasiRole = async () => {
    setModalRole((prev) => ({ ...prev, sedangProses: true }));
    setNotifikasi({ tipe: "", teks: "" });

    try {
      const supabase = buatSupabaseBrowser();
      const { error } = await supabase.rpc("ubah_role_pelanggan", {
        p_target_user_id: modalRole.profil.id,
        p_role_baru: modalRole.roleBaru,
      });

      if (error) {
        setNotifikasi({ tipe: "error", teks: error.message });
        setModalRole((prev) => ({ ...prev, buka: false, sedangProses: false }));
        return;
      }

      setDaftarProfil((prev) =>
        prev.map((item) =>
          item.id === modalRole.profil.id ? { ...item, role: modalRole.roleBaru } : item
        )
      );
      setNotifikasi({
        tipe: "sukses",
        teks: `Role "${modalRole.profil.nama}" berhasil diubah menjadi ${modalRole.roleBaru}.`,
      });
      setModalRole({ buka: false, profil: null, roleBaru: "user", sedangProses: false });
    } catch (err) {
      setNotifikasi({ tipe: "error", teks: "Gagal mengubah role pengguna." });
      setModalRole((prev) => ({ ...prev, buka: false, sedangProses: false }));
    }
  };

  return (
    <div>
      <div className="panel-judul-area">
        <h1 className="panel-judul">👥 Pelanggan</h1>
        <p className="panel-subjudul">Kelola data nama, nomor WhatsApp, dan hak akses pengguna terdaftar</p>
      </div>

      {notifikasi.teks && (
        <div
          className={`alert ${notifikasi.tipe === "error" ? "alert-danger" : "alert-success"} py-2 small mb-3`}
          role="alert"
        >
          {notifikasi.teks}
        </div>
      )}

      <div className="kotak-tabel mb-3" style={{ padding: "16px 20px" }}>
        <input
          type="text"
          className="form-input-admin"
          placeholder="Cari nama atau nomor WhatsApp..."
          value={kataCari}
          onChange={(e) => setKataCari(e.target.value)}
        />
      </div>

      {sedangMuat ? (
        <div className="kotak-tabel text-center py-5">Memuat data pelanggan...</div>
      ) : profilTersaring.length === 0 ? (
        <div className="kotak-tabel text-center py-5">Tidak ada data pelanggan yang sesuai.</div>
      ) : (
        <div className="kotak-tabel">
          <table className="admin-tabel">
            <thead>
              <tr>
                <th>Nama</th>
                <th>Nomor WA</th>
                <th>Role</th>
                <th>Tanggal Daftar</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {profilTersaring.map((p) => {
                const akunSendiri = p.id === currentUserId;
                return (
                  <tr key={p.id}>
                    <td className="fw-semibold">{p.nama || "-"}</td>
                    <td>{p.nomor_wa || "-"}</td>
                    <td>
                      <span className={p.role === "admin" ? "badge-hijau" : "badge-abu"}>
                        {p.role}
                      </span>
                    </td>
                    <td className="small">{formatTanggalWIB(p.created_at)}</td>
                    <td>
                      <div className="d-flex flex-wrap gap-2 align-items-center">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-light"
                          onClick={() => bukaModalEdit(p)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-warning"
                          disabled={akunSendiri}
                          title={akunSendiri ? "Tidak dapat mengubah role akun sendiri" : "Ubah role pengguna"}
                          onClick={() => bukaModalRole(p)}
                        >
                          Ubah Role
                        </button>
                        {akunSendiri && (
                          <span className="small" style={{ color: "var(--teks-redup)", fontSize: "0.75rem" }}>
                            (Akun Anda)
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Edit Nama & Nomor WA */}
      {modalEdit.buka && (
        <div className="modal show d-block" style={{ backgroundColor: "rgba(0,0,0,0.65)" }} tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content bg-dark text-white border-secondary">
              <div className="modal-header border-secondary">
                <h5 className="modal-title">Edit Data Pelanggan</h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  disabled={modalEdit.sedangSimpan}
                  onClick={() => setModalEdit((prev) => ({ ...prev, buka: false }))}
                ></button>
              </div>
              <form onSubmit={handleSimpanEdit}>
                <div className="modal-body">
                  {modalEdit.error && (
                    <div className="alert alert-danger py-2 small">{modalEdit.error}</div>
                  )}
                  <div className="form-grup">
                    <label className="form-label-admin">Nama Lengkap *</label>
                    <input
                      type="text"
                      className="form-input-admin"
                      maxLength={100}
                      value={modalEdit.nama}
                      onChange={(e) => setModalEdit((prev) => ({ ...prev, nama: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="form-grup mb-0">
                    <label className="form-label-admin">Nomor WhatsApp (angka 9-15 digit) *</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      className="form-input-admin"
                      maxLength={15}
                      value={modalEdit.nomor_wa}
                      onChange={(e) => setModalEdit((prev) => ({ ...prev, nomor_wa: e.target.value }))}
                      required
                    />
                    <div className="small mt-1" style={{ color: "var(--teks-redup)" }}>
                      Format 62: <strong>{formatPreview62(modalEdit.nomor_wa)}</strong>
                    </div>
                  </div>
                </div>
                <div className="modal-footer border-secondary">
                  <button
                    type="button"
                    className="btn btn-outline-light btn-sm"
                    disabled={modalEdit.sedangSimpan}
                    onClick={() => setModalEdit((prev) => ({ ...prev, buka: false }))}
                  >
                    Batal
                  </button>
                  <button type="submit" className="btn-simpan btn-sm" disabled={modalEdit.sedangSimpan}>
                    {modalEdit.sedangSimpan ? "Menyimpan..." : "Simpan"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Ubah Role */}
      {modalRole.buka && modalRole.profil && (
        <div className="modal show d-block" style={{ backgroundColor: "rgba(0,0,0,0.65)" }} tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content bg-dark text-white border-secondary">
              <div className="modal-header border-secondary">
                <h5 className="modal-title">Konfirmasi Ubah Role</h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  disabled={modalRole.sedangProses}
                  onClick={() => setModalRole((prev) => ({ ...prev, buka: false }))}
                ></button>
              </div>
              <div className="modal-body">
                <p className="mb-0">
                  Ubah role <strong>{modalRole.profil.nama}</strong> dari{" "}
                  <strong>{modalRole.profil.role}</strong> menjadi{" "}
                  <strong>{modalRole.roleBaru}</strong>?
                </p>
              </div>
              <div className="modal-footer border-secondary">
                <button
                  type="button"
                  className="btn btn-outline-light btn-sm"
                  disabled={modalRole.sedangProses}
                  onClick={() => setModalRole((prev) => ({ ...prev, buka: false }))}
                >
                  Batal
                </button>
                <button
                  type="button"
                  className="btn-simpan btn-sm"
                  disabled={modalRole.sedangProses}
                  onClick={handleKonfirmasiRole}
                >
                  {modalRole.sedangProses ? "Memproses..." : "Ya, Ubah Role"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
