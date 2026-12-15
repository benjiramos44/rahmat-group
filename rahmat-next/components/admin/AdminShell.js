"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import AdminSidebarUser from "@/components/AdminSidebarUser";
import TombolTema from "@/components/TombolTema";
import TombolLogout from "@/components/TombolLogout";

const MENU_ADMIN = [
  { href: "/admin/ringkasan", title: "📊 Ringkasan" },
  { href: "/admin/pesanan", title: "📦 Pesanan", isPesanan: true },
  { href: "/admin/produk", title: "🎩 Produk" },
  { href: "/admin/stok", title: "🏬 Stok & gudang" },
  { href: "/admin/pelanggan", title: "👥 Pelanggan" },
  { href: "/admin/laporan", title: "📈 Laporan" },
  { href: "/admin/promo", title: "🎟️ Promo" },
  { href: "/admin/pengaturan", title: "⚙️ Pengaturan" },
];

export default function AdminShell({ children, jumlahPesananBaru = 0 }) {
  const pathname = usePathname();
  const [sidebarBuka, setSidebarBuka] = useState(false);

  useEffect(() => {
    setSidebarBuka(false);
  }, [pathname]);

  return (
    <div className="admin-container">
      {sidebarBuka && (
        <div
          className="admin-sidebar-backdrop d-lg-none"
          onClick={() => setSidebarBuka(false)}
          aria-hidden="true"
        />
      )}

      <aside className={`admin-sidebar glass-sidebar ${sidebarBuka ? "buka" : ""}`}>
        <div className="sidebar-header d-flex justify-content-between align-items-center">
          <div>
            <Link href="/admin/ringkasan" className="sidebar-brand d-flex align-items-center gap-2">
              <Image
                src="/gambar/logo.png"
                alt="Logo Rahmat Group Cerme"
                width={32}
                height={32}
                className="rounded-circle object-fit-contain bg-white p-1"
              />
              <span>Rahmat Group</span>
            </Link>
          </div>
          <button
            type="button"
            className="btn-menu-toggle d-md-none"
            onClick={() => setSidebarBuka(false)}
            aria-label="Tutup menu"
          >
            ✕
          </button>
        </div>

        <nav className="sidebar-nav">
          {MENU_ADMIN.map((item) => {
            const aktif = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`sidebar-btn ${aktif ? "active" : ""}`}
              >
                <span className="sidebar-btn-title d-flex justify-content-between align-items-center w-100">
                  <span>{item.title}</span>
                  {item.isPesanan && jumlahPesananBaru > 0 && (
                    <span
                      style={{
                        background: "#1e3a8a",
                        color: "#93c5fd",
                        padding: "1px 8px",
                        borderRadius: "20px",
                        fontSize: "0.72rem",
                        fontWeight: 700,
                      }}
                    >
                      {jumlahPesananBaru}
                    </span>
                  )}
                </span>
              </Link>
            );
          })}
        </nav>

        <div style={{ padding: "0 16px 8px" }}>
          <TombolTema className="btn btn-sm btn-outline-light w-100" />
        </div>

        <AdminSidebarUser />
      </aside>

      <div className="admin-main-wrapper">
        <div className="admin-topbar-mobile">
          <Link href="/admin/ringkasan" className="sidebar-brand">
            <span className="dot"></span>
            Rahmat Group
          </Link>
          <div className="d-flex align-items-center gap-2">
            <TombolTema className="btn-menu-toggle" />
            <button
              type="button"
              className="btn-menu-toggle d-inline-flex align-items-center gap-1"
              onClick={() => setSidebarBuka((v) => !v)}
              aria-label="Buka menu admin"
            >
              <span>☰ Menu</span>
              {jumlahPesananBaru > 0 && (
                <span
                  style={{
                    background: "#1e3a8a",
                    color: "#93c5fd",
                    padding: "0 6px",
                    borderRadius: "12px",
                    fontSize: "0.7rem",
                    fontWeight: 700,
                  }}
                >
                  {jumlahPesananBaru}
                </span>
              )}
            </button>
            <TombolLogout className="btn btn-sm btn-outline-danger" redirectUrl="/">
              Keluar
            </TombolLogout>
          </div>
        </div>

        <main className="admin-content-area">{children}</main>
      </div>
    </div>
  );
}
