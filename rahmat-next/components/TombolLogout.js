// ============================================================
// KOMPONEN TOMBOL LOGOUT - Rahmat Group
// Client Component dengan konfirmasi dialog sebelum keluar.
// ============================================================

"use client";

import { useRouter } from "next/navigation";
import { buatSupabaseBrowser } from "@/lib/supabase/client";

export default function TombolLogout({ className = "", children, redirectUrl = "/login" }) {
  const router = useRouter();

  async function handleLogout() {
    if (confirm("Apakah Anda yakin ingin keluar dari akun?")) {
      try {
        const supabase = buatSupabaseBrowser();
        await supabase.auth.signOut();
      } catch (err) {
        console.error("Gagal logout:", err);
      } finally {
        router.push(redirectUrl);
        router.refresh();
      }
    }
  }

  return (
    <button type="button" onClick={handleLogout} className={className}>
      {children || (
        <>
          <i className="bi bi-box-arrow-right me-1"></i> Keluar
        </>
      )}
    </button>
  );
}
