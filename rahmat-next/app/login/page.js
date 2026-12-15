// ============================================================
// HALAMAN LOGIN - Rahmat Group
// Client Component karena ada interaksi form + state.
// Alur: signInWithPassword → query profiles → redirect berdasarkan role.
// Admin → /admin, user biasa → / (beranda, bukan /akun).
// ============================================================

"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { buatSupabaseBrowser } from "@/lib/supabase/client";
import { terjemahkanErrorSupabase } from "@/lib/auth-helpers";
import AlertAuth from "@/components/AlertAuth";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ tipe: "", pesan: "" });
  // Flag agar tombol tetap nonaktif setelah sukses sampai redirect selesai
  const [berhasil, setBerhasil] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    // Validasi sederhana
    if (!email.trim() || !password) {
      setAlert({ tipe: "error", pesan: "Mohon masukkan email dan kata sandi." });
      return;
    }

    setLoading(true);
    setAlert({ tipe: "", pesan: "" });

    try {
      const supabase = buatSupabaseBrowser();

      // 1. Login ke Supabase Auth
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) throw error;

      const user = data.user;
      if (!user) throw new Error("Data pengguna tidak ditemukan.");

      // 2. Ambil role dan nama dari tabel profiles
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role, nama")
        .eq("id", user.id)
        .single();

      if (profileError || !profile || !profile.role) {
        console.error("Gagal mengambil profil akun:", profileError);
        throw new Error("Gagal memuat data profil akun Anda. Silakan hubungi admin atau coba lagi.");
      }

      const role = profile.role;
      const namaUser = profile.nama || "Pengguna";

      // Tampilkan pesan sukses (nama sebagai teks, bukan HTML → aman dari XSS)
      setAlert({
        tipe: "success",
        pesan: `Selamat datang kembali, ${namaUser}! Mengarahkan...`,
      });

      // Tandai berhasil agar tombol tetap nonaktif sampai perpindahan selesai
      setBerhasil(true);

      // 3. Arahkan sesuai role dengan router.replace + router.refresh, serta cadangan full reload
      const tujuan = role === "admin" ? "/admin" : "/";
      router.replace(tujuan);
      router.refresh();
      setTimeout(() => {
        if (window.location.pathname === "/login") {
          window.location.assign(tujuan);
        }
      }, 800);
    } catch (err) {
      console.error("Error login:", err);
      setAlert({ tipe: "error", pesan: terjemahkanErrorSupabase(err) });
      setLoading(false); // Aktifkan kembali tombol agar bisa coba lagi
    }
  }

  return (
    <>
      {/* Navbar sederhana untuk halaman login (di luar route group public) */}
      <nav className="navbar navbar-expand-lg sticky-top shadow-sm">
        <div className="container">
          <Link className="navbar-brand d-flex align-items-center gap-2" href="/">
            <Image
              src="/gambar/logo.png"
              alt="Logo Rahmat Group Cerme"
              width={36}
              height={36}
              className="rounded-circle object-fit-contain bg-white p-1"
            />
            <span>RAHMAT <span className="text-white">GROUP</span></span>
          </Link>
          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navLogin"
          >
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse" id="navLogin">
            <ul className="navbar-nav ms-auto align-items-lg-center">
              <li className="nav-item">
                <Link className="nav-link" href="/">Beranda</Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" href="/produk">Produk</Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" href="/cara-pesan">Cara Pesan</Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" href="/kontak">Kontak</Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" href="/daftar">
                  <i className="bi bi-person-plus me-1"></i>Daftar
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      {/* Konten form login */}
      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-md-8 col-lg-5">
            <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 bg-white">
              {/* Header */}
              <div className="text-center mb-4">
                <div
                  className="d-inline-flex align-items-center justify-content-center bg-success-subtle text-success rounded-circle mb-3"
                  style={{ width: 60, height: 60 }}
                >
                  <i className="bi bi-shield-lock-fill fs-3"></i>
                </div>
                <h3 className="fw-bold" style={{ color: "var(--hijau-tua)" }}>
                  Selamat Datang
                </h3>
                <p className="text-muted small">
                  Masuk ke akun pelanggan atau panel administrator
                </p>
              </div>

              {/* Alert pesan (React state, bukan innerHTML) */}
              <AlertAuth tipe={alert.tipe} pesan={alert.pesan} />

              {/* Form login */}
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="loginEmail" className="form-label fw-semibold">
                    Alamat Email
                  </label>
                  <div className="input-group">
                    <span className="input-group-text">
                      <i className="bi bi-envelope"></i>
                    </span>
                    <input
                      type="email"
                      className="form-control"
                      id="loginEmail"
                      placeholder="nama@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label htmlFor="loginPassword" className="form-label fw-semibold">
                    Kata Sandi
                  </label>
                  <div className="input-group">
                    <span className="input-group-text">
                      <i className="bi bi-lock"></i>
                    </span>
                    <input
                      type="password"
                      className="form-control"
                      id="loginPassword"
                      placeholder="Masukkan kata sandi"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-rahmat w-100 py-2 fw-bold"
                  disabled={loading || berhasil}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Memeriksa akun...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-box-arrow-in-right me-1"></i> Masuk
                    </>
                  )}
                </button>
              </form>

              {/* Link ke halaman daftar */}
              <div className="text-center mt-4 pt-3 border-top">
                <span className="text-muted small">Belum memiliki akun? </span>
                <Link
                  href="/daftar"
                  className="fw-semibold text-decoration-none"
                  style={{ color: "var(--hijau-muda)" }}
                >
                  Daftar di sini
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
