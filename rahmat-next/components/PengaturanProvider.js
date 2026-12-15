// ============================================================
// CONTEXT PENGATURAN TOKO - Rahmat Group
// Menyediakan data dinamis pengaturan (nomor WA, jam, alamat) ke Client Component.
// ============================================================

"use client";

import { createContext, useContext } from "react";
import { NOMOR_WA_DEFAULT } from "@/lib/config";

const PengaturanContext = createContext({
  nomor_wa: NOMOR_WA_DEFAULT,
  nomor_wa_tampil: "0856-0843-3105",
  jam_operasional: "Senin - Sabtu: 08.00 - 21.00 WIB | Minggu: 09.00 - 17.00 WIB",
  alamat: "Pusat Kerajinan Songkok, Jawa Timur, Indonesia",
  email: "rahmatgroup.official@gmail.com",
});

export function PengaturanProvider({ children, pengaturan }) {
  return (
    <PengaturanContext.Provider value={pengaturan || {}}>
      {children}
    </PengaturanContext.Provider>
  );
}

export function usePengaturan() {
  return useContext(PengaturanContext);
}
