// ============================================================
// HALAMAN DAFTAR (REGISTRASI) - Rahmat Group
// Client Component karena ada interaksi form + state.
// Alur: signUp dengan metadata {nama, nomor_wa} → redirect ke /login.
// Role TIDAK dikirim dari klien (trigger DB yang menentukan role='user').
// ============================================================

"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { buatSupabaseBrowser } from "@/lib/supabase/client";
import { terjemahkanErrorSupabase } from "@/lib/auth-helpers";
import AlertAuth from "@/components/AlertAuth";

export default function DaftarPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    nama: "",
    email: "",
    nomorWa: "",
    password: "",
    konfirmasi: "",
  });
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ tipe: "", pesan: "" });
  const [berhasil, setBerhasil] = useState(false);

  // Handler perubahan input form
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const { nama, email, nomorWa, password, konfirmasi } = form;

    // Validasi: semua field wajib diisi
    if (!nama.trim() || !email.trim() || !nomorWa.trim() || !password) {
      setAlert({ tipe: "error", pesan: "Mohon lengkapi semua data formulir." });
      return;
    }

    // Validasi: minimal 6 karakter
    if (password.length < 6) {
      setAlert({ tipe: "error", pesan: "Kata sandi minimal 6 karakter." });
      return;
    }

    // Validasi: konfirmasi harus cocok
    if (password !== konfirmasi) {
      setAlert({ tipe: "error", pesan: "Konfirmasi kata sandi tidak cocok." });
      return;
    }

    setLoading(true);
    setAlert({ tipe: "", pesan: "" });

    try {
      const supabase = buatSupabaseBrowser();

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            nama: nama.trim(),
            nomor_wa: nomorWa.trim(),
            // Role tidak dikirim dari klien; trigger database menetapkan role='user'
          },
        },
      });

      if (error) throw error;

      setAlert({
        tipe: "success",
        pesan: "Pendaftaran berhasil! Akun Anda telah dibuat. Mengarahkan ke halaman masuk...",
      });

      setBerhasil(true);

      // Redirect ke login setelah 1.8 detik (sama seperti kode lama)
      setTimeout(() => {
        router.push("/login");
      }, 1800);
    } catch (err) {
      console.error("Error pendaftaran:", err);
      setAlert({ tipe: "error", pesan: terjemahkanErrorSupabase(err) });
      setLoading(false);
    }
  }

  return (
    <>
      {/* Navbar sederhana untuk halaman daftar (di luar route group public) */}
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
            data-bs-target="#navDaftar"
          >
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse" id="navDaftar">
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
                <Link className="nav-link" href="/login">
                  <i className="bi bi-box-arrow-in-right me-1"></i>Masuk
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      {/* Konten form pendaftaran */}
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
                  <i className="bi bi-person-plus-fill fs-3"></i>
                </div>
                <h3 className="fw-bold" style={{ color: "var(--hijau-tua)" }}>
                  Daftar Akun Baru
                </h3>
                <p className="text-muted small">
                  Buat akun untuk memesan peci dan memantau riwayat transaksi Anda
                </p>
              </div>

              {/* Alert pesan */}
              <AlertAuth tipe={alert.tipe} pesan={alert.pesan} />

              {/* Form registrasi */}
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="daftarNama" className="form-label fw-semibold">
                    Nama Lengkap *
                  </label>
                  <div className="input-group">
                    <span className="input-group-text">
                      <i className="bi bi-person"></i>
                    </span>
                    <input
                      type="text"
                      className="form-control"
                      id="daftarNama"
                      name="nama"
                      maxLength={100}
                      placeholder="Contoh: Ahmad Fauzi"
                      value={form.nama}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label htmlFor="daftarEmail" className="form-label fw-semibold">
                    Alamat Email *
                  </label>
                  <div className="input-group">
                    <span className="input-group-text">
                      <i className="bi bi-envelope"></i>
                    </span>
                    <input
                      type="email"
                      className="form-control"
                      id="daftarEmail"
                      name="email"
                      maxLength={100}
                      placeholder="nama@email.com"
                      value={form.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label htmlFor="daftarWa" className="form-label fw-semibold">
                    Nomor WhatsApp *
                  </label>
                  <div className="input-group">
                    <span className="input-group-text">
                      <i className="bi bi-whatsapp"></i>
                    </span>
                    <input
                      type="tel"
                      className="form-control"
                      id="daftarWa"
                      name="nomorWa"
                      maxLength={20}
                      pattern="^[0-9+\-\s]{8,20}$"
                      title="Nomor WhatsApp minimal 8 digit"
                      placeholder="08xxxxxxxxxx"
                      value={form.nomorWa}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label htmlFor="daftarPassword" className="form-label fw-semibold">
                    Kata Sandi *
                  </label>
                  <div className="input-group">
                    <span className="input-group-text">
                      <i className="bi bi-lock"></i>
                    </span>
                    <input
                      type="password"
                      className="form-control"
                      id="daftarPassword"
                      name="password"
                      placeholder="Minimal 6 karakter"
                      minLength={6}
                      value={form.password}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label htmlFor="daftarKonfirmasi" className="form-label fw-semibold">
                    Konfirmasi Kata Sandi *
                  </label>
                  <div className="input-group">
                    <span className="input-group-text">
                      <i className="bi bi-shield-lock"></i>
                    </span>
                    <input
                      type="password"
                      className="form-control"
                      id="daftarKonfirmasi"
                      name="konfirmasi"
                      placeholder="Ulangi kata sandi"
                      minLength={6}
                      value={form.konfirmasi}
                      onChange={handleChange}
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
                      Mendaftarkan akun...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-person-plus-fill me-1"></i> Daftar Sekarang
                    </>
                  )}
                </button>
              </form>

              {/* Link ke halaman login */}
              <div className="text-center mt-4 pt-3 border-top">
                <span className="text-muted small">Sudah memiliki akun? </span>
                <Link
                  href="/login"
                  className="fw-semibold text-decoration-none"
                  style={{ color: "var(--hijau-muda)" }}
                >
                  Masuk di sini
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
