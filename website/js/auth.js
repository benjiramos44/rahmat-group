// ============================================================
// MODUL AUTENTIKASI (AUTH) - RAHMAT GROUP
// Mengelola login, registrasi, logout, dan pengecekan role
// ============================================================

// Fungsi untuk menerjemahkan pesan error Supabase ke Bahasa Indonesia yang ramah
function terjemahkanErrorSupabase(error) {
  if (!error) return "Terjadi kesalahan yang tidak diketahui.";
  
  const pesan = (error.message || "").toLowerCase();
  
  if (pesan.includes("invalid login credentials")) {
    return "Email atau kata sandi salah. Silakan periksa kembali.";
  }
  if (pesan.includes("user already registered")) {
    return "Email sudah terdaftar. Silakan gunakan email lain atau langsung masuk.";
  }
  if (pesan.includes("password should be at least")) {
    return "Kata sandi terlalu pendek, minimal harus 6 karakter.";
  }
  if (pesan.includes("invalid email")) {
    return "Format alamat email tidak valid.";
  }
  if (pesan.includes("email not confirmed")) {
    return "Email belum dikonfirmasi. Silakan periksa kotak masuk atau spam email Anda.";
  }
  if (pesan.includes("failed to fetch") || pesan.includes("network")) {
    return "Gagal terhubung ke server. Periksa koneksi internet Anda atau pastikan URL Supabase di config.js sudah benar.";
  }

  return error.message || "Terjadi kesalahan saat memproses permintaan.";
}

// ---- REGISTRASI USER BARU ----
async function prosesDaftar(event) {
  event.preventDefault();

  if (!isSupabaseConfigured()) {
    tampilkanAlertAuth("error", "Konfigurasi Supabase belum diisi. Silakan isi URL dan Anon Key di file <code>js/config.js</code> terlebih dahulu.");
    return;
  }

  const nama = document.getElementById("daftarNama").value.trim();
  const email = document.getElementById("daftarEmail").value.trim();
  const nomorWa = document.getElementById("daftarWa").value.trim();
  const password = document.getElementById("daftarPassword").value;
  const konfirmasiPassword = document.getElementById("daftarKonfirmasiPassword").value;
  const btnSubmit = document.getElementById("btnDaftar");

  // Validasi input
  if (!nama || !email || !nomorWa || !password) {
    tampilkanAlertAuth("error", "Mohon lengkapi semua data formulir.");
    return;
  }

  if (password.length < 6) {
    tampilkanAlertAuth("error", "Kata sandi minimal 6 karakter.");
    return;
  }

  if (password !== konfirmasiPassword) {
    tampilkanAlertAuth("error", "Konfirmasi kata sandi tidak cocok.");
    return;
  }

  // Set loading state
  btnSubmit.disabled = true;
  btnSubmit.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Mendaftarkan akun...';

  try {
    const { data, error } = await supabaseClient.auth.signUp({
      email: email,
      password: password,
      options: {
        data: {
          nama: nama,
          nomor_wa: nomorWa
          // Tidak ada role di sini, trigger database selalu menetapkan role = 'user'
        }
      }
    });

    if (error) throw error;

    tampilkanAlertAuth(
      "success",
      "Pendaftaran berhasil! Akun Anda telah dibuat. Mengarahkan ke halaman masuk..."
    );

    setTimeout(() => {
      window.location.href = "login.html";
    }, 1800);

  } catch (err) {
    console.error("Error pendaftaran:", err);
    tampilkanAlertAuth("error", terjemahkanErrorSupabase(err));
  } finally {
    btnSubmit.disabled = false;
    btnSubmit.innerHTML = '<i class="bi bi-person-plus-fill me-1"></i> Daftar Sekarang';
  }
}

// ---- PROSES LOGIN ----
async function prosesLogin(event) {
  event.preventDefault();

  if (!isSupabaseConfigured()) {
    tampilkanAlertAuth("error", "Konfigurasi Supabase belum diisi. Silakan isi URL dan Anon Key di file <code>js/config.js</code> terlebih dahulu.");
    return;
  }

  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;
  const btnSubmit = document.getElementById("btnLogin");

  if (!email || !password) {
    tampilkanAlertAuth("error", "Mohon masukkan email dan kata sandi.");
    return;
  }

  btnSubmit.disabled = true;
  btnSubmit.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Memeriksa akun...';

  try {
    // 1. Sign in ke Supabase Auth
    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email: email,
      password: password
    });

    if (error) throw error;

    const user = data.user;
    if (!user) throw new Error("Data pengguna tidak ditemukan.");

    // 2. Ambil data role dari tabel profiles
    const { data: profile, error: profileError } = await supabaseClient
      .from("profiles")
      .select("role, nama")
      .eq("id", user.id)
      .single();

    if (profileError) {
      console.warn("Gagal mengambil profil:", profileError);
    }

    const role = profile ? profile.role : "user";
    const namaUser = profile ? profile.nama : "Pengguna";

    tampilkanAlertAuth("success", `Selamat datang kembali, <strong>${namaUser}</strong>! Mengarahkan...`);

    // 3. Arahkan berdasarkan role
    setTimeout(() => {
      if (role === "admin") {
        window.location.href = "admin/index.html";
      } else {
        window.location.href = "akun.html";
      }
    }, 1000);

  } catch (err) {
    console.error("Error login:", err);
    tampilkanAlertAuth("error", terjemahkanErrorSupabase(err));
  } finally {
    btnSubmit.disabled = false;
    btnSubmit.innerHTML = '<i class="bi bi-box-arrow-in-right me-1"></i> Masuk';
  }
}

// ---- PROSES LOGOUT ----
async function prosesLogout(redirectUrl = "login.html") {
  if (confirm("Apakah Anda yakin ingin keluar dari akun?")) {
    if (supabaseClient) {
      await supabaseClient.auth.signOut();
    }
    // Hapus sesi lokal bila ada
    window.location.href = redirectUrl;
  }
}

// ---- PENJAGA AKSES PANEL ADMIN (ADMIN GUARD) ----
async function periksaAksesAdmin() {
  if (!isSupabaseConfigured()) {
    alert("Konfigurasi Supabase belum diatur di js/config.js. Anda akan dialihkan ke halaman login.");
    window.location.href = "../login.html";
    return;
  }

  try {
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser();

    // Jika belum login, redirect ke login
    if (authError || !user) {
      window.location.href = "../login.html";
      return;
    }

    // Cek role di tabel profiles
    const { data: profile, error: profileError } = await supabaseClient
      .from("profiles")
      .select("role, nama")
      .eq("id", user.id)
      .single();

    // Jika bukan admin, tolak akses dan arahkan ke login
    if (profileError || !profile || profile.role !== "admin") {
      alert("Akses ditolak: Halaman ini hanya untuk Administrator toko.");
      window.location.href = "../login.html";
      return;
    }

    // Jika sukses admin, tampilkan nama admin di header jika ada elemennya
    const adminNameEl = document.getElementById("adminUserNama");
    if (adminNameEl) {
      adminNameEl.textContent = profile.nama || user.email;
    }

  } catch (err) {
    console.error("Pemeriksaan akses admin gagal:", err);
    window.location.href = "../login.html";
  }
}

// Helper untuk menampilkan notifikasi alert di halaman auth
function tampilkanAlertAuth(tipe, pesanHtml) {
  const alertBox = document.getElementById("authAlert");
  if (!alertBox) return;

  alertBox.className = `alert alert-${tipe === "success" ? "success" : "danger"} d-block`;
  alertBox.innerHTML = `
    <div class="d-flex align-items-center">
      <i class="bi bi-${tipe === "success" ? "check-circle-fill" : "exclamation-triangle-fill"} me-2 fs-5"></i>
      <div>${pesanHtml}</div>
    </div>
  `;
}
