// ============================================================
// RAHMAT GROUP - Script Utama (dengan Cart, Checkout & Akun)
// ============================================================

// Key penyimpanan di localStorage
const STORAGE_CART = "rahmat_group_cart";
const STORAGE_WISHLIST = "rahmat_group_wishlist";
const STORAGE_USER = "rahmat_group_user";
const STORAGE_ORDERS = "rahmat_group_orders";

// Inisialisasi data profil default jika belum ada
function initDefaultUser() {
  if (!localStorage.getItem(STORAGE_USER)) {
    const defaultUser = {
      nama: "Pelanggan Rahmat Group",
      noHp: "",
      email: "",
      alamat: "",
      kota: "Jakarta",
      kodePos: ""
    };
    localStorage.setItem(STORAGE_USER, JSON.stringify(defaultUser));
  }
}
initDefaultUser();

// ---- Ambil & Simpan Keranjang ----
function getCart() {
  const data = localStorage.getItem(STORAGE_CART);
  return data ? JSON.parse(data) : [];
}

function saveCart(cart) {
  localStorage.setItem(STORAGE_CART, JSON.stringify(cart));
  updateCartBadge();
}

// ---- Ambil & Simpan Wishlist ----
function getWishlist() {
  const data = localStorage.getItem(STORAGE_WISHLIST);
  return data ? JSON.parse(data) : [];
}

function saveWishlist(wishlist) {
  localStorage.setItem(STORAGE_WISHLIST, JSON.stringify(wishlist));
}

function toggleWishlist(productId) {
  let wishlist = getWishlist();
  const index = wishlist.indexOf(productId);
  if (index > -1) {
    wishlist.splice(index, 1);
    tampilkanNotifikasi("Produk dihapus dari Wishlist");
  } else {
    wishlist.push(productId);
    tampilkanNotifikasi("❤️ Produk ditambahkan ke Wishlist!");
  }
  saveWishlist(wishlist);
  updateWishlistUI();
  if (typeof renderWishlistPage === "function") {
    renderWishlistPage();
  }
}

function updateWishlistUI() {
  const wishlist = getWishlist();
  document.querySelectorAll(".btn-wishlist").forEach(btn => {
    const pId = parseInt(btn.getAttribute("data-id"));
    if (wishlist.includes(pId)) {
      btn.classList.add("active");
      btn.innerHTML = '<i class="bi bi-heart-fill"></i>';
    } else {
      btn.classList.remove("active");
      btn.innerHTML = '<i class="bi bi-heart"></i>';
    }
  });
}

// ---- Notifikasi Toast Sederhana ----
function tampilkanNotifikasi(pesan) {
  let toast = document.getElementById("toast-alert");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast-alert";
    toast.style.position = "fixed";
    toast.style.bottom = "90px";
    toast.style.right = "24px";
    toast.style.backgroundColor = "#1a4731";
    toast.style.color = "#ffffff";
    toast.style.padding = "12px 20px";
    toast.style.borderRadius = "8px";
    toast.style.boxShadow = "0 4px 15px rgba(0,0,0,0.2)";
    toast.style.zIndex = "1000";
    toast.style.transition = "opacity 0.3s ease";
    document.body.appendChild(toast);
  }
  toast.textContent = pesan;
  toast.style.opacity = "1";
  toast.style.display = "block";
  setTimeout(() => {
    toast.style.opacity = "0";
    setTimeout(() => { toast.style.display = "none"; }, 300);
  }, 2500);
}

// ---- Tambah ke Keranjang ----
function tambahKeKeranjang(productId, ukuranDipilih, qty = 1) {
  const produk = daftarProduk.find(p => p.id === productId);
  if (!produk) return;

  const ukuran = ukuranDipilih || produk.ukuran[0];
  let cart = getCart();

  // Cek apakah item dengan ID dan ukuran yang sama sudah ada di keranjang
  const existingIndex = cart.findIndex(item => item.id === productId && item.ukuran === ukuran);
  if (existingIndex > -1) {
    cart[existingIndex].qty += qty;
  } else {
    cart.push({
      id: produk.id,
      nama: produk.nama,
      harga: produk.harga,
      gambar: produk.gambar,
      ukuran: ukuran,
      qty: qty
    });
  }

  saveCart(cart);
  tampilkanNotifikasi(`🛒 ${produk.nama} (${ukuran}) berhasil ditambah ke keranjang!`);
}

// ---- Update Badge Keranjang di Navbar ----
function updateCartBadge() {
  const cart = getCart();
  const totalItem = cart.reduce((total, item) => total + item.qty, 0);
  document.querySelectorAll(".cart-badge").forEach(badge => {
    badge.textContent = totalItem;
    badge.style.display = totalItem > 0 ? "flex" : "none";
  });
}

// ---- Tandai Menu Aktif & Init Badge ----
document.addEventListener("DOMContentLoaded", function () {
  const namaFile = window.location.pathname.split("/").pop() || "index.html";
  const links = document.querySelectorAll(".navbar-nav .nav-link");
  links.forEach(function (link) {
    const href = link.getAttribute("href");
    if (href === namaFile || (namaFile === "" && href === "index.html")) {
      link.classList.add("active");
    }
  });

  updateCartBadge();
  updateWishlistUI();
  inisialisasiPartikelEmas();
});

// ---- Tombol WA Cepat per Produk ----
function pesanViaWA(namaProduk, harga) {
  const pesan =
    "Halo Rahmat Group, saya ingin memesan:\n\n" +
    "Produk : " + namaProduk + "\n" +
    "Harga  : " + formatRupiah(harga) + "\n" +
    "Ukuran : (belum dipilih)\n" +
    "Jumlah : 1\n\n" +
    "Mohon informasi ketersediaan dan cara pembayarannya. Terima kasih 🙏";

  const url = "https://wa.me/" + NOMOR_WA + "?text=" + encodeURIComponent(pesan);
  window.open(url, "_blank");
}

// ---- Render Kartu Produk di Beranda & Katalog ----
function renderProduk(containerId, batasJumlah) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const produkTampil = batasJumlah ? daftarProduk.slice(0, batasJumlah) : daftarProduk;
  container.innerHTML = "";

  const wishlist = getWishlist();

  produkTampil.forEach(function (p) {
    const isWishlist = wishlist.includes(p.id);
    const tersediaBadge = p.tersedia
      ? '<span class="badge-tersedia">✓ Tersedia</span>'
      : '<span class="badge-tersedia" style="background:#f8d7da;color:#721c24;">Stok Habis</span>';

    // Opsi ukuran dalam dropdown singkat
    let opsiUkuran = "";
    p.ukuran.forEach(u => {
      opsiUkuran += `<option value="${u}">${u}</option>`;
    });

    const col = document.createElement("div");
    col.className = "col-sm-6 col-lg-4 mb-4";
    col.innerHTML = `
      <div class="produk-card card h-100">
        <div class="position-relative">
          <img src="${p.gambar}" alt="${p.nama}"
               onerror="this.src='gambar/placeholder.jpg'; this.style.padding='2rem'; this.style.objectFit='contain';">
          <button class="btn-wishlist position-absolute top-0 end-0 m-3 ${isWishlist ? 'active' : ''}" 
                  data-id="${p.id}" onclick="toggleWishlist(${p.id})" title="Tambah ke Wishlist">
            <i class="bi bi-heart${isWishlist ? '-fill' : ''}"></i>
          </button>
        </div>
        <div class="card-body d-flex flex-column">
          <div class="mb-2">${tersediaBadge}</div>
          <h5 class="card-title">${p.nama}</h5>
          <p class="card-text text-muted small mb-2">${p.deskripsi}</p>
          <p class="harga">${formatRupiah(p.harga)}</p>
          
          <div class="mb-3">
            <label class="form-label small fw-bold text-muted mb-1">Pilih Ukuran:</label>
            <select class="form-select form-select-sm" id="ukuran-p-${p.id}">
              ${opsiUkuran}
            </select>
          </div>

          <div class="mt-auto d-flex flex-column gap-2">
            ${p.tersedia ? `
              <button class="btn btn-rahmat w-100" onclick="
                const sz = document.getElementById('ukuran-p-${p.id}').value;
                tambahKeKeranjang(${p.id}, sz, 1);
              ">
                <i class="bi bi-cart-plus me-1"></i> + Keranjang
              </button>
              <button class="btn-wa w-100 text-center justify-content-center" onclick="pesanViaWA('${p.nama.replace(/'/g,"\\'")}', ${p.harga})">
                <i class="bi bi-whatsapp"></i> Chat WhatsApp
              </button>
            ` : `
              <button class="btn btn-secondary w-100" disabled>Stok Habis</button>
            `}
          </div>
        </div>
      </div>`;
    container.appendChild(col);
  });
}

// ============================================================
// LOGIKA HALAMAN KERANJANG (keranjang.html)
// ============================================================
function renderHalamanKeranjang() {
  const container = document.getElementById("cartItemsContainer");
  const summaryBox = document.getElementById("cartSummaryBox");
  if (!container) return;

  const cart = getCart();

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="text-center py-5">
        <i class="bi bi-cart-x text-muted" style="font-size: 4rem;"></i>
        <h4 class="mt-3 fw-bold text-muted">Keranjang Belanja Masih Kosong</h4>
        <p class="text-muted">Pilih produk peci favorit Anda sekarang juga!</p>
        <a href="produk.html" class="btn btn-rahmat mt-2">
          <i class="bi bi-arrow-left me-1"></i> Jelajahi Produk
        </a>
      </div>
    `;
    if (summaryBox) summaryBox.style.display = "none";
    return;
  }

  if (summaryBox) summaryBox.style.display = "block";
  container.innerHTML = "";

  let subtotal = 0;

  cart.forEach((item, index) => {
    const itemSubtotal = item.harga * item.qty;
    subtotal += itemSubtotal;

    const row = document.createElement("div");
    row.className = "cart-item-row d-flex flex-wrap align-items-center justify-content-between gap-3";
    row.innerHTML = `
      <div class="d-flex align-items-center gap-3">
        <img src="${item.gambar}" alt="${item.nama}" style="width: 70px; height: 70px; object-fit: cover; border-radius: 8px;"
             onerror="this.src='gambar/placeholder.jpg';">
        <div>
          <h6 class="mb-1 fw-bold" style="color: var(--hijau-tua);">${item.nama}</h6>
          <div class="text-muted small">Ukuran: <span class="badge bg-light text-dark border">${item.ukuran}</span></div>
          <div class="text-success fw-bold small mt-1">${formatRupiah(item.harga)}</div>
        </div>
      </div>

      <div class="d-flex align-items-center gap-4">
        <!-- Qty Control -->
        <div class="qty-group">
          <button class="qty-btn" onclick="ubahJumlahKeranjang(${index}, -1)">-</button>
          <input type="text" class="qty-input" value="${item.qty}" readonly>
          <button class="qty-btn" onclick="ubahJumlahKeranjang(${index}, 1)">+</button>
        </div>

        <div class="text-end" style="min-width: 110px;">
          <div class="small text-muted">Subtotal:</div>
          <div class="fw-bold" style="color: var(--emas);">${formatRupiah(itemSubtotal)}</div>
        </div>

        <button class="btn btn-outline-danger btn-sm rounded-circle p-2" onclick="hapusDariKeranjang(${index})" title="Hapus Item">
          <i class="bi bi-trash"></i>
        </button>
      </div>
    `;
    container.appendChild(row);
  });

  // Hitung ringkasan biaya
  const diskon = 0; // Contoh promo
  const total = subtotal - diskon;

  document.getElementById("summarySubtotal").textContent = formatRupiah(subtotal);
  document.getElementById("summaryDiskon").textContent = "- " + formatRupiah(diskon);
  document.getElementById("summaryTotal").textContent = formatRupiah(total);
}

function ubahJumlahKeranjang(index, delta) {
  let cart = getCart();
  if (cart[index]) {
    cart[index].qty += delta;
    if (cart[index].qty <= 0) {
      if (confirm("Hapus produk ini dari keranjang?")) {
        cart.splice(index, 1);
      } else {
        cart[index].qty = 1;
      }
    }
    saveCart(cart);
    renderHalamanKeranjang();
  }
}

function hapusDariKeranjang(index) {
  let cart = getCart();
  cart.splice(index, 1);
  saveCart(cart);
  renderHalamanKeranjang();
  tampilkanNotifikasi("Item telah dihapus dari keranjang.");
}

// ============================================================
// LOGIKA HALAMAN CHECKOUT (checkout.html)
// ============================================================
const TARIF_ONGKIR = {
  "jne-reg": 18000,
  "jnt-ez": 19000,
  "sicepat": 17000,
  "pos-kilat": 15000,
  "ambil-toko": 0
};

function renderHalamanCheckout() {
  const containerList = document.getElementById("checkoutItemList");
  if (!containerList) return;

  const cart = getCart();
  if (cart.length === 0) {
    window.location.href = "keranjang.html";
    return;
  }

  // Isi data alamat dari profil tersimpan jika ada
  const savedUser = JSON.parse(localStorage.getItem(STORAGE_USER) || "{}");
  if (savedUser.nama && document.getElementById("checkoutNama")) {
    document.getElementById("checkoutNama").value = savedUser.nama || "";
    document.getElementById("checkoutHp").value = savedUser.noHp || "";
    document.getElementById("checkoutEmail").value = savedUser.email || "";
    document.getElementById("checkoutAlamat").value = savedUser.alamat || "";
    document.getElementById("checkoutKota").value = savedUser.kota || "";
    document.getElementById("checkoutKodePos").value = savedUser.kodePos || "";
  }

  // Render daftar item di checkout
  containerList.innerHTML = "";
  let subtotal = 0;
  cart.forEach(item => {
    const itemSubtotal = item.harga * item.qty;
    subtotal += itemSubtotal;
    const div = document.createElement("div");
    div.className = "d-flex justify-content-between align-items-center mb-2 small";
    div.innerHTML = `
      <div>
        <span class="fw-bold">${item.nama}</span> <span class="text-muted">(${item.ukuran})</span> x ${item.qty}
      </div>
      <div class="fw-bold">${formatRupiah(itemSubtotal)}</div>
    `;
    containerList.appendChild(div);
  });

  updateHitunganCheckout();
}

function updateHitunganCheckout() {
  const cart = getCart();
  const subtotal = cart.reduce((tot, itm) => tot + (itm.harga * itm.qty), 0);

  const kurirSelect = document.getElementById("pilihanKurir");
  const kurirVal = kurirSelect ? kurirSelect.value : "jne-reg";
  const ongkir = TARIF_ONGKIR[kurirVal] !== undefined ? TARIF_ONGKIR[kurirVal] : 18000;

  const diskon = 0;
  const total = subtotal + ongkir - diskon;

  if (document.getElementById("checkoutSubtotal")) {
    document.getElementById("checkoutSubtotal").textContent = formatRupiah(subtotal);
    document.getElementById("checkoutOngkir").textContent = formatRupiah(ongkir);
    document.getElementById("checkoutTotal").textContent = formatRupiah(total);
  }
}

// Proses submit konfirmasi pesanan dari Checkout
function prosesCheckout(event) {
  event.preventDefault();

  const cart = getCart();
  if (cart.length === 0) return;

  const nama = document.getElementById("checkoutNama").value.trim();
  const noHp = document.getElementById("checkoutHp").value.trim();
  const email = document.getElementById("checkoutEmail").value.trim();
  const alamat = document.getElementById("checkoutAlamat").value.trim();
  const kota = document.getElementById("checkoutKota").value.trim();
  const kodePos = document.getElementById("checkoutKodePos").value.trim();
  const catatan = document.getElementById("checkoutCatatan").value.trim();

  const kurirEl = document.getElementById("pilihanKurir");
  const namaKurir = kurirEl.options[kurirEl.selectedIndex].text;
  const ongkir = TARIF_ONGKIR[kurirEl.value] || 0;

  const pembayaranEl = document.querySelector('input[name="metodePembayaran"]:checked');
  const metodePembayaran = pembayaranEl ? pembayaranEl.value : "Transfer Bank BRI";

  const subtotal = cart.reduce((tot, itm) => tot + (itm.harga * itm.qty), 0);
  const total = subtotal + ongkir;

  // Buat Order ID Acak Unik
  const orderId = "RG-" + Math.floor(100000 + Math.random() * 900000);
  const tanggal = new Date().toLocaleDateString("id-ID", {
    day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit"
  });

  // Simpan data order ke localStorage (Riwayat Pesanan)
  const pesananBaru = {
    id: orderId,
    tanggal: tanggal,
    status: "Menunggu Konfirmasi",
    noResi: "-",
    nama: nama,
    noHp: noHp,
    alamat: `${alamat}, ${kota} ${kodePos}`,
    kurir: namaKurir,
    pembayaran: metodePembayaran,
    catatan: catatan,
    items: cart,
    subtotal: subtotal,
    ongkir: ongkir,
    total: total
  };

  const orders = JSON.parse(localStorage.getItem(STORAGE_ORDERS) || "[]");
  orders.unshift(pesananBaru);
  localStorage.setItem(STORAGE_ORDERS, JSON.stringify(orders));

  // Simpan alamat ke profil user agar otomatis terisi nanti
  const user = { nama, noHp, email, alamat, kota, kodePos };
  localStorage.setItem(STORAGE_USER, JSON.stringify(user));

  // Buat pesan WhatsApp
  let rincianItemText = "";
  cart.forEach((itm, idx) => {
    rincianItemText += `${idx + 1}. ${itm.nama} (${itm.ukuran}) x ${itm.qty} = ${formatRupiah(itm.harga * itm.qty)}\n`;
  });

  const pesanWA = 
    `*PESANAN BARU - RAHMAT GROUP*\n` +
    `---------------------------------------\n` +
    `*No. Pesanan:* ${orderId}\n` +
    `*Tanggal:* ${tanggal}\n\n` +
    `*Data Penerima:*\n` +
    `👤 Nama: ${nama}\n` +
    `📱 No. HP: ${noHp}\n` +
    `📍 Alamat: ${alamat}, ${kota} (${kodePos})\n\n` +
    `*Rincian Pesanan:*\n` +
    `${rincianItemText}\n` +
    `*Subtotal:* ${formatRupiah(subtotal)}\n` +
    `*Ongkir (${namaKurir}):* ${formatRupiah(ongkir)}\n` +
    `*TOTAL BAYAR:* ${formatRupiah(total)}\n\n` +
    `*Metode Pembayaran:* ${metodePembayaran}\n` +
    (catatan ? `*Catatan:* ${catatan}\n\n` : "\n") +
    `Mohon konfirmasi dan info rekening pembayaran. Terima kasih! 🙏`;

  // Kosongkan keranjang setelah checkout sukses
  saveCart([]);

  // Buka WhatsApp
  const urlWA = "https://wa.me/" + NOMOR_WA + "?text=" + encodeURIComponent(pesanWA);
  window.open(urlWA, "_blank");

  // Redirect ke halaman Akun tab Riwayat
  alert(`Pesanan ${orderId} berhasil dibuat dan diteruskan ke WhatsApp! Anda akan dialihkan ke Riwayat Pesanan.`);
  window.location.href = "akun.html?tab=pesanan";
}

// ============================================================
// LOGIKA HALAMAN AKUN PENGGUNA (akun.html)
// ============================================================
function renderHalamanAkun() {
  renderProfilForm();
  renderRiwayatPesanan();
  renderWishlistPage();

  // Buka tab spesifik jika ada query param ?tab=...
  const params = new URLSearchParams(window.location.search);
  const tab = params.get("tab");
  if (tab === "pesanan") {
    const btn = document.getElementById("tab-pesanan-btn");
    if (btn) btn.click();
  } else if (tab === "wishlist") {
    const btn = document.getElementById("tab-wishlist-btn");
    if (btn) btn.click();
  }
}

function renderProfilForm() {
  const user = JSON.parse(localStorage.getItem(STORAGE_USER) || "{}");
  if (document.getElementById("profilNama")) {
    document.getElementById("profilNama").value = user.nama || "";
    document.getElementById("profilHp").value = user.noHp || "";
    document.getElementById("profilEmail").value = user.email || "";
    document.getElementById("profilAlamat").value = user.alamat || "";
    document.getElementById("profilKota").value = user.kota || "";
    document.getElementById("profilKodePos").value = user.kodePos || "";
  }
}

function simpanProfil(event) {
  event.preventDefault();
  const user = {
    nama: document.getElementById("profilNama").value.trim(),
    noHp: document.getElementById("profilHp").value.trim(),
    email: document.getElementById("profilEmail").value.trim(),
    alamat: document.getElementById("profilAlamat").value.trim(),
    kota: document.getElementById("profilKota").value.trim(),
    kodePos: document.getElementById("profilKodePos").value.trim()
  };
  localStorage.setItem(STORAGE_USER, JSON.stringify(user));
  tampilkanNotifikasi("✅ Profil & Alamat berhasil disimpan!");
}

function renderRiwayatPesanan() {
  const container = document.getElementById("orderHistoryContainer");
  if (!container) return;

  const orders = JSON.parse(localStorage.getItem(STORAGE_ORDERS) || "[]");

  if (orders.length === 0) {
    container.innerHTML = `
      <div class="text-center py-4">
        <i class="bi bi-clock-history text-muted" style="font-size: 3rem;"></i>
        <p class="mt-2 text-muted">Belum ada riwayat pesanan.</p>
        <a href="produk.html" class="btn btn-rahmat btn-sm">Mulai Belanja</a>
      </div>
    `;
    return;
  }

  container.innerHTML = "";
  orders.forEach(order => {
    let badgeClass = "order-badge-pending";
    if (order.status === "Sedang Dikirim") badgeClass = "order-badge-shipped";
    if (order.status === "Selesai") badgeClass = "order-badge-success";

    let itemHtml = "";
    order.items.forEach(it => {
      itemHtml += `
        <div class="d-flex justify-content-between small text-muted py-1 border-bottom">
          <span>${it.nama} (${it.ukuran}) x ${it.qty}</span>
          <span>${formatRupiah(it.harga * it.qty)}</span>
        </div>
      `;
    });

    const card = document.createElement("div");
    card.className = "order-history-card";
    card.innerHTML = `
      <div class="d-flex flex-wrap justify-content-between align-items-center border-bottom pb-2 mb-3">
        <div>
          <span class="fw-bold me-2" style="color: var(--hijau-tua);">${order.id}</span>
          <span class="text-muted small">${order.tanggal}</span>
        </div>
        <span class="${badgeClass}">${order.status}</span>
      </div>

      <div class="mb-3">
        ${itemHtml}
      </div>

      <div class="row g-2 small text-muted mb-3">
        <div class="col-sm-6">
          <strong>Kurir & Ongkir:</strong> ${order.kurir} (${formatRupiah(order.ongkir)})<br>
          <strong>Pembayaran:</strong> ${order.pembayaran}
        </div>
        <div class="col-sm-6">
          <strong>Tujuan:</strong> ${order.alamat}<br>
          <strong>No. Resi:</strong> <span class="badge bg-secondary">${order.noResi}</span>
        </div>
      </div>

      <div class="d-flex justify-content-between align-items-center pt-2 border-top">
        <span class="fw-bold">Total Pembayaran:</span>
        <span class="fw-bold fs-5" style="color: var(--emas);">${formatRupiah(order.total)}</span>
      </div>

      <div class="mt-3 text-end">
        <button class="btn btn-sm btn-outline-success" onclick="lacakPesanan('${order.id}', '${order.noResi}', '${order.status}')">
          <i class="bi bi-geo-alt me-1"></i> Lacak Pengiriman
        </button>
      </div>
    `;
    container.appendChild(card);
  });
}

function lacakPesanan(id, resi, status) {
  alert(`📦 Status Paket [${id}]\nStatus: ${status}\nNomor Resi: ${resi}\n\nJika nomor resi sudah terbit, Anda dapat mengecek status langsung di website ekspedisi terkait.`);
}

function renderWishlistPage() {
  const container = document.getElementById("wishlistContainer");
  if (!container) return;

  const wishlist = getWishlist();
  if (wishlist.length === 0) {
    container.innerHTML = `
      <div class="text-center py-4">
        <i class="bi bi-heart text-muted" style="font-size: 3rem;"></i>
        <p class="mt-2 text-muted">Belum ada produk favorit di wishlist Anda.</p>
        <a href="produk.html" class="btn btn-rahmat btn-sm">Cari Peci Favorit</a>
      </div>
    `;
    return;
  }

  container.innerHTML = "";
  wishlist.forEach(productId => {
    const p = daftarProduk.find(item => item.id === productId);
    if (!p) return;

    const col = document.createElement("div");
    col.className = "col-sm-6 col-md-4 mb-3";
    col.innerHTML = `
      <div class="card h-100 border p-2">
        <img src="${p.gambar}" style="height: 160px; object-fit: cover; border-radius: 6px;"
             onerror="this.src='gambar/placeholder.jpg';">
        <div class="card-body p-2 d-flex flex-column">
          <h6 class="fw-bold mb-1">${p.nama}</h6>
          <div class="text-success fw-bold small mb-2">${formatRupiah(p.harga)}</div>
          <div class="mt-auto d-flex gap-2">
            <button class="btn btn-rahmat btn-sm w-100" onclick="tambahKeKeranjang(${p.id}, '${p.ukuran[0]}', 1)">
              <i class="bi bi-cart-plus"></i> + Cart
            </button>
            <button class="btn btn-outline-danger btn-sm" onclick="toggleWishlist(${p.id})" title="Hapus">
              <i class="bi bi-trash"></i>
            </button>
          </div>
        </div>
      </div>
    `;
    container.appendChild(col);
  });
}

// ============================================================
// EFEK PARTIKEL EMAS MELAYANG (HERO SECTION)
// Ringan, tanpa library, otomatis menyesuaikan layar HP & preferensi motion
// ============================================================
function inisialisasiPartikelEmas() {
  const canvas = document.getElementById("heroParticles");
  if (!canvas) return;

  // 1. Hormati preferensi pengguna jika mematikan animasi di sistem OS / browser
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    canvas.style.display = "none";
    return;
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let lebar, tinggi;
  let partikel = [];
  let animId = null;

  // 2. Optimasi kinerja: kurangi jumlah partikel di layar kecil (HP)
  function hitungJumlahPartikel() {
    return window.innerWidth < 768 ? 16 : 38;
  }

  // Menyesuaikan ukuran canvas dengan pembungkus hero
  function resizeCanvas() {
    const parent = canvas.parentElement;
    lebar = canvas.width = parent ? parent.offsetWidth : window.innerWidth;
    tinggi = canvas.height = parent ? parent.offsetHeight : window.innerHeight;
  }

  // Membuat objek partikel emas acak
  function buatPartikel() {
    return {
      x: Math.random() * lebar,
      y: Math.random() * tinggi,
      radius: Math.random() * 1.8 + 0.6, // Ukuran butiran 0.6px - 2.4px
      kecepatanY: -(Math.random() * 0.45 + 0.18), // Melayang sangat pelan ke atas
      kecepatanX: (Math.random() - 0.5) * 0.22, // Goyangan horizontal sangat halus
      alpha: Math.random() * 0.55 + 0.25, // Transparansi kilau
      alphaArah: (Math.random() * 0.008 + 0.004) * (Math.random() > 0.5 ? 1 : -1), // Efek kelap-kelip
      warna: Math.random() > 0.35 ? "240, 192, 64" : "255, 230, 150" // Aksen emas khas songkok
    };
  }

  // Mengisi ulang daftar partikel
  function setupPartikel() {
    resizeCanvas();
    const total = hitungJumlahPartikel();
    partikel = [];
    for (let i = 0; i < total; i++) {
      partikel.push(buatPartikel());
    }
  }

  // Loop animasi canvas
  function renderPartikel() {
    ctx.clearRect(0, 0, lebar, tinggi);

    for (let i = 0; i < partikel.length; i++) {
      const p = partikel[i];

      // Gerakkan partikel
      p.y += p.kecepatanY;
      p.x += p.kecepatanX;

      // Efek kerlip halus
      p.alpha += p.alphaArah;
      if (p.alpha > 0.85 || p.alpha < 0.2) {
        p.alphaArah = -p.alphaArah;
      }

      // Jika keluar layar atas, kembalikan dari bawah
      if (p.y < -10) {
        p.y = tinggi + 10;
        p.x = Math.random() * lebar;
      }
      if (p.x < -10) p.x = lebar + 10;
      if (p.x > lebar + 10) p.x = -10;

      // Gambar butiran serpihan emas
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.warna}, ${p.alpha})`;
      ctx.shadowBlur = 5;
      ctx.shadowColor = "rgba(240, 192, 64, 0.6)";
      ctx.fill();
    }

    animId = requestAnimationFrame(renderPartikel);
  }

  setupPartikel();
  renderPartikel();

  // Resize listener agar tidak memberatkan CPU
  let resizeTimer;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      setupPartikel();
    }, 200);
  });

  // Hentikan animasi jika tab sedang diminimize / tidak aktif (hemat baterai & CPU)
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      if (animId) cancelAnimationFrame(animId);
    } else {
      animId = requestAnimationFrame(renderPartikel);
    }
  });
}
