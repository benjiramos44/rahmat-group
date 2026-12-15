"use client";

import { useState } from "react";
import { usePengaturan } from "@/components/PengaturanProvider";

export default function FormKontak() {
  const [nama, setNama] = useState("");
  const [pesan, setPesan] = useState("");
  const { nomor_wa } = usePengaturan();

  const handleSubmit = (e) => {
    e.preventDefault();
    const teks =
      "Halo Rahmat Group, perkenalkan nama saya " +
      nama +
      ".\n\nPesan:\n" +
      pesan;

    const noWA = nomor_wa || "6285608433105";
    const url = "https://wa.me/" + noWA + "?text=" + encodeURIComponent(teks);
    window.open(url, "_blank");
  };

  return (
    <div className="form-section p-4 border rounded-3 bg-white shadow-sm">
      <h5 className="fw-bold mb-4" style={{ color: "#1a4731" }}>
        <i className="bi bi-chat-dots me-2"></i>Kirim Pesan Singkat
      </h5>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label htmlFor="namaKontak" className="form-label small fw-bold">
            Nama Anda *
          </label>
          <input
            type="text"
            className="form-control"
            id="namaKontak"
            value={nama}
            maxLength={100}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Nama lengkap Anda"
            required
          />
        </div>
        <div className="mb-3">
          <label htmlFor="pesanKontak" className="form-label small fw-bold">
            Pesan *
          </label>
          <textarea
            className="form-control"
            id="pesanKontak"
            rows="4"
            maxLength={1000}
            value={pesan}
            onChange={(e) => setPesan(e.target.value)}
            placeholder="Tulis pertanyaan atau pesan Anda di sini..."
            required
          ></textarea>
        </div>
        <button type="submit" className="btn-wa btn w-100 py-2">
          <i className="bi bi-whatsapp me-2"></i>Kirim via WhatsApp
        </button>
      </form>
    </div>
  );
}
