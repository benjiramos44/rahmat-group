"use client";

import Image from "next/image";
import { useState, useRef } from "react";

export default function KartuFoto({ produk, duplikat = false }) {
  const [balik, setBalik] = useState(false);
  const [imgSrc, setImgSrc] = useState(produk.gambar || "/gambar/placeholder.svg");
  const titikAwalRef = useRef({ x: 0, y: 0 });
  const terseretRef = useRef(false);

  const handlePointerDown = (e) => {
    titikAwalRef.current = { x: e.clientX, y: e.clientY };
    terseretRef.current = false;
  };

  const handlePointerUp = (e) => {
    const dx = Math.abs(e.clientX - titikAwalRef.current.x);
    const dy = Math.abs(e.clientY - titikAwalRef.current.y);
    if (dx > 5 || dy > 5) {
      terseretRef.current = true;
    }
  };

  const handleClick = () => {
    if (terseretRef.current) {
      terseretRef.current = false;
      return;
    }
    setBalik((v) => !v);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setBalik((v) => !v);
    } else if (e.key === "Escape" && balik) {
      e.stopPropagation();
      setBalik(false);
    }
  };

  return (
    <div
      role="button"
      tabIndex={duplikat ? -1 : 0}
      aria-pressed={balik}
      aria-label={
        balik
          ? `Kembali ke foto ${produk.nama || "produk"}`
          : `Lihat deskripsi ${produk.nama || "produk"}`
      }
      className={`kartu-foto shadow-sm rounded-3 overflow-hidden ${balik ? "sisi-belakang" : ""}`}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        terseretRef.current = false;
      }}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      {!balik ? (
        <div key="foto-depan" className="kartu-foto-isi kartu-sisi-pudar">
          <Image
            src={imgSrc}
            alt={produk.nama || "Peci Rahmat Group"}
            fill
            sizes="(max-width: 768px) 260px, 280px"
            className="object-fit-cover"
            onError={() => setImgSrc("/gambar/placeholder.svg")}
          />
          <span className="kartu-foto-ikon" aria-hidden="true">
            <i className="bi bi-info-circle"></i>
          </span>
        </div>
      ) : (
        <div key="foto-belakang" className="kartu-foto-isi kartu-foto-belakang kartu-sisi-pudar p-3 d-flex flex-column">
          <span className="kartu-foto-ikon" aria-hidden="true">
            <i className="bi bi-arrow-counterclockwise"></i>
          </span>
          <h6 className="fw-bold mb-2 pe-4">{produk.nama}</h6>
          <div className="kartu-foto-deskripsi small">
            {produk.deskripsi || "Belum ada deskripsi produk."}
          </div>
        </div>
      )}
    </div>
  );
}
