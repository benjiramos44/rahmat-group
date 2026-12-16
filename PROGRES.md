# PROGRES.md: Analisis dan Rencana Migrasi Rahmat Group

## 1. Ringkasan Alur & Logika Kode Lama
- **Login & Auth (`auth.js`)**: Menggunakan `supabase.auth.signInWithPassword`. Setelah berhasil, membaca `role` dan `nama` dari tabel `profiles`. Jika `role === 'admin'` diarahkan ke `/admin/index.html`, jika user biasa diarahkan ke `/index.html` (atau `/akun.html`). Proteksi admin memakai `supabase.auth.getUser()`.
- **Role & Registrasi (`daftar.html`, `schema.sql`)**: Registrasi memanggil `signUp` membawa metadata `nama` dan `nomor_wa`. Role tidak ditentukan dari klien, melainkan diset otomatis `'user'` oleh trigger database `handle_new_user()`.
- **Integrasi WhatsApp (`script.js`, `produk.js`)**: Format order disusun string template dengan URL encode ke `https://wa.me/{NOMOR_WA}?text=...`. Nomor WA tersimpan di konstanta `NOMOR_WA`.
- **Render Produk (`produk.js`, `script.js`)**: Data array statis `daftarProduk` (id, nama, harga, deskripsi, ukuran, gambar, tersedia). Di-render dinamis via DOM JS ke grid kartu. Produk dengan `tersedia: false` ditandai habis.
- **Formulir**:
  - `cara-pesan.html`: Form pemesanan langsung terhubung ke generator pesan WhatsApp.
  - `kontak.html`: Form pesan singkat langsung menuju pesan WhatsApp.
  - `daftar.html` & `login.html`: Form autentikasi Supabase.

## 2. Hal Ambigu & Berisiko Saat Dipindah ke Next.js
- **Perbedaan State Antara Client & Server**: Data cart/wishlist/order lokal di `localStorage` vs Server Components di Next.js.
- **Format Rupiah & Hydration Mismatch**: `formatRupiah` lama memakai formatting string lokal manual; di Next.js harus menggunakan `Intl.NumberFormat` yang konsisten agar SSR tidak mengalami hydration error.
- **XSS Vulnerability pada Alert Lama**: `tampilkanAlertAuth` di `auth.js` lama memakai `innerHTML` yang menyuntikkan input user mentah. Harus diganti dengan state React aman.
- **Proteksi Admin**: Skenario lama mengandalkan `periksaAksesAdmin()` di sisi browser. Di Next.js dipindah ke `middleware.js` dengan `@supabase/ssr` menggunakan `getUser()`.
- **Fallback Gambar Produk**: Foto asli di `gambar/` belum tersedia, butuh `placeholder.svg` dan penanganan `onError` atau fallback Next.js `Image`.

## 3. Rencana 6 Tahap Migrasi Singkat
1. **Tahap 1 - Inisialisasi Proyek**: Setup Next.js (App Router, JS) di folder `rahmat-next/`, instal Bootstrap 5, Bootstrap Icons, `@supabase/supabase-js`, dan `@supabase/ssr`.
2. **Tahap 2 - Aset, Lib, & Styling**: Pindahkan `style.css`, `admin.css`, data produk ke `data/produk.js`, helper formatting (`lib/format.js`), dan konfigurasi WA/env.
3. **Tahap 3 - Komponen Dasar & Layout**: Buat Navbar, Footer, Kartu Produk, layout publik `app/(public)`, dan layout admin.
4. **Tahap 4 - Migrasi Halaman Publik**: Implementasikan Halaman Beranda, Produk, Cara Pesan, Tentang, dan Kontak sebagai Server/Client Components.
5. **Tahap 5 - Autentikasi & Middleware Supabase**: Setup `lib/supabase/client.js` & `server.js`, buat halaman Login dan Daftar, serta buat `middleware.js` untuk proteksi rute `/admin`.
6. **Tahap 6 - Panel Admin & Testing**: Buat dashboard admin beserta 8 halaman placeholder rute admin, verifikasi build, dan pengujian responsivitas.
## Tambahan (hasil review PROGRES.md)
- Web lama punya fitur keranjang + checkout lewat WhatsApp dan animasi hero. Pindahkan perilakunya
  apa adanya: state keranjang di React Context, disimpan di localStorage, animasi hero dengan CSS yang sama.
- Wishlist: pindahkan hanya jika memang ada di kode lama, jika tidak abaikan.
- Tahap disebut dengan NAMA, bukan nomor. Urutan mengikuti PROGRES.md ditambah dua tahap:
  (1) Inisialisasi proyek, (2) Aset, lib, styling, (3) Komponen dan layout,
  (4) Halaman publik, (5) WhatsApp + keranjang + form, (6) Auth + middleware,
  (7) Panel admin, (8) Review keamanan + pengujian.
- Jika versi Next.js yang terpasang memakai proxy.js sebagai pengganti middleware.js, ikuti versi terpasang.

## Status Pengerjaan (Tiga Tahap Pertama Selesai)
1. Direktori `rahmat-next/` telah diinisialisasi lengkap dengan konfigurasi App Router dan jsconfig alias.
2. Dependensi `bootstrap` dan `bootstrap-icons` telah dipasang pada manifest `package.json`.
3. Seluruh aset dan styling (`style.css`, `admin.css`, `placeholder.svg`, data produk, lib config & format) siap digunakan.
4. Komponen dasar (`Navbar`, `Footer`, `KartuProduk` dengan rasio 1:1 & fallback gambar) berhasil dibuat.
5. Root layout, layout `(public)` dengan navbar/footer, dan layout `admin` dengan sidebar navigasi telah tersusun rapi.

## Tahap Selesai: Halaman Publik
1. `app/(public)/page.js` telah dimigrasikan sebagai Server Component berisi hero section dengan animasi CSS sutra bergerak + canvas partikel emas, 4 kartu keunggulan, 3 produk unggulan via `KartuProduk`, dan metadata SEO.
2. `app/(public)/produk/page.js` menampilkan seluruh katalog peci memakai komponen `KartuProduk` beserta banner info grosir dan metadata SEO.
3. `app/(public)/tentang/page.js` memuat profil cerita usaha, visi & misi, serta statistik angka pencapaian.
4. `app/(public)/cara-pesan/page.js` & `app/(public)/kontak/page.js` memuat konten statis lengkap (langkah pesan, info pengiriman, FAQ accordion, rincian kontak, peta) dengan slot form kosong berlabel jelas untuk tahap berikutnya.
5. Seluruh rute publik (`/`, `/produk`, `/tentang`, `/cara-pesan`, `/kontak`) telah diuji dan menghasilkan response HTTP 200 tanpa error.

## Tahap Selesai: WhatsApp, Keranjang, dan Form
1. `components/CartProvider.js` diimplementasikan dengan React Context dan `localStorage` (dibaca via `useEffect` tanpa hydration error) serta dipasang di layout `(public)`.
2. `components/Navbar.js` kini menampilkan ikon keranjang dengan badge dinamis yang menghitung jumlah total item.
3. `components/KartuProduk.js` dilengkapi dropdown pemilihan ukuran aktif, tombol chat WhatsApp langsung yang menyertakan ukuran, tombol tambah keranjang, dan penonaktifan tombol bila stok habis (`tersedia: false`).
4. `components/FormPesanan.js` dan `components/FormKontak.js` mengisi formulir interaktif di `/cara-pesan` dan `/kontak`, menghasilkan URL `wa.me` dengan `encodeURIComponent` dan nomor dari `lib/config.js`.
5. Halaman `app/(public)/keranjang/page.js` telah dibuat untuk menampilkan item keranjang, ubah jumlah qty, hapus item, dan alur checkout lengkap dengan pesan rincian ke WhatsApp.


## Tahap Selesai: Auth + Middleware
1. Modul `@supabase/supabase-js` dan `@supabase/ssr` terpasang, dikonfigurasi melalui `lib/supabase/client.js` dan `lib/supabase/server.js` tanpa mengekspos kredensial rahasia.
2. `middleware.js` melindungi rute `/admin/*` menggunakan verifikasi `auth.getUser()` dan pengecekan role di tabel `profiles` (unauthenticated -> `/login`, non-admin -> `/`).
3. Halaman `app/login/page.js` dan `app/daftar/page.js` (Client Component) dibuat dengan styling Bootstrap, pemetaan error bahasa Indonesia (`lib/auth-helpers.js`), dan notifikasi berbasis teks React (bebas XSS).
4. Pendaftaran hanya mengirimkan metadata nama & WhatsApp (role tetap dikontrol server/database trigger `handle_new_user`).
5. Tombol logout terintegrasi dialog konfirmasi (`components/TombolLogout.js`) pada Navbar (menampilkan nama user & tombol Keluar) dan sidebar layout Admin.


## Tahap Selesai: Panel Admin
1. `app/admin/page.js` dibuat sebagai panel utama dengan judul, deskripsi, dan 8 kartu menu navigasi interaktif berdasar `admin.css`.
2. Seluruh 8 rute admin (`/admin/ringkasan`, `pesanan`, `produk`, `stok`, `pelanggan`, `laporan`, `promo`, `pengaturan`) dibuat sebagai halaman placeholder dengan keterangan "segera hadir" dan tombol kembali ke `/admin`.
3. `app/admin/layout.js` dirapikan menggunakan tema asli `admin.css`, menampilkan sidebar navigasi lengkap dan topbar mobile responsif.
4. `components/AdminSidebarUser.js` dipasang di footer sidebar untuk menampilkan identitas admin yang sedang login serta tombol Keluar dengan konfirmasi.
5. Verifikasi `npm run build` sukses 100% menghasilkan seluruh 20 rute statis tanpa error.


## Tahap Selesai: Security Hardening & Review
1. `next.config.js` dikonfigurasi dengan proteksi ekstra: `poweredByHeader: false` dan `dangerouslyAllowSVG: false` guna memitigasi kerentanan Image Optimization RCE.
2. `middleware.js` diperkuat: normalisasi rute URL ke lowercase dan cakupan matcher lengkap `["/admin", "/admin/:path*"]` untuk mencegah bypass variasi case/trailing slash.
3. Fallback keamanan role pada `app/login/page.js` diperbaiki: jika query tabel `profiles` gagal, login dibatalkan dan tidak lagi langsung default ke `user`.
4. Sanitasi dan pembatasan panjang input (`maxLength`, regex nomor WhatsApp) diterapkan pada formulir pesan, kontak, dan registrasi.
5. Verifikasi `npm run build` berhasil 100% (20/20 rute statis + middleware teroptimasi).

update_01.sql sudah dijalankan di Supabase (promo, pesanan, pesanan_item, buat_pesanan -> jsonb, ubah_status_pesanan, ubah_role_pelanggan, simpan_catatan_pesanan). Trigger protect_profile_role sudah ada dan kompatibel. Halaman user dan admin tinggal memakainya.


## Tahap Selesai: User Membaca Database
1. `lib/data.js` kini membaca produk, varian ukuran stok, promo aktif terbaik, dan `pengaturan` dari Supabase dengan `force-dynamic`.
2. `KartuProduk.js` menampilkan stok per ukuran (`Habis`, `Sisa N` bila ≤ 5) serta harga promo dengan harga coret dan label diskon.
3. `FormPesanan.js` dan `keranjang/page.js` memanggil `supabase.rpc("buat_pesanan", ...)` sebelum membuka WhatsApp dan menyusun pesan dari hasil server.
4. Seluruh nomor WhatsApp publik (produk, kartu, form, keranjang, kontak, footer) bersumber dari `pengaturan.nomor_wa` dengan cadangan `6285608433105`.
5. Error database dirender aman sebagai teks React tanpa `dangerouslySetInnerHTML`, dan keranjang hanya dikosongkan setelah RPC berhasil.


## Tahap Selesai: Admin Produk dan Stok
1. `app/admin/produk` (`ProdukAdminClient.js`) menampilkan daftar produk responsif (tabel desktop, kartu HP), pencarian nama, saklar aktif langsung simpan, dan modal hapus dengan opsi "Nonaktifkan saja" bila pernah ada di `pesanan_item`.
2. `app/admin/produk/baru` dan `app/admin/produk/[id]` memakai `FormProdukAdmin.js` dengan validasi nama, harga, stok, ukuran unik, serta pratinjau & unggah foto acak (JPG/PNG/WEBP, maks 2 MB) ke bucket `produk`.
3. Penyimpanan form mensinkronkan `produk_ukuran` (tambah, ubah, hapus baris) serta menghapus foto lama dari bucket saat diganti atau produk dihapus.
4. `app/admin/stok` (`StokAdminClient.js`) menyediakan tabel stok per produk per ukuran dengan tombol `-1`, `+1`, `+10`, input angka bulat non-negatif, dan simpan per baris.
5. Halaman stok dilengkapi penanda warna (`Habis` merah untuk 0, `Menipis` kuning untuk ≤ 5), filter `Semua`/`Menipis`/`Habis`, serta pencarian nama produk.


## Perbaikan Sisi Pembeli (KartuProduk & Urutan Ukuran)
1. `lib/data.js` mengurutkan `produk_ukuran` berdasarkan `id` agar urutan ukuran dari database konsisten dan filter publik murni memakai `aktif = true` serta `stok`.
2. `KartuProduk.js` menampilkan teks kecil `Ukuran tersedia: ...` di bawah badge `Tersedia` saat sebagian ukuran stoknya 0, serta `Stok habis` saat semua ukuran 0.
3. Pilihan ukuran default pada `KartuProduk.js` selalu memilih ukuran pertama yang memiliki `stok > 0`.


## Tahap Selesai: Admin Pesanan
1. `app/admin/pesanan` (`PesananAdminClient.js`) menampilkan daftar pesanan terbaru (20 per halaman), jumlah status `baru`, filter status, pencarian nama/kode, tombol muat ulang, tanggal WIB, dan tampilan kartu di HP.
2. `app/admin/pesanan/[id]` (`DetailPesananClient.js`) menampilkan detail pembeli, daftar item (dengan harga asli dicoret bila ada promo), total, serta tombol `Hubungi pembeli` ke `wa.me/<nomor_wa>` dengan pesan ter-encode.
3. Perubahan status memakai modal konfirmasi dengan penjelasan efek stok dan memanggil `supabase.rpc("ubah_status_pesanan", ...)` sesuai alur (`baru -> dikonfirmasi/batal`, `dikonfirmasi -> selesai/batal`).
4. Kolom `Catatan admin` (maksimal 500 karakter dengan penghitung karakter) disimpan melalui `supabase.rpc("simpan_catatan_pesanan", ...)`.
5. Kartu menu `Pesanan` pada `app/admin/page.js` menampilkan badge jumlah pesanan berstatus `baru` secara dinamis.


## Tahap Selesai: Admin Pelanggan, Promo, Pengaturan
1. `app/admin/pelanggan` (`PelangganAdminClient.js`) menampilkan daftar `profiles` (nama, nomor WA, role, tanggal daftar), pencarian, edit nama/WA tervalidasi, serta ubah role lewat `ubah_role_pelanggan` (dinonaktifkan untuk akun sendiri).
2. `app/admin/promo` (`PromoAdminClient.js`) menampilkan daftar promo dengan status otomatis (`Berlaku`, `Belum mulai`, `Berakhir`, `Nonaktif`), saklar aktif, dan hapus berkonfirmasi.
3. Form promo mendukung diskon persen (1–100) dan nominal (>= 1, tidak melebihi harga produk), rentang waktu WIB (UTC+7), serta catatan pemilihan harga terendah.
4. `app/admin/pengaturan` (`PengaturanAdminClient.js`) mengelola `nomor_wa`, `jam_operasional`, `alamat`, dan `email` dengan normalisasi WA `0 -> 62` (10–15 digit) beserta pratinjau tautan `wa.me` dan format footer.
5. Penyimpanan pengaturan memanggil Server Action `revalidateSemuaLayout()` (`revalidatePath("/", "layout")`) agar footer, kontak, dan tombol WhatsApp langsung memakai nomor terbaru.


## Tahap Selesai: Admin Ringkasan dan Laporan
1. `app/admin/ringkasan/page.js` menampilkan 7 kartu angka tertaut (pesanan baru, selesai bulan ini, omzet bulan ini, produk aktif, stok menipis, stok habis, jumlah pelanggan).
2. Halaman ringkasan juga menampilkan daftar 5 pesanan terbaru serta daftar produk yang perlu diisi ulang (`stok <= 5`) dengan tautan langsung ke detail terkait.
3. `app/admin/laporan/page.js` (`LaporanAdminClient.js`) menyediakan filter periode WIB (Hari ini, 7 hari terakhir, Bulan ini, Rentang tanggal) dengan pengambilan bertahap `.range()` untuk data > 1000 baris.
4. Laporan menampilkan kartu metrik, tabel ringkasan per status, tabel produk terlaris dari pesanan `selesai`, serta grafik batang harian HTML/CSS murni.
5. Tombol `Ekspor CSV` menghasilkan file ber-BOM UTF-8 dengan nama periode dan perlindungan formula injection (`'`).


## Tahap Selesai: Grafik Ringkasan
1. Memasang `recharts` (`^2.15.4`) di `rahmat-next/package.json` dan membuat Client Component `components/admin/GrafikRingkasan.js` dengan `ResponsiveContainer` (2x2 di layar lebar, 1 kolom di HP).
2. `app/admin/ringkasan/page.js` mengambil dan mengagregasi data di sisi server secara bertahap (`.range()`) untuk melewati batas 1000 baris Supabase sebelum dikirim sebagai props.
3. Menampilkan 4 grafik bertema gelap dengan keadaan kosong (`Belum ada data`) dan loading (`Memuat...`): Penjualan Harian (7/30 hari WIB), Pesanan per Status (donat), Produk Terlaris (Top 5 horizontal), dan Stok per Produk (merah/kuning/hijau).
4. Tooltip dan sumbu memakai format Rupiah (`lib/format.js`) serta nama produk panjang dipotong dengan elipsis.
5. Tabel `5 Pesanan Terbaru` kini memakai `white-space: nowrap` pada kolom kode serta pembungkus gulir horizontal (`table-responsive`).


## Perbaikan Redirect Login
1. `app/login/page.js` mengganti `setTimeout` + `router.push` dengan `router.replace` diikuti `router.refresh`, serta cadangan `window.location.assign` bila masih tertahan di `/login`.
2. Pembacaan `role` dari `profiles` memvalidasi keberadaan `profile.role`; jika gagal, mencatat error ke `console` dan menampilkan peringatan teks React.
3. Tombol submit tetap nonaktif (`loading || berhasil`) selama perpindahan dan aktif kembali bila login gagal.


## Tahap Selesai: Redesain Admin Glassmorphism
1. `app/admin/admin.css` kini memakai sistem variabel CSS (`--glass-bg`, `--glass-bg-dense`, `--glass-border`, `--glass-blur`, `--glass-shadow`, `--radius`) dengan latar gradasi hijau tua–zamrud + bentuk cahaya kabur CSS dan aksen emas untuk mode terang maupun gelap.
2. Menyediakan kelas `.glass`, `.glass-card`, `.glass-dense`, serta cadangan `@supports not (backdrop-filter: blur(1px))`, `prefers-reduced-transparency`, dan `prefers-reduced-motion`.
3. `components/admin/AdminShell.js` & `app/admin/layout.js` menerapkan sidebar kaca mengambang yang dapat dibuka-tutup di layar HP beserta indikator menu aktif.
4. `components/admin/GrafikRingkasan.js` menyesuaikan warna sumbu, grid, dan legenda Recharts agar kontras terbaca pada mode terang dan gelap di atas kartu kaca.
5. Seluruh kartu, tabel, form, input, dan modal admin otomatis mewarisi sistem `.glass` tanpa mengubah logika data, SQL, middleware, maupun halaman publik.


## Tahap Selesai: Marquee Produk Kanan ke Kiri
1. Membuat `components/MarqueeProduk.js` yang merender `KartuProduk` dalam jalur flex bergerak otomatis kanan ke kiri secara mulus (`@keyframes` + `will-change: transform`, kecepatan 6 detik per kartu via `--durasi`).
2. Salinan duplikat memakai `aria-hidden="true"` dan `inert` agar tidak dapat difokus keyboard, serta jumlah set dihitung otomatis agar selalu melebihi lebar wadah.
3. Animasi berhenti saat hover, `:focus-within`, sentuhan HP (`pointerdown` + jeda 1,5 detik setelah dilepas), atau melalui tombol Jeda/Putar (`aria-pressed`).
4. Mendukung `prefers-reduced-motion` (berubah menjadi baris geser manual `scroll-snap` tanpa duplikasi) dan kondisi khusus (`Belum ada produk` bila 0, grid statis bila <= 3 produk).
5. Dipasang di `app/(public)/page.js` pada bagian Produk Unggulan tanpa mengubah halaman `/produk`, SQL, maupun admin.


## Tahap Selesai: Kartu Produk Flip 3D
1. `components/KartuProduk.js` diubah menjadi kartu dua sisi: sisi depan menampilkan foto 1:1, status stok, nama, harga/promo, pemilih ukuran, tombol aksi, dan tombol `Deskripsi` (tanpa teks deskripsi di depan).
2. Sisi belakang menampilkan nama, deskripsi lengkap teks React (scrollable `max-height: 170px`), daftar ukuran tersedia beserta sisa stok, harga ringkas, tombol `Kembali`, serta tombol aksi.
3. Efek balik memakai CSS 3D (`perspective`, `preserve-3d`, `backface-visibility: hidden`, `rotateY(180deg)`, transisi 0,5s) dengan `grid-area: 1 / 1` agar tinggi kedua sisi stabil tanpa melompat.
4. Aksesibilitas lengkap: `aria-expanded`, `aria-controls`, `aria-hidden` + `inert` pada sisi tersembunyi, pemindahan fokus otomatis saat membalik, dukungan tombol `Escape`, dan fallback `prefers-reduced-motion`.
5. Terintegrasi dengan `MarqueeProduk.js` sehingga kartu yang sedang terbalik otomatis menjeda marquee melalui `:has(.kartu-flip-wadah.terbalik)`.


## Perbaikan Kartu Produk Dua Sisi (Conditional Rendering)
1. Menghapus CSS 3D flip dari `style.css` dan mengganti `KartuProduk.js` memakai state `[balik, setBalik]` dengan conditional rendering satu sisi per waktu serta efek pudar 0,2s (`prefers-reduced-motion` aman).
2. Tinggi kartu dijaga konsisten lewat `.kartu-tetap` (`min-height`) dan deskripsi panjang discroll di dalam `.kartu-flip-deskripsi`, sementara pilihan `ukuranTerpilih` tetap tersimpan di induk kartu.
3. Tombol `Deskripsi` (`aria-expanded`), `Kembali`, `Escape`, pemindahan fokus otomatis, serta jeda otomatis `MarqueeProduk.js` saat sisi belakang aktif berfungsi penuh.


## Tahap Selesai: Pisahkan Kartu Foto (Balik) dari Kartu Katalog
1. Membuat `components/KartuFoto.js` dengan dua sisi (depan: hanya foto 1:1 + ikon info; belakang: hanya nama + deskripsi scrollable + ikon kembali) memakai state `[balik, setBalik]` dan pudar 0,2s.
2. `KartuFoto.js` mendukung klik/ketuk (seretan > 5px tidak membalik), `Enter`/`Space`/`Escape`, `aria-label`, dan menjeda `MarqueeProduk.js` saat sisi belakang aktif.
3. `components/KartuProduk.js` dikembalikan menjadi kartu katalog biasa tanpa efek balik, tanpa deskripsi, dan tanpa baris `Ukuran tersedia: ...` agar tinggi kartu seragam.
4. `components/MarqueeProduk.js` kini merender `KartuFoto` di beranda (`app/(public)/page.js`).
5. `app/(public)/produk/page.js` menampilkan baris geser `KartuFoto` di bagian atas dan grid `Katalog Produk` (`KartuProduk`) di bawahnya.


## Tahap Selesai: Hapus Panel Utama Admin
1. `app/admin/page.js` diubah menjadi `redirect("/admin/ringkasan")` di sisi server dan kartu menu lama dihapus, sementara login admin tetap mengarah ke `/admin`.
2. `components/admin/AdminShell.js` & `app/admin/admin.css` menghapus item `Panel Utama`, menjadikan `Ringkasan` item pertama & aktif, merapikan jarak sidebar tanpa subjudul agar muat pada tinggi ~768px tanpa scroll.
3. `app/admin/layout.js` (`force-dynamic`) menghitung pesanan berstatus `baru` dan menampilkan lencana angka di sebelah menu `Pesanan` pada sidebar & tombol menu HP (tersembunyi bila 0 dan otomatis terbarui via `router.refresh()`).


## Revisi Halaman Stok & Gudang
1. `components/admin/StokAdminClient.js` mengelompokkan ukuran di bawah satu header per produk (foto kecil, nama, total stok) dengan kontrol sebaris `[-1] [input] [+1] [+10]` (bilangan bulat 0–100000) dan kartu dua tingkat di layar HP 360px.
2. Menambahkan penanda baris berubah (`● belum disimpan`), tombol `Simpan` nonaktif bila tidak berubah, tombol `Simpan semua perubahan` beserta ringkasan hasil, peringatan keluar halaman, serta `router.refresh()` setelah simpan.
3. `app/admin/admin.css` menambahkan `white-space: nowrap` dan `display: inline-block` pada `.badge-*` (`Habis`, `Menipis`, jumlah stok) agar lencana tidak pecah dua baris.


## Tahap Selesai: Template Pesan WhatsApp Admin ke Pembeli
1. Membuat `lib/pesan.js` berisi template pesan formal untuk status `baru`, `dikonfirmasi`, `selesai`, dan `batal` serta fungsi `susunPesanAdmin(pesanan, items, status)` tanpa menyertakan kode pesanan.
2. Format `{daftar_item}` dan `{total}` memakai `formatRupiah` dari `lib/format.js`, disisipkan sebagai teks biasa tanpa HTML, dan di-encode dengan `encodeURIComponent` pada tautan `wa.me`.
3. Tombol `Hubungi pembeli` di `components/admin/DetailPesananClient.js` kini membuka modal pratinjau pesan sesuai status saat itu dengan tombol `Salin pesan` dan `Buka WhatsApp`.