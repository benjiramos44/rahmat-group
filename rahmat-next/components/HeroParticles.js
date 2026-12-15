"use client";

import { useEffect, useRef } from "react";

// Komponen partikel emas melayang di hero section (animasi canvas sesuai web lama)
export default function HeroParticles() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Hormati preferensi pengguna jika mematikan animasi di sistem OS / browser
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      canvas.style.display = "none";
      return;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let lebar, tinggi;
    let partikel = [];
    let animId = null;

    function hitungJumlahPartikel() {
      return window.innerWidth < 768 ? 16 : 38;
    }

    function resizeCanvas() {
      const parent = canvas.parentElement;
      lebar = canvas.width = parent ? parent.offsetWidth : window.innerWidth;
      tinggi = canvas.height = parent ? parent.offsetHeight : window.innerHeight;
    }

    function buatPartikel() {
      return {
        x: Math.random() * lebar,
        y: Math.random() * tinggi,
        radius: Math.random() * 1.8 + 0.6,
        kecepatanY: -(Math.random() * 0.45 + 0.18),
        kecepatanX: (Math.random() - 0.5) * 0.22,
        alpha: Math.random() * 0.55 + 0.25,
        alphaArah: (Math.random() * 0.008 + 0.004) * (Math.random() > 0.5 ? 1 : -1),
        warna: Math.random() > 0.35 ? "240, 192, 64" : "255, 230, 150",
      };
    }

    function setupPartikel() {
      resizeCanvas();
      const total = hitungJumlahPartikel();
      partikel = [];
      for (let i = 0; i < total; i++) {
        partikel.push(buatPartikel());
      }
    }

    function renderPartikel() {
      ctx.clearRect(0, 0, lebar, tinggi);

      for (let i = 0; i < partikel.length; i++) {
        const p = partikel[i];
        p.y += p.kecepatanY;
        p.x += p.kecepatanX;

        p.alpha += p.alphaArah;
        if (p.alpha > 0.85 || p.alpha < 0.2) {
          p.alphaArah = -p.alphaArah;
        }

        if (p.y < -10) {
          p.y = tinggi + 10;
          p.x = Math.random() * lebar;
        }
        if (p.x < -10) p.x = lebar + 10;
        if (p.x > lebar + 10) p.x = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.warna}, ${Math.max(0, Math.min(1, p.alpha))})`;
        ctx.shadowBlur = 8;
        ctx.shadowColor = `rgba(240, 192, 64, 0.7)`;
        ctx.fill();
      }

      animId = requestAnimationFrame(renderPartikel);
    }

    setupPartikel();
    renderPartikel();

    const handleResize = () => {
      resizeCanvas();
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (animId) cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      id="heroParticles"
      className="hero-particles"
      aria-hidden="true"
    />
  );
}
