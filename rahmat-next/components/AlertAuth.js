// ============================================================
// KOMPONEN ALERT AUTH - Rahmat Group
// Menampilkan pesan sukses/error di halaman login dan daftar.
// Memakai React state (BUKAN innerHTML) untuk menghindari XSS.
// ============================================================

"use client";

/**
 * Komponen alert untuk halaman autentikasi.
 * @param {{ tipe: "success"|"error", pesan: string }} props
 */
export default function AlertAuth({ tipe, pesan }) {
  if (!pesan) return null;

  const isSukses = tipe === "success";

  return (
    <div
      className={`alert alert-${isSukses ? "success" : "danger"} d-flex align-items-center`}
      role="alert"
    >
      <i
        className={`bi bi-${isSukses ? "check-circle-fill" : "exclamation-triangle-fill"} me-2 fs-5`}
      ></i>
      <div>{pesan}</div>
    </div>
  );
}
