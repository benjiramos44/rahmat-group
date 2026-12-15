"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useCart } from "@/components/CartProvider";
import { buatSupabaseBrowser } from "@/lib/supabase/client";
import TombolLogout from "@/components/TombolLogout";
import TombolTema from "@/components/TombolTema";

const MENU_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/produk", label: "Produk" },
  { href: "/cara-pesan", label: "Cara Pesan" },
  { href: "/tentang", label: "Tentang Kami" },
  { href: "/kontak", label: "Kontak" },
];

export default function Navbar() {
  const { totalItems } = useCart();
  const pathname = usePathname();
  const [user, setUser] = useState(null);
  const [namaUser, setNamaUser] = useState("");
  const [menuTerbuka, setMenuTerbuka] = useState(false);

  useEffect(() => {
    const supabase = buatSupabaseBrowser();

    async function ambilProfil(userId, userEmail, userMeta) {
      try {
        const { data: profile } = await supabase
          .from("profiles")
          .select("nama")
          .eq("id", userId)
          .single();

        if (profile?.nama) {
          setNamaUser(profile.nama);
        } else {
          setNamaUser(userMeta?.nama || userEmail?.split("@")[0] || "User");
        }
      } catch {
        setNamaUser(userMeta?.nama || userEmail?.split("@")[0] || "User");
      }
    }

    supabase.auth.getUser().then(({ data }) => {
      const u = data?.user || null;
      setUser(u);
      if (u) {
        ambilProfil(u.id, u.email, u.user_metadata);
      } else {
        setNamaUser("");
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user || null;
      setUser(u);
      if (u) {
        ambilProfil(u.id, u.email, u.user_metadata);
      } else {
        setNamaUser("");
      }
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  useEffect(() => {
    setMenuTerbuka(false);
  }, [pathname]);

  return (
    <>
      <nav className="navbar navbar-expand-lg sticky-top shadow-sm">
        <div className="container">
          <Link className="navbar-brand d-flex align-items-center gap-2" href="/">
            <Image
              src="/gambar/logo.png"
              alt="Logo Rahmat Group Cerme"
              width={38}
              height={38}
              className="rounded-circle object-fit-contain bg-white p-1"
            />
            <span>
              RAHMAT <span className="text-white">GROUP</span>
            </span>
          </Link>

          <button
            className="navbar-toggler d-lg-none d-flex align-items-center gap-2 border-0 text-white"
            type="button"
            onClick={() => setMenuTerbuka((prev) => !prev)}
            aria-controls="navDrawerMobile"
            aria-expanded={menuTerbuka}
            aria-label="Buka menu navigasi"
          >
            <span className="small fw-semibold">Menu</span>
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse d-none d-lg-flex" id="navMenu">
            <ul className="navbar-nav ms-auto align-items-lg-center">
              {MENU_LINKS.map((item) => (
                <li className="nav-item" key={item.href}>
                  <Link
                    className={`nav-link ${pathname === item.href ? "active" : ""}`}
                    href={item.href}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}

              {user ? (
                <li className="nav-item d-flex align-items-center gap-2 ms-lg-2 my-2 my-lg-0">
                  <span
                    className="badge bg-light text-dark border px-2 py-1 text-truncate"
                    style={{ maxWidth: "160px" }}
                  >
                    <i className="bi bi-person-circle me-1 text-success"></i>
                    {namaUser}
                  </span>
                  <TombolLogout className="btn btn-outline-danger btn-sm px-2 py-1">
                    <i className="bi bi-box-arrow-right me-1"></i>Keluar
                  </TombolLogout>
                </li>
              ) : (
                <li className="nav-item">
                  <Link className="nav-link" href="/login">
                    <i className="bi bi-box-arrow-in-right me-1"></i>Masuk
                  </Link>
                </li>
              )}

              <li className="nav-item ms-lg-2 my-2 my-lg-0">
                <TombolTema className="btn btn-sm btn-outline-light" />
              </li>

              <li className="nav-item ms-lg-2">
                <Link
                  className="nav-link nav-cart-btn position-relative"
                  href="/keranjang"
                  title="Keranjang Belanja"
                >
                  <i className="bi bi-cart3 fs-5"></i>
                  <span className="cart-badge">{totalItems}</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      {menuTerbuka && (
        <div
          className="mobile-nav-backdrop d-lg-none"
          onClick={() => setMenuTerbuka(false)}
          aria-hidden="true"
        />
      )}

      <aside
        id="navDrawerMobile"
        className={`mobile-nav-drawer d-lg-none ${menuTerbuka ? "open" : ""}`}
        aria-hidden={!menuTerbuka}
      >
        <div className="mobile-nav-list">
          {MENU_LINKS.map((item) => {
            const aktif = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`mobile-nav-item ${aktif ? "active" : ""}`}
                onClick={() => setMenuTerbuka(false)}
              >
                {item.label}
              </Link>
            );
          })}

          <hr className="mobile-nav-divider" />

          <Link
            href="/keranjang"
            className={`mobile-nav-item d-flex justify-content-between align-items-center ${
              pathname === "/keranjang" ? "active" : ""
            }`}
            onClick={() => setMenuTerbuka(false)}
          >
            <span>Keranjang</span>
            <span className="badge rounded-pill bg-success">{totalItems}</span>
          </Link>

          <div className="mobile-nav-item d-flex justify-content-between align-items-center">
            <span>Tampilan</span>
            <TombolTema className="btn btn-sm btn-outline-secondary" />
          </div>

          {user ? (
            <>
              <div className="mobile-nav-item text-muted small">
                Masuk sebagai <strong>{namaUser}</strong>
              </div>
              <div className="px-3 pt-2">
                <TombolLogout className="btn btn-link text-danger fw-semibold p-0 text-decoration-none">
                  Logout
                </TombolLogout>
              </div>
            </>
          ) : (
            <Link
              href="/login"
              className={`mobile-nav-item ${pathname === "/login" ? "active" : ""}`}
              onClick={() => setMenuTerbuka(false)}
            >
              Masuk
            </Link>
          )}
        </div>
      </aside>
    </>
  );
}
