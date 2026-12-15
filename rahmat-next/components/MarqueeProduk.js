"use client";

import { useState, useEffect, useRef } from "react";
import KartuFoto from "@/components/KartuFoto";

export default function MarqueeProduk({ daftarProduk = [] }) {
  const wadahRef = useRef(null);
  const timerSentuhRef = useRef(null);
  const [jumlahSet, setJumlahSet] = useState(2);
  const [dijedaManual, setDijedaManual] = useState(false);
  const [sedangDisentuh, setSedangDisentuh] = useState(false);

  useEffect(() => {
    if (daftarProduk.length <= 3) return;

    const hitungSet = () => {
      const lebarWadah = wadahRef.current?.offsetWidth || 1200;
      const lebarKartu = window.innerWidth < 768 ? 260 : 280;
      const gap = 20;
      const lebarSatuSet = daftarProduk.length * (lebarKartu + gap);
      const butuh = Math.max(2, Math.ceil(lebarWadah / Math.max(1, lebarSatuSet)) + 1);
      setJumlahSet(butuh);
    };

    hitungSet();
    window.addEventListener("resize", hitungSet);
    return () => window.removeEventListener("resize", hitungSet);
  }, [daftarProduk.length]);

  useEffect(() => {
    return () => {
      if (timerSentuhRef.current) clearTimeout(timerSentuhRef.current);
    };
  }, []);

  if (daftarProduk.length === 0) {
    return (
      <div className="text-center py-4 text-muted">
        Belum ada produk
      </div>
    );
  }

  if (daftarProduk.length <= 3) {
    return (
      <div className="row g-3 g-md-4 justify-content-center">
        {daftarProduk.map((produk) => (
          <div className="col-6 col-md-4 col-lg-3" key={produk.id}>
            <KartuFoto produk={produk} />
          </div>
        ))}
      </div>
    );
  }

  const handlePointerDown = () => {
    if (timerSentuhRef.current) clearTimeout(timerSentuhRef.current);
    setSedangDisentuh(true);
  };

  const handlePointerLepas = () => {
    if (timerSentuhRef.current) clearTimeout(timerSentuhRef.current);
    timerSentuhRef.current = setTimeout(() => {
      setSedangDisentuh(false);
    }, 1500);
  };

  const dijeda = dijedaManual || sedangDisentuh;
  const durasiDetik = daftarProduk.length * 6;

  return (
    <div className="marquee-pembungkus position-relative">
      <button
        type="button"
        className="btn btn-sm btn-light border shadow-sm marquee-tombol-jeda"
        aria-label={dijedaManual ? "Putar animasi produk" : "Jeda animasi produk"}
        aria-pressed={dijedaManual}
        onClick={() => setDijedaManual((v) => !v)}
      >
        <i className={dijedaManual ? "bi bi-play-fill" : "bi bi-pause-fill"}></i>
      </button>

      <div
        ref={wadahRef}
        className={`marquee-wadah ${dijeda ? "dijeda" : ""}`}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerLepas}
        onPointerCancel={handlePointerLepas}
      >
        <div
          className="marquee-track"
          style={{
            "--durasi": `${durasiDetik}s`,
            "--jumlah-set": jumlahSet,
          }}
        >
          {Array.from({ length: jumlahSet }).map((_, setIdx) => {
            const isDuplikat = setIdx > 0;
            return (
              <div
                key={`set-${setIdx}`}
                className={`marquee-set ${isDuplikat ? "marquee-set-duplikat" : ""}`}
                aria-hidden={isDuplikat ? "true" : undefined}
              >
                {daftarProduk.map((produk) => (
                  <div className="marquee-item" key={`${setIdx}-${produk.id}`}>
                    <KartuFoto produk={produk} duplikat={isDuplikat} />
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
