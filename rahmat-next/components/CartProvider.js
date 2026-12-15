"use client";

import { createContext, useContext, useEffect, useState } from "react";

const STORAGE_CART = "rahmat_group_cart";

const CartContext = createContext({
  cart: [],
  totalItems: 0,
  subtotal: 0,
  tambahKeKeranjang: () => {},
  ubahJumlah: () => {},
  hapusItem: () => {},
  kosongkanKeranjang: () => {},
  notifikasi: null,
});

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [sudahDimuat, setSudahDimuat] = useState(false);
  const [notifikasi, setNotifikasi] = useState(null);

  // Baca localStorage HANYA di useEffect untuk menghindari hydration mismatch
  useEffect(() => {
    try {
      const dataLokal = localStorage.getItem(STORAGE_CART);
      if (dataLokal) {
        setCart(JSON.parse(dataLokal));
      }
    } catch (err) {
      console.error("Gagal membaca cart dari localStorage", err);
    }
    setSudahDimuat(true);
  }, []);

  // Simpan ke localStorage setiap kali state cart berubah (setelah mount pertama)
  useEffect(() => {
    if (!sudahDimuat) return;
    try {
      localStorage.setItem(STORAGE_CART, JSON.stringify(cart));
    } catch (err) {
      console.error("Gagal menyimpan cart ke localStorage", err);
    }
  }, [cart, sudahDimuat]);

  const tampilkanNotifikasi = (pesan) => {
    setNotifikasi(pesan);
    setTimeout(() => {
      setNotifikasi(null);
    }, 3000);
  };

  const tambahKeKeranjang = (produk, ukuranDipilih, qty = 1) => {
    if (!produk || !produk.tersedia) return;

    const ukuran = ukuranDipilih || (produk.ukuran && produk.ukuran[0]) || "-";

    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex(
        (item) => item.id === produk.id && item.ukuran === ukuran
      );

      let newCart;
      if (existingIndex > -1) {
        newCart = [...prevCart];
        newCart[existingIndex] = {
          ...newCart[existingIndex],
          qty: newCart[existingIndex].qty + qty,
        };
      } else {
        newCart = [
          ...prevCart,
          {
            id: produk.id,
            nama: produk.nama,
            harga: produk.harga,
            gambar: produk.gambar || "/gambar/placeholder.svg",
            ukuran: ukuran,
            qty: qty,
          },
        ];
      }
      return newCart;
    });

    tampilkanNotifikasi(`🛒 ${produk.nama} (${ukuran}) berhasil ditambah ke keranjang!`);
  };

  const ubahJumlah = (index, delta) => {
    setCart((prevCart) => {
      const target = prevCart[index];
      if (!target) return prevCart;

      const newQty = target.qty + delta;
      if (newQty <= 0) {
        if (typeof window !== "undefined" && window.confirm("Hapus produk ini dari keranjang?")) {
          return prevCart.filter((_, i) => i !== index);
        }
        return prevCart;
      }

      const newCart = [...prevCart];
      newCart[index] = { ...target, qty: newQty };
      return newCart;
    });
  };

  const hapusItem = (index) => {
    setCart((prevCart) => prevCart.filter((_, i) => i !== index));
    tampilkanNotifikasi("Item telah dihapus dari keranjang.");
  };

  const kosongkanKeranjang = () => {
    setCart([]);
  };

  const totalItems = cart.reduce((total, item) => total + (item.qty || 0), 0);
  const subtotal = cart.reduce((total, item) => total + item.harga * item.qty, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        totalItems,
        subtotal,
        tambahKeKeranjang,
        ubahJumlah,
        hapusItem,
        kosongkanKeranjang,
        notifikasi,
      }}
    >
      {children}
      {/* Toast notifikasi melayang sesuai gaya web lama */}
      {notifikasi && (
        <div
          className="position-fixed bottom-0 end-0 p-3"
          style={{ zIndex: 1060 }}
        >
          <div className="toast show align-items-center text-white bg-dark border-0 shadow-lg">
            <div className="d-flex">
              <div className="toast-body">{notifikasi}</div>
            </div>
          </div>
        </div>
      )}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
