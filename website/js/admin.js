// ============================================================
// ADMIN.JS — Script Interaktif Panel Admin (Sidebar & Konten)
// Rahmat Group | Peci & Songkok
// ============================================================

// Konfigurasi tema Chart.js agar senada dengan tema gelap
function aturTemaChartGelap() {
  if (typeof Chart === "undefined") return;

  Chart.defaults.color = "rgba(255, 255, 255, 0.65)";
  Chart.defaults.borderColor = "rgba(255, 255, 255, 0.08)";
  Chart.defaults.font.family = "'Inter', 'Poppins', sans-serif";
  Chart.defaults.font.size = 12;
}

// Palet warna grafik
const WARNA_CHART = {
  hijauSolid:   "rgba(26, 92, 64, 1)",
  hijauMuda:    "rgba(74, 222, 128, 1)",
  hijauIsi:     "rgba(74, 222, 128, 0.15)",
  kuningEmas:   "rgba(251, 191, 36, 1)",
  birumuda:     "rgba(96, 165, 250, 1)",
  merahMuda:    "rgba(248, 113, 113, 1)",
  ungu:         "rgba(167, 139, 250, 1)",
  abuAbu:       "rgba(156, 163, 175, 1)",
};

const opsiTooltipGelap = {
  backgroundColor: "rgba(20, 20, 24, 0.95)",
  titleColor: "rgba(255, 255, 255, 0.95)",
  bodyColor: "rgba(255, 255, 255, 0.75)",
  borderColor: "rgba(255, 255, 255, 0.1)",
  borderWidth: 1,
  padding: 10,
  cornerRadius: 8,
};

// Objek untuk menyimpan instance chart agar tidak duplicate
const chartInstances = {};

// Inisialisasi Chart untuk masing-masing tab
function muatChartBagian(namaTab) {
  if (typeof Chart === "undefined") return;

  // 1. Tab Ringkasan
  if (namaTab === "ringkasan" && !chartInstances["chartPendapatan"]) {
    const el1 = document.getElementById("chartPendapatan");
    if (el1) {
      chartInstances["chartPendapatan"] = new Chart(el1, {
        type: "line",
        data: {
          labels: ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"],
          datasets: [{
            label: "Pendapatan (Rp)",
            data: [2800000, 3200000, 2500000, 4100000, 3800000, 5200000, 4200000],
            borderColor: WARNA_CHART.hijauMuda,
            backgroundColor: WARNA_CHART.hijauIsi,
            fill: true,
            tension: 0.4,
            pointRadius: 4,
            pointBackgroundColor: WARNA_CHART.hijauMuda,
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: true,
          plugins: {
            legend: { display: false },
            tooltip: {
              ...opsiTooltipGelap,
              callbacks: { label: ctx => " Rp " + ctx.raw.toLocaleString("id-ID") }
            }
          },
          scales: { y: { ticks: { callback: v => "Rp " + (v/1000000).toFixed(1) + " jt" } } }
        }
      });
    }

    const el2 = document.getElementById("chartStatusPesanan");
    if (el2) {
      chartInstances["chartStatusPesanan"] = new Chart(el2, {
        type: "doughnut",
        data: {
          labels: ["Selesai", "Dikirim", "Diproses", "Menunggu"],
          datasets: [{
            data: [52, 28, 14, 10],
            backgroundColor: [WARNA_CHART.hijauMuda, WARNA_CHART.birumuda, WARNA_CHART.kuningEmas, WARNA_CHART.abuAbu],
            borderWidth: 0,
            hoverOffset: 6,
          }]
        },
        options: {
          responsive: true,
          cutout: "65%",
          plugins: { legend: { position: "bottom" }, tooltip: opsiTooltipGelap }
        }
      });
    }
  }

  // 2. Tab Pesanan
  if (namaTab === "pesanan" && !chartInstances["chartPesanan"]) {
    const el = document.getElementById("chartPesanan");
    if (el) {
      chartInstances["chartPesanan"] = new Chart(el, {
        type: "bar",
        data: {
          labels: ["27/10","28/10","29/10","30/10","31/10","1/11","2/11","3/11","4/11","5/11","6/11","7/11","8/11","9/11"],
          datasets: [{
            label: "Jumlah Pesanan",
            data: [8, 12, 7, 15, 11, 18, 14, 9, 16, 13, 20, 17, 11, 18],
            backgroundColor: WARNA_CHART.hijauSolid,
            borderRadius: 6,
            hoverBackgroundColor: WARNA_CHART.hijauMuda,
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: true,
          plugins: { legend: { display: false }, tooltip: opsiTooltipGelap },
          scales: { y: { beginAtZero: true, ticks: { stepSize: 5 } } }
        }
      });
    }
  }

  // 3. Tab Produk
  if (namaTab === "produk" && !chartInstances["chartProdukLaris"]) {
    const el = document.getElementById("chartProdukLaris");
    if (el) {
      chartInstances["chartProdukLaris"] = new Chart(el, {
        type: "bar",
        data: {
          labels: [
            "Peci Hitam Polos Premium",
            "Peci Bordir Emas",
            "Peci Putih Haji",
            "Peci Rajut Cokelat",
            "Peci Hitam Bordir Motif",
            "Peci Suede Abu-abu"
          ],
          datasets: [{
            label: "Unit Terjual",
            data: [87, 65, 54, 42, 38, 11],
            backgroundColor: [
              WARNA_CHART.hijauMuda, WARNA_CHART.kuningEmas,
              WARNA_CHART.birumuda, WARNA_CHART.ungu,
              WARNA_CHART.abuAbu, WARNA_CHART.merahMuda,
            ],
            borderRadius: 6,
          }]
        },
        options: {
          indexAxis: "y",
          responsive: true,
          maintainAspectRatio: true,
          plugins: { legend: { display: false }, tooltip: opsiTooltipGelap },
          scales: { x: { beginAtZero: true } }
        }
      });
    }
  }

  // 4. Tab Stok
  if (namaTab === "stok" && !chartInstances["chartStok"]) {
    const el = document.getElementById("chartStok");
    if (el) {
      chartInstances["chartStok"] = new Chart(el, {
        type: "bar",
        data: {
          labels: ["Peci Hitam\nPolos", "Peci Bordir\nEmas", "Peci Rajut\nCokelat", "Peci Putih\nHaji", "Peci Bordir\nMotif", "Peci Suede\nAbu"],
          datasets: [
            { label: "S",  data: [15, 8, 0, 10, 12, 0], backgroundColor: WARNA_CHART.hijauMuda, borderRadius: 4 },
            { label: "M",  data: [30, 12, 15, 18, 20, 0], backgroundColor: WARNA_CHART.kuningEmas, borderRadius: 4 },
            { label: "L",  data: [42, 18, 20, 35, 25, 0], backgroundColor: WARNA_CHART.birumuda, borderRadius: 4 },
            { label: "XL", data: [20, 10, 7, 25, 15, 0], backgroundColor: WARNA_CHART.ungu, borderRadius: 4 },
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: true,
          plugins: { legend: { position: "top" }, tooltip: opsiTooltipGelap },
          scales: { x: { ticks: { maxRotation: 0 } }, y: { beginAtZero: true } }
        }
      });
    }
  }

  // 5. Tab Pelanggan
  if (namaTab === "pelanggan" && !chartInstances["chartPelanggan"]) {
    const el = document.getElementById("chartPelanggan");
    if (el) {
      chartInstances["chartPelanggan"] = new Chart(el, {
        type: "line",
        data: {
          labels: ["Jun", "Jul", "Agu", "Sep", "Okt", "Nov"],
          datasets: [{
            label: "Pelanggan Baru",
            data: [14, 19, 22, 18, 24, 27],
            borderColor: WARNA_CHART.birumuda,
            backgroundColor: "rgba(96, 165, 250, 0.12)",
            fill: true,
            tension: 0.4,
            pointRadius: 5,
            pointBackgroundColor: WARNA_CHART.birumuda,
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: true,
          plugins: { legend: { display: false }, tooltip: opsiTooltipGelap },
          scales: { y: { beginAtZero: true, ticks: { stepSize: 5 } } }
        }
      });
    }
  }

  // 6. Tab Laporan
  if (namaTab === "laporan" && !chartInstances["chartLaporan"]) {
    const bulan = ["Jun", "Jul", "Agu", "Sep", "Okt", "Nov"];
    const el1 = document.getElementById("chartLaporan");
    if (el1) {
      chartInstances["chartLaporan"] = new Chart(el1, {
        type: "line",
        data: {
          labels: bulan,
          datasets: [
            {
              label: "Omzet (Rp juta)",
              data: [15.2, 17.8, 14.5, 19.3, 21.0, 24.8],
              borderColor: WARNA_CHART.hijauMuda,
              backgroundColor: WARNA_CHART.hijauIsi,
              fill: true, tension: 0.4, pointRadius: 4,
              pointBackgroundColor: WARNA_CHART.hijauMuda,
            },
            {
              label: "Laba Bersih (Rp juta)",
              data: [5.6, 6.2, 4.9, 7.1, 7.8, 9.1],
              borderColor: WARNA_CHART.kuningEmas,
              backgroundColor: "rgba(251,191,36,0.07)",
              fill: true, tension: 0.4, pointRadius: 4,
              pointBackgroundColor: WARNA_CHART.kuningEmas,
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: true,
          plugins: {
            legend: { position: "top" },
            tooltip: {
              ...opsiTooltipGelap,
              callbacks: { label: ctx => ` ${ctx.dataset.label}: Rp ${ctx.raw} jt` }
            }
          },
          scales: { y: { ticks: { callback: v => "Rp " + v + " jt" } } }
        }
      });
    }

    const el2 = document.getElementById("chartKontribusi");
    if (el2) {
      chartInstances["chartKontribusi"] = new Chart(el2, {
        type: "doughnut",
        data: {
          labels: ["Hitam Polos", "Bordir Emas", "Putih Haji", "Rajut Cokelat", "Bordir Motif", "Suede Abu"],
          datasets: [{
            data: [29, 22, 18, 14, 13, 4],
            backgroundColor: [
              WARNA_CHART.hijauMuda, WARNA_CHART.kuningEmas, WARNA_CHART.birumuda,
              WARNA_CHART.ungu, WARNA_CHART.abuAbu, WARNA_CHART.merahMuda,
            ],
            borderWidth: 0, hoverOffset: 6,
          }]
        },
        options: {
          responsive: true, cutout: "60%",
          plugins: { legend: { position: "bottom", labels: { font: { size: 11 } } }, tooltip: opsiTooltipGelap }
        }
      });
    }

    const el3 = document.getElementById("chartUnit");
    if (el3) {
      chartInstances["chartUnit"] = new Chart(el3, {
        type: "bar",
        data: {
          labels: bulan,
          datasets: [{
            label: "Unit Terjual",
            data: [162, 189, 155, 205, 224, 267],
            backgroundColor: WARNA_CHART.hijauSolid,
            hoverBackgroundColor: WARNA_CHART.hijauMuda,
            borderRadius: 6,
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: true,
          plugins: { legend: { display: false }, tooltip: opsiTooltipGelap },
          scales: { y: { beginAtZero: false } }
        }
      });
    }
  }

  // 7. Tab Promo
  if (namaTab === "promo" && !chartInstances["chartPromo"]) {
    const el = document.getElementById("chartPromo");
    if (el) {
      chartInstances["chartPromo"] = new Chart(el, {
        type: "bar",
        data: {
          labels: ["FLASHSALE70 (-70%)", "JUMATBERKAH (-20%)", "PECIHAJI (-25rb)", "MEMBERBARU (-10%)"],
          datasets: [{
            label: "Jumlah Kupon Digunakan",
            data: [25, 20, 15, 10], // Total = 70 klaim
            backgroundColor: [
              WARNA_CHART.merahMuda,
              WARNA_CHART.kuningEmas,
              WARNA_CHART.birumuda,
              WARNA_CHART.hijauMuda
            ],
            borderRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: true,
          plugins: {
            legend: { display: false },
            tooltip: {
              ...opsiTooltipGelap,
              callbacks: {
                label: function(ctx) { return " Terpakai: " + ctx.raw + " kupon (Total: 70)"; }
              }
            }
          },
          scales: { y: { beginAtZero: true, ticks: { stepSize: 5 } } }
        }
      });
    }
  }

  // 8. Tab Pengaturan
  if (namaTab === "pengaturan" && !chartInstances["chartPengaturan"]) {
    const el = document.getElementById("chartPengaturan");
    if (el) {
      chartInstances["chartPengaturan"] = new Chart(el, {
        type: "bar",
        data: {
          labels: [
            "Profil & Kontak Toko",
            "Katalog & Stok Peci",
            "Integrasi WhatsApp",
            "Metode Pembayaran",
            "Pilihan Ekspedisi"
          ],
          datasets: [{
            label: "Tingkat Kesiapan (%)",
            data: [100, 100, 100, 100, 100],
            backgroundColor: [
              WARNA_CHART.hijauMuda,
              WARNA_CHART.hijauSolid,
              WARNA_CHART.birumuda,
              WARNA_CHART.kuningEmas,
              WARNA_CHART.ungu
            ],
            borderRadius: 6
          }]
        },
        options: {
          indexAxis: "y",
          responsive: true,
          maintainAspectRatio: true,
          plugins: {
            legend: { display: false },
            tooltip: {
              ...opsiTooltipGelap,
              callbacks: {
                label: function(ctx) { return " Status: " + ctx.raw + "% Siap & Terverifikasi"; }
              }
            }
          },
          scales: {
            x: {
              beginAtZero: true,
              max: 100,
              ticks: { callback: v => v + "%" }
            }
          }
        }
      });
    }
  }
}

// Fungsi Utama: Ganti Tab Halaman berdasarkan Sidebar
function bukaHalamanSidebar(namaTab) {
  // 1. Update tombol sidebar yang aktif
  document.querySelectorAll(".sidebar-btn").forEach(btn => {
    if (btn.getAttribute("data-tab") === namaTab) {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  });

  // 2. Tampilkan bagian konten yang sesuai, sembunyikan yang lain
  document.querySelectorAll(".tab-section").forEach(sec => {
    if (sec.id === "tab-" + namaTab) {
      sec.classList.add("active");
    } else {
      sec.classList.remove("active");
    }
  });

  // 3. Simpan nama tab aktif ke URL Hash (supaya saat di-refresh tidak kembali ke awal)
  window.location.hash = namaTab;

  // 4. Inisialisasi chart untuk tab tersebut
  setTimeout(() => {
    muatChartBagian(namaTab);
  }, 50);

  // 5. Tutup sidebar di tampilan mobile jika terbuka
  const sidebar = document.querySelector(".admin-sidebar");
  if (sidebar && sidebar.classList.contains("buka")) {
    sidebar.classList.remove("buka");
  }

  // Scroll ke paling atas konten
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Toggle menu mobile
function toggleSidebarMobile() {
  const sidebar = document.querySelector(".admin-sidebar");
  if (sidebar) {
    sidebar.classList.toggle("buka");
  }
}

// Inisialisasi saat halaman selesai dimuat
document.addEventListener("DOMContentLoaded", function() {
  aturTemaChartGelap();

  // Cek apakah ada tab dari hash URL (contoh: #laporan atau #pesanan)
  const hash = window.location.hash.replace("#", "") || "ringkasan";
  const validTabs = ["ringkasan", "pesanan", "produk", "stok", "pelanggan", "laporan", "promo", "pengaturan"];
  const targetTab = validTabs.includes(hash) ? hash : "ringkasan";

  bukaHalamanSidebar(targetTab);
});
