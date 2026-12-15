"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { buatSupabaseBrowser } from "@/lib/supabase/client";
import { revalidateSemuaLayout } from "@/app/admin/pengaturan/actions";

function normalisasiNomorWA(input) {
  const bersih = String(input || "").trim();
  if (!/^[0-9]+$/.test(bersih)) return { valid: false, error: "Nomor WhatsApp hanya boleh berisi angka." };

  const hasil = bersih.startsWith("0") ? `62${bersih.slice(1)}` : bersih;
  if (!/^62[0-9]{8,13}$/.test(hasil)) {
    return {
      valid: false,
      error: "Nomor WhatsApp setelah normalisasi harus diawali 62 dan panjang 10 sampai 15 digit.",
    };
  }
  return { valid: true, nomor: hasil };
}

function formatFooterWA(wa62) {
  if (!wa62 || !wa62.startsWith("628")) return wa62 || "-";
  const sisa = wa62.slice(2); // 8xxxxxxxxx
  return `08${sisa.slice(1, 4)}-${sisa.slice(4, 8)}-${sisa.slice(8)}`;
}

export default function PengaturanAdminClient({ pengaturanAwal }) {
  const router = useRouter();
  const [nomorWa, setNomorWa] = useState(pengaturanAwal?.nomor_wa || "6285608433105");
  const [jamOperasional, setJamOperasional] = useState(pengaturanAwal?.jam_operasional || "");
  const [alamat, setAlamat] = useState(pengaturanAwal?.alamat || "");
  const [email, setEmail] = useState(pengaturanAwal?.email || "");
  const [sedangSimpan, setSedangSimpan] = useState(false);
  const [notifikasi, setNotifikasi] = useState({ tipe: "", teks: "" });

  const cekPreview = normalisasiNomorWA(nomorWa);
  const waPreview = cekPreview.valid ? cekPreview.nomor : "";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setNotifikasi({ tipe: "", teks: "" });

    const hasilWA = normalisasiNomorWA(nomorWa);
    if (!hasilWA.valid) {
      setNotifikasi({ tipe: "error", teks: hasilWA.error });
      return;
    }

    setSedangSimpan(true);
    try {
      const supabase = buatSupabaseBrowser();
      const { error } = await supabase
        .from("pengaturan")
        .update({
          nomor_wa: hasilWA.nomor,
          jam_operasional: jamOperasional.trim(),
          alamat: alamat.trim(),
          email: email.trim(),
          diperbarui_pada: new Date().toISOString(),
        })
        .eq("id", 1);

      if (error) {
        setNotifikasi({ tipe: "error", teks: `Gagal menyimpan pengaturan: ${error.message}` });
        return;
      }

      setNomorWa(hasilWA.nomor);
      await revalidateSemuaLayout();
      router.refresh();
      setNotifikasi({ tipe: "sukses", teks: "Pengaturan toko berhasil disimpan dan diterapkan." });
    } catch (err) {
      setNotifikasi({ tipe: "error", teks: "Terjadi kesalahan saat menyimpan pengaturan." });
    } finally {
      setSedangSimpan(false);
    }
  };

  return (
    <div>
      <div className="panel-judul-area">
        <h1 className="panel-judul">⚙️ Pengaturan</h1>
        <p className="panel-subjudul">Kelola nomor WhatsApp resmi, jam layanan, alamat, dan email toko</p>
      </div>

      {notifikasi.teks && (
        <div
          className={`alert ${notifikasi.tipe === "error" ? "alert-danger" : "alert-success"} py-2 small mb-3`}
          role="alert"
        >
          {notifikasi.teks}
        </div>
      )}

      <form onSubmit={handleSubmit} className="kotak-tabel" style={{ maxWidth: "720px" }}>
        <div className="form-grup">
          <label className="form-label-admin">Nomor WhatsApp Resmi *</label>
          <input
            type="text"
            inputMode="numeric"
            className="form-input-admin"
            maxLength={15}
            value={nomorWa}
            onChange={(e) => setNomorWa(e.target.value)}
            placeholder="Contoh: 085608433105 atau 6285608433105"
            required
          />
          <div className="small mt-2" style={{ color: "var(--teks-redup)" }}>
            {waPreview ? (
              <>
                <div>
                  Pratinjau tautan: <strong style={{ color: "var(--hijau-aksen)" }}>https://wa.me/{waPreview}</strong>
                </div>
                <div>
                  Tampilan footer: <strong>{formatFooterWA(waPreview)}</strong>
                </div>
              </>
            ) : (
              <span className="text-warning">{cekPreview.error}</span>
            )}
          </div>
        </div>

        <div className="form-grup">
          <label className="form-label-admin">Jam Operasional *</label>
          <input
            type="text"
            className="form-input-admin"
            value={jamOperasional}
            onChange={(e) => setJamOperasional(e.target.value)}
            required
          />
        </div>

        <div className="form-grup">
          <label className="form-label-admin">Alamat Toko *</label>
          <textarea
            rows={2}
            className="form-input-admin"
            value={alamat}
            onChange={(e) => setAlamat(e.target.value)}
            required
          />
        </div>

        <div className="form-grup">
          <label className="form-label-admin">Email Toko *</label>
          <input
            type="email"
            className="form-input-admin"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <button type="submit" className="btn-simpan" disabled={sedangSimpan}>
          {sedangSimpan ? "Menyimpan..." : "Simpan Pengaturan"}
        </button>
      </form>
    </div>
  );
}
