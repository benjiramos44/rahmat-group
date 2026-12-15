// ============================================================
// KOMPONEN INFO ADMIN & LOGOUT SIDEBAR - Rahmat Group
// ============================================================

"use client";

import { useEffect, useState } from "react";
import { buatSupabaseBrowser } from "@/lib/supabase/client";
import TombolLogout from "@/components/TombolLogout";

export default function AdminSidebarUser() {
  const [namaAdmin, setNamaAdmin] = useState("Admin");

  useEffect(() => {
    const supabase = buatSupabaseBrowser();

    supabase.auth.getUser().then(async ({ data }) => {
      const user = data?.user;
      if (!user) return;

      try {
        const { data: profile } = await supabase
          .from("profiles")
          .select("nama")
          .eq("id", user.id)
          .single();

        if (profile?.nama) {
          setNamaAdmin(profile.nama);
        } else if (user.user_metadata?.nama) {
          setNamaAdmin(user.user_metadata.nama);
        } else if (user.email) {
          setNamaAdmin(user.email.split("@")[0]);
        }
      } catch {
        if (user.user_metadata?.nama) {
          setNamaAdmin(user.user_metadata.nama);
        } else if (user.email) {
          setNamaAdmin(user.email.split("@")[0]);
        }
      }
    });
  }, []);

  return (
    <div className="sidebar-footer">
      <div className="d-flex align-items-center gap-2 mb-3 px-1 text-truncate">
        <i className="bi bi-person-circle fs-5 text-success"></i>
        <div className="overflow-hidden">
          <div className="text-white small fw-semibold text-truncate">{namaAdmin}</div>
          <div className="text-secondary" style={{ fontSize: "0.72rem" }}>Administrator</div>
        </div>
      </div>
      <TombolLogout className="btn-sidebar-keluar w-100" redirectUrl="/">
        🚪 Keluar
      </TombolLogout>
    </div>
  );
}
