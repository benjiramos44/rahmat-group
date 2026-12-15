"use client";

import { useState } from "react";

const DAFTAR_FAQ = [
  {
    id: "faq1",
    tanya: "Berapa ukuran standar lingkar kepala untuk peci?",
    jawab:
      "Ukuran peci kami menggunakan standar nomor: S (No. 4-5 / 54 cm), M (No. 6-7 / 56 cm), L (No. 8-9 / 58 cm), dan XL (No. 10 / 60 cm). Anda bisa mengukur lingkar kepala menggunakan pita meteran kain tepat di atas telinga.",
  },
  {
    id: "faq2",
    tanya: "Apakah melayani pemesanan seragam / bordir logo khusus?",
    jawab:
      "Ya, kami menerima pemesanan khusus dengan custom bordir nama pondok, yayasan, organisasi, atau instansi dengan minimal order 20 pcs. Hubungi admin WhatsApp untuk penawaran harga terbaik.",
  },
  {
    id: "faq3",
    tanya: "Bagaimana jika ukuran peci yang diterima tidak pas?",
    jawab:
      "Kami memberikan garansi retur tukar ukuran dalam 2x24 jam sejak barang diterima, dengan syarat kondisi peci masih baru, belum dicuci, dan label merek masih utuh. Ongkos kirim retur ditanggung oleh pembeli.",
  },
];

export default function FaqAccordion() {
  const [terbuka, setTerbuka] = useState(null);

  const toggleFaq = (id) => {
    setTerbuka((prev) => (prev === id ? null : id));
  };

  return (
    <div className="accordion col-lg-8 mx-auto">
      {DAFTAR_FAQ.map((faq) => {
        const isOpen = terbuka === faq.id;
        return (
          <div
            key={faq.id}
            className="accordion-item mb-2 border rounded-3 overflow-hidden shadow-sm"
          >
            <h2 className="accordion-header">
              <button
                className={`accordion-button fw-bold ${isOpen ? "" : "collapsed"}`}
                type="button"
                onClick={() => toggleFaq(faq.id)}
                aria-expanded={isOpen}
              >
                {faq.tanya}
              </button>
            </h2>
            {isOpen && (
              <div className="accordion-collapse show">
                <div className="accordion-body text-muted small" style={{ lineHeight: 1.6 }}>
                  {faq.jawab}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
