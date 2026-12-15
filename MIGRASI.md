# MIGRASI.md: Rahmat Group ke Next.js

Dokumen acuan tetap untuk semua tahap migrasi. Baca file ini sebelum mengerjakan tahap apa pun, lalu baca PROGRES.md untuk melihat tahap yang sudah selesai.

## Tujuan

Migrasikan web "Rahmat Group" (produsen peci/songkok) dari HTML + CSS + JavaScript biasa (vanilla) ke Next.js (App Router), memakai JavaScript (bukan TypeScript). Fokus migrasi saja: pertahankan fitur dan tampilan yang ada, jangan menambah fitur baru.

Stack lama: Bootstrap 5 + Bootstrap Icons, backend Supabase.

## Struktur project saat ini

### Sisi user
- `index.html`: beranda (hero, keunggulan, 3 produk unggulan)
- `produk.html`: semua produk + tombol WhatsApp otomatis
- `cara-pesan.html`: form pesanan lengkap + FAQ
- `tentang.html`: profil usaha, visi-misi, statistik
- `kontak.html`: info kontak, peta, form pesan singkat
- `css/style.css`: seluruh tampilan (tema hijau & emas)
- `js/produk.js`: data 6 produk + `NOMOR_WA` + fungsi `formatRupiah`
- `js/script.js`: fungsi WhatsApp otomatis, form, render produk

### Sisi auth & admin
- `daftar.html`, `login.html`
- `js/config.js`: URL dan Anon Key Supabase (+ `isSupabaseConfigured`)
- `js/auth.js`: `prosesDaftar`, `prosesLogin`, `prosesLogout`, `periksaAksesAdmin`, `terjemahkanErrorSupabase`, `tampilkanAlertAuth`
- `css/admin.css`: tema admin hijau tua, kartu grid, efek hover
- `admin/index.html`: panel utama (judul, subjudul, 8 kartu menu)
- `admin/` placeholder: `ringkasan`, `pesanan`, `produk`, `stok`, `pelanggan`, `laporan`, `promo`, `pengaturan` (.html)

### Backend
- `supabase/schema.sql`: jangan diubah kecuali saya setuju.

## Fakta tentang kode lama

- Data produk berbentuk array `daftarProduk` dengan field: `id`, `nama`, `harga`, `deskripsi`, `ukuran` (array string seperti "M (56)"), `gambar` ("gambar/produk-N.jpg"), `tersedia` (boolean). Tidak ada field kategori.
- Foto produk BELUM tersedia (folder `gambar/` kosong). Foto asli akan saya tambahkan nanti.
- Produk 6 (Peci Suede Abu-abu) `tersedia: false`.
- Login: `signInWithPassword`, lalu membaca `role` dan `nama` dari tabel `profiles`. Jika gagal membaca profil, role default "user". Admin diarahkan ke `admin/index.html`, user biasa ke `akun.html` (halaman ini TIDAK ADA di project).
- Pendaftaran: `signUp` dengan metadata `nama` dan `nomor_wa`. Role tidak dikirim dari klien; trigger database yang menetapkan `role = 'user'`. Pertahankan pola ini.
- `periksaAksesAdmin` memakai `getUser()` lalu cek `profiles.role === "admin"`. Pertahankan `getUser()`, jangan diganti `getSession()`.
- `auth.js` memakai class Bootstrap (`spinner-border`, `alert`, `d-flex`) dan Bootstrap Icons (`bi bi-...`).
- `tampilkanAlertAuth` memasukkan nama user lewat `innerHTML` (celah XSS). Jangan dibawa ke versi baru.
- Nilai di `js/config.js` (URL dan Anon Key Supabase) tidak boleh ditulis ke chat, ke PROGRES.md, atau ke file yang masuk Git. Cukup masuk ke `.env.local`.

## Aturan migrasi

### Umum
- Buat project Next.js baru di folder terpisah `rahmat-next/`. Jangan hapus atau timpa file lama.
- Jangan menambah library di luar kebutuhan tanpa bertanya.
- Jika ada kode lama yang ambigu, tanyakan dulu, jangan menebak.
- Beri komentar singkat di kode supaya saya (mahasiswa) bisa memahami alasan tiap perubahan.
- Responsif, karena kebanyakan pembeli memakai HP.

### Pemetaan halaman
| Lama | Baru |
|---|---|
| `index.html` | `app/(public)/page.js` |
| `produk.html` | `app/(public)/produk/page.js` |
| `cara-pesan.html`, `tentang.html`, `kontak.html` | `app/(public)/<nama>/page.js` |
| `login.html` | `app/login/page.js` |
| `daftar.html` | `app/daftar/page.js` |
| `admin/index.html` | `app/admin/page.js` |
| 8 halaman placeholder admin | `app/admin/<nama>/page.js` (tetap placeholder, jangan menambah fitur) |

### Layout dan komponen
- Route group `(public)` memakai navbar + footer. Admin punya layout sendiri.
- Navbar, footer, dan kartu produk menjadi komponen di `components/`.

### Styling
- Pertahankan `style.css` dan `admin.css` apa adanya. JANGAN ganti ke Tailwind.
- Pasang Bootstrap 5 dan Bootstrap Icons lewat npm (`bootstrap`, `bootstrap-icons`) dan import CSS-nya di layout.
- Jangan memakai JavaScript Bootstrap kecuali memang dibutuhkan; komponen interaktif dibuat dengan state React.

### Data dan helper
- Data produk dipindahkan ke `data/produk.js` tanpa mengubah isinya.
- `NOMOR_WA` pindah ke `lib/config.js`.
- `formatRupiah` pindah ke `lib/format.js` memakai `Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 })` supaya hasilnya sama di server dan browser (contoh: Rp 85.000).
- Jika di `script.js` ada filter atau pengelompokan produk, pindahkan perilakunya apa adanya. Jangan menambah field atau fitur kategori baru.

### Produk, WhatsApp, dan form
- Produk dengan `tersedia: false` menampilkan label "Stok habis" dan tombol WhatsApp-nya dinonaktifkan.
- Ukuran yang dipilih di kartu/detail produk dan form pesanan harus ikut masuk ke pesan WhatsApp otomatis.
- Beranda dan produk adalah Server Component dengan metadata SEO (kata kunci: peci, songkok, Rahmat Group).
- Tombol WhatsApp, pemilih ukuran, form pesanan, dan form kontak menjadi Client Component (`"use client"`).

### Gambar
- Pindahkan ke `public/gambar/` dan pakai `next/image` dengan `alt` deskriptif (contoh: "Peci hitam polos premium Rahmat Group").
- Karena foto asli belum ada, buat `public/gambar/placeholder.svg` dan jadikan fallback otomatis saat file gambar produk tidak ditemukan.
- Kartu memakai `aspect-ratio` tetap (1:1) dengan `object-fit: cover` supaya ukuran kartu stabil.
- Saat foto asli ditaruh dengan nama `produk-N.jpg`, gambar harus langsung terpakai tanpa mengubah kode.

### Supabase dan keamanan
- Pasang `@supabase/supabase-js` dan `@supabase/ssr`.
- URL dan Anon Key pindah ke `.env.local` (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`). Buat `.env.example` tanpa nilai asli, dan pastikan `.env.local` masuk `.gitignore`. Pesan "isi config.js" diganti "isi .env.local".
- Ganti `config.js` dan `auth.js` dengan `lib/supabase/client.js`, `lib/supabase/server.js`, dan `middleware.js`. Pertahankan `terjemahkanErrorSupabase` sebagai helper di `lib/`.
- Middleware melindungi semua rute `/admin/*`: belum login -> redirect ke `/login`, role bukan admin -> redirect ke beranda. Gunakan `getUser()`, bukan `getSession()`.
- Login: admin diarahkan ke `/admin`. User biasa diarahkan ke beranda (`akun.html` tidak ada, jadi jangan membuat halaman `/akun` kecuali saya minta).
- Pendaftaran tetap tidak mengirim role dari klien.
- Notifikasi sukses/gagal dirender sebagai teks React. DILARANG memakai `dangerouslySetInnerHTML` untuk nama user.
- Tombol logout (dengan konfirmasi) ada di navbar dan panel admin.
- Tombol submit kembali normal setelah gagal, dan tetap nonaktif saat berhasil sampai redirect selesai.
- Jangan pernah memakai `service_role` key di kode sisi klien.

## Tahap pengerjaan

1. Analisis kode lama + rencana
2. Setup project, layout, Bootstrap, CSS
3. Halaman publik, data produk, placeholder gambar
4. WhatsApp + form pesanan/kontak
5. Supabase auth + middleware
6. Panel admin (placeholder)
7. Review akhir keamanan

Kerjakan satu tahap per giliran. Setelah tiap tahap, tulis ringkasan singkat ke `PROGRES.md` dan jelaskan cara mengujinya (`npm run dev`).

## Di luar cakupan 

- Halaman `/akun`.
- Fitur kategori produk baru.
- Nomor WhatsApp resmi: 6285608433105 (format wa.me dari 085608433105). Satu sumber data saja.
- Memperbaiki tampilan produk yang glitch. Itu akan ditangani terpisah setelah foto produk tersedia.
- Web lama punya fitur keranjang + checkout lewat WhatsApp. Pindahkan perilakunya apa adanya (state keranjang di React Context, disimpan di localStorage) pada tahap 4. Animasi hero dipindahkan dengan CSS yang sama.

## Pengembangan admin
- Semua data (produk, stok, pesanan, pelanggan, promo, pengaturan) diedit lewat UI admin. Pemilik tidak mengedit lewat dashboard Supabase.
- Perubahan database hanya lewat file SQL baru di supabase/ yang dijalankan manual oleh saya. Jangan mengubah supabase/schema.sql.
- Nomor WhatsApp resmi: 6285608433105. Satu sumber: tabel pengaturan.
- Tanpa service_role key. Keamanan lewat RLS dan fungsi database.
- Notifikasi dirender sebagai teks React, tanpa dangerouslySetInnerHTML.
- Perubahan database hanya lewat file SQL di supabase/. File acuan sekarang adalah supabase/schema_full.sql. Jangan menimpa atau mengubah schema.sql, schema_admin.sql, maupun schema_full.sql. Perubahan baru dibuat sebagai file tambahan berurutan (supabase/update_01.sql, update_02.sql, dst.) yang aman dijalankan ulang, dan saya jalankan manual.

## Aturan umum panel admin (berlaku untuk semua tahap admin)
Database: acuan supabase/schema_full.sql dan supabase/update_01.sql (sudah dijalankan; jangan diubah). Baca nama tabel dan kolom dari file itu, jangan menebak.
- Tabel: produk, produk_ukuran, pengaturan, promo, pesanan, pesanan_item, profiles. Fungsi: is_admin(), buat_pesanan, ubah_status_pesanan(p_pesanan_id, p_status_baru), ubah_role_pelanggan(p_target_user_id, p_role_baru), simpan_catatan_pesanan(p_pesanan_id, p_catatan).
- Status pesanan hanya: baru, dikonfirmasi, selesai, batal. Alur: baru -> dikonfirmasi -> selesai; batal dari baru atau dikonfirmasi. Stok berkurang saat dikonfirmasi dan kembali saat batal (diurus fungsi database; jangan dihitung di klien).
- Status, role, dan catatan admin diubah HANYA lewat supabase.rpc, bukan update langsung.
- Data lain (produk, stok, promo, pengaturan, nama dan nomor WA profil) ditulis lewat klien Supabase dengan sesi admin; RLS yang menjaga. DILARANG service_role.
- UI: Bootstrap 5 + Bootstrap Icons + admin.css. Tiap halaman punya: judul, tombol aksi jelas (ikon + teks), keadaan loading, keadaan kosong ("Belum ada ..."), pesan sukses/error sebagai teks React (bukan dangerouslySetInnerHTML), konfirmasi sebelum aksi destruktif (modal React, bukan window.confirm), tombol nonaktif saat menyimpan dan kembali normal setelah gagal.
- Tabel di HP: bisa digulir horizontal atau berubah jadi kartu. Tidak ada elemen yang keluar layar di lebar 360px.
- Setelah menyimpan, segarkan data (router.refresh() atau revalidatePath) supaya admin dan pembeli langsung melihat data baru.
- Jika RLS atau hak akses tabel kurang untuk sebuah aksi (muncul "permission denied" atau "row-level security"), BERHENTI dan laporkan kebutuhan persisnya. Jangan mengubah SQL sendiri.