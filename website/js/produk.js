// ============================================================
// RAHMAT GROUP - Data Produk
// Untuk menambah/ubah produk, edit bagian ini saja.
// ============================================================

const daftarProduk = [
  {
    id: 1,
    nama: "Peci Hitam Polos Premium",
    harga: 85000,
    deskripsi: "Peci hitam klasik dari bahan beludru lembut berkualitas tinggi. Cocok untuk sholat, acara formal, maupun sehari-hari.",
    ukuran: ["S (54)", "M (56)", "L (58)", "XL (60)"],
    gambar: "gambar/produk-1.jpg",
    tersedia: true
  },
  {
    id: 2,
    nama: "Peci Bordir Emas",
    harga: 120000,
    deskripsi: "Peci dengan motif bordir emas elegan di bagian tepi. Tampil mewah dan berkelas di setiap kesempatan.",
    ukuran: ["S (54)", "M (56)", "L (58)", "XL (60)"],
    gambar: "gambar/produk-2.jpg",
    tersedia: true
  },
  {
    id: 3,
    nama: "Peci Rajut Cokelat",
    harga: 95000,
    deskripsi: "Peci dari rajutan benang premium warna cokelat natural. Ringan, adem, dan nyaman dipakai seharian.",
    ukuran: ["M (56)", "L (58)", "XL (60)"],
    gambar: "gambar/produk-3.jpg",
    tersedia: true
  },
  {
    id: 4,
    nama: "Peci Putih Haji",
    harga: 75000,
    deskripsi: "Peci putih bersih, cocok untuk ibadah umroh, haji, maupun kegiatan keagamaan. Bahan ringan dan mudah dicuci.",
    ukuran: ["S (54)", "M (56)", "L (58)", "XL (60)"],
    gambar: "gambar/produk-4.jpg",
    tersedia: true
  },
  {
    id: 5,
    nama: "Peci Hitam Bordir Motif",
    harga: 135000,
    deskripsi: "Peci hitam dengan bordir motif islami yang indah. Pilihan terbaik untuk pernikahan, wisuda, dan acara resmi.",
    ukuran: ["S (54)", "M (56)", "L (58)", "XL (60)"],
    gambar: "gambar/produk-5.jpg",
    tersedia: true
  },
  {
    id: 6,
    nama: "Peci Suede Abu-abu",
    harga: 110000,
    deskripsi: "Peci modern dari bahan suede abu-abu. Desain minimalis yang cocok dipadukan dengan pakaian formal maupun kasual.",
    ukuran: ["M (56)", "L (58)", "XL (60)"],
    gambar: "gambar/produk-6.jpg",
    tersedia: false // contoh: stok habis
  }
];

// Nomor WhatsApp Rahmat Group (ganti dengan nomor asli)
const NOMOR_WA = "6285608433105";

// Format harga ke Rupiah
function formatRupiah(angka) {
  return "Rp " + angka.toLocaleString("id-ID");
}
