"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { useCart } from "@/components/CartProvider";
import { usePengaturan } from "@/components/PengaturanProvider";
import { formatRupiah } from "@/lib/format";
import { buatSupabaseBrowser } from "@/lib/supabase/client";
import { NOMOR_WA_DEFAULT } from "@/lib/config";

export default function KeranjangPage() {
  const { cart, ubahJumlah, hapusItem, kosongkanKeranjang } = useCart();
  const { nomor_wa } = usePengaturan();
  const [modalCheckoutBuka, setModalCheckoutBuka] = useState(false);
  const [stokTerbaru, setStokTerbaru] = useState({});
  const [sedangSinkron, setSedangSinkron] = useState(true);
  const [sedangCheckout, setSedangCheckout] = useState(false);
  const [pesanError, setPesanError] = useState("");
  const [kodeSukses, setKodeSukses] = useState("");

  // Form checkout state
  const [form, setForm] = useState({
    nama: "",
    noHp: "",
    alamat: "",
    catatan: "",
  });

  // Sinkronisasi stok terbaru dari Supabase saat keranjang dibuka
  useEffect(() => {
    async function cekStokDb() {
      if (cart.length === 0) {
        setSedangSinkron(false);
        return;
      }

      try {
        const supabase = buatSupabaseBrowser();
        const produkIds = Array.from(new Set(cart.map((item) => item.id)));

        const { data: varianData } = await supabase
          .from("produk_ukuran")
          .select("produk_id, ukuran, stok")
          .in("produk_id", produkIds);

        const petaStok = {};
        (varianData || []).forEach((v) => {
          petaStok[`${v.produk_id}-${v.ukuran}`] = v.stok;
        });

        setStokTerbaru(petaStok);
      } catch (err) {
        console.error("Gagal sinkronisasi stok keranjang:", err);
      } finally {
        setSedangSinkron(false);
      }
    }

    cekStokDb();
  }, [cart]);

  // Item yang valid (memiliki stok > 0 berdasarkan data Supabase)
  const itemValid = cart.filter((item) => {
    const key = `${item.id}-${item.ukuran}`;
    const stok = stokTerbaru[key] !== undefined ? stokTerbaru[key] : (item.stok ?? 10);
    return stok > 0;
  });

  const subtotalValid = itemValid.reduce((total, item) => total + item.harga * item.qty, 0);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCheckoutWA = async (e) => {
    e.preventDefault();
    setPesanError("");

    if (itemValid.length === 0) {
      setPesanError("Tidak ada item dengan stok tersedia di keranjang Anda.");
      return;
    }

    setSedangCheckout(true);
    try {
      const supabase = buatSupabaseBrowser();
      const { data, error } = await supabase.rpc("buat_pesanan", {
        p_nama: form.nama,
        p_nomor_wa: form.noHp,
        p_alamat: form.alamat,
        p_catatan: form.catatan,
        p_items: itemValid.map((itm) => ({
          produk_id: Number(itm.id),
          ukuran: itm.ukuran,
          jumlah: Number(itm.qty),
        })),
      });

      if (error || !data) {
        setPesanError(error?.message || "Gagal membuat pesanan. Silakan periksa data Anda.");
        return;
      }

      const rincianItemText = (data.items || [])
        .map(
          (itm, idx) =>
            `${idx + 1}. ${itm.nama_produk} (${itm.ukuran}) x ${itm.jumlah} = ${formatRupiah(itm.subtotal)}`
        )
        .join("\n");

      const pesanWA =
        `*PESANAN BARU - RAHMAT GROUP*\n` +
        `---------------------------------------\n` +
        `*Kode Pesanan:* ${data.kode_pesanan}\n\n` +
        `*Data Penerima:*\n` +
        `Nama    : ${form.nama.trim()}\n` +
        `No. WA  : ${form.noHp.trim()}\n` +
        (form.alamat.trim() ? `Alamat  : ${form.alamat.trim()}\n` : "") +
        `\n*Rincian Pesanan:*\n` +
        `${rincianItemText}\n\n` +
        `*TOTAL:* ${formatRupiah(data.total_harga)}\n` +
        (form.catatan.trim() ? `*Catatan:* ${form.catatan.trim()}\n\n` : "\n") +
        `Mohon konfirmasi ketersediaan dan pembayarannya. Terima kasih! 🙏`;

      // Kosongkan keranjang hanya setelah pesanan berhasil disimpan di database
      kosongkanKeranjang();
      setModalCheckoutBuka(false);
      setKodeSukses(data.kode_pesanan);

      const noWA = nomor_wa || NOMOR_WA_DEFAULT;
      const urlWA = "https://wa.me/" + noWA + "?text=" + encodeURIComponent(pesanWA);
      window.open(urlWA, "_blank");
    } catch (err) {
      setPesanError("Terjadi kesalahan jaringan saat memproses pesanan.");
    } finally {
      setSedangCheckout(false);
    }
  };

  return (
    <>
      <section className="page-header">
        <div className="container">
          <h1>
            <i className="bi bi-cart3 me-2"></i>Keranjang Belanja
          </h1>
          <p>Periksa dan sesuaikan pesanan peci pilihan Anda</p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          {kodeSukses && (
            <div className="alert alert-success mb-4" role="alert">
              Pesanan Anda dengan kode <strong>{kodeSukses}</strong> berhasil dibuat dan diteruskan ke WhatsApp.
            </div>
          )}

          {cart.length === 0 ? (
            <div className="text-center py-5">
              <i className="bi bi-cart-x text-muted" style={{ fontSize: "4rem" }}></i>
              <h4 className="mt-3 fw-bold text-muted">Keranjang Belanja Masih Kosong</h4>
              <p className="text-muted">Pilih produk peci favorit Anda sekarang juga!</p>
              <Link href="/produk" className="btn btn-rahmat mt-2">
                <i className="bi bi-arrow-left me-1"></i> Jelajahi Produk
              </Link>
            </div>
          ) : (
            <div className="row g-4">
              {/* Kolom Kiri: Daftar Item Keranjang */}
              <div className="col-lg-8">
                <div className="d-flex flex-column gap-3">
                  {cart.map((item, index) => {
                    const itemSubtotal = item.harga * item.qty;
                    const key = `${item.id}-${item.ukuran}`;
                    const stok = stokTerbaru[key] !== undefined ? stokTerbaru[key] : (item.stok ?? 10);
                    const stokHabis = !sedangSinkron && stok <= 0;

                    return (
                      <div
                        key={`${item.id}-${item.ukuran}-${index}`}
                        className={`cart-item-row d-flex flex-wrap align-items-center justify-content-between gap-3 p-3 bg-white rounded-3 shadow-sm border ${
                          stokHabis ? "opacity-75 border-danger" : ""
                        }`}
                      >
                        <div className="d-flex align-items-center gap-3">
                          <div
                            className="position-relative rounded overflow-hidden flex-shrink-0"
                            style={{ width: "70px", height: "70px" }}
                          >
                            <Image
                              src={item.gambar || "/gambar/placeholder.svg"}
                              alt={item.nama}
                              fill
                              className="object-fit-cover"
                            />
                          </div>
                          <div>
                            <h6 className="mb-1 fw-bold text-success">{item.nama}</h6>
                            <div className="text-muted small">
                              Ukuran: <span className="badge bg-light text-dark border">{item.ukuran}</span>
                            </div>
                            <div className="text-success fw-bold small mt-1">
                              {item.hargaAsli && item.harga < item.hargaAsli && (
                                <del className="text-muted me-2">{formatRupiah(item.hargaAsli)}</del>
                              )}
                              {formatRupiah(item.harga)}
                            </div>
                            {stokHabis && (
                              <div className="badge bg-danger mt-1">
                                Stok ukuran ini telah habis
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="d-flex align-items-center gap-3 ms-auto">
                          {/* Kontrol Jumlah (Qty) */}
                          <div className="d-flex align-items-center border rounded">
                            <button
                              type="button"
                              className="btn btn-sm btn-light px-2"
                              disabled={stokHabis}
                              onClick={() => ubahJumlah(index, -1)}
                            >
                              -
                            </button>
                            <span className="px-3 small fw-bold">{item.qty}</span>
                            <button
                              type="button"
                              className="btn btn-sm btn-light px-2"
                              disabled={stokHabis}
                              onClick={() => ubahJumlah(index, 1)}
                            >
                              +
                            </button>
                          </div>

                          <div className="text-end" style={{ minWidth: "100px" }}>
                            <div className="small text-muted">Subtotal:</div>
                            <div className="fw-bold text-dark">{formatRupiah(itemSubtotal)}</div>
                          </div>

                          <button
                            type="button"
                            className="btn btn-outline-danger btn-sm rounded-circle p-2"
                            onClick={() => hapusItem(index)}
                            title="Hapus Item"
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="d-flex justify-content-between align-items-center mt-4">
                  <Link href="/produk" className="btn btn-outline-secondary">
                    <i className="bi bi-arrow-left me-1"></i> Lanjut Belanja
                  </Link>
                </div>
              </div>

              {/* Kolom Kanan: Ringkasan & Tombol Checkout */}
              <div className="col-lg-4">
                <div className="summary-card p-4 bg-white rounded-3 shadow-sm border">
                  <h5 className="fw-bold mb-3">
                    <i className="bi bi-receipt me-2 text-success"></i>Ringkasan Pesanan
                  </h5>

                  <div className="d-flex justify-content-between py-2 border-bottom">
                    <span className="text-muted">Subtotal Produk</span>
                    <span className="fw-bold">{formatRupiah(subtotalValid)}</span>
                  </div>

                  <div className="d-flex justify-content-between py-3 border-bottom">
                    <span className="fw-bold fs-5">Estimasi Total</span>
                    <span className="fw-bold fs-5 text-success">{formatRupiah(subtotalValid)}</span>
                  </div>

                  <button
                    type="button"
                    className="btn btn-emas w-100 mt-4 py-2"
                    disabled={itemValid.length === 0}
                    onClick={() => {
                      setPesanError("");
                      setModalCheckoutBuka(true);
                    }}
                  >
                    Checkout via WhatsApp <i className="bi bi-arrow-right ms-1"></i>
                  </button>

                  <div className="mt-3 text-center text-muted small">
                    <i className="bi bi-shield-check text-success me-1"></i>
                    Harga akhir &amp; promo dihitung otomatis oleh server
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Modal / Panel Form Checkout WhatsApp */}
          {modalCheckoutBuka && (
            <div
              className="modal show d-block"
              style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
              tabIndex="-1"
            >
              <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
                <div className="modal-content">
                  <div className="modal-header bg-success text-white">
                    <h5 className="modal-title">
                      <i className="bi bi-whatsapp me-2"></i>Konfirmasi Checkout via WhatsApp
                    </h5>
                    <button
                      type="button"
                      className="btn-close btn-close-white"
                      onClick={() => setModalCheckoutBuka(false)}
                    ></button>
                  </div>
                  <form onSubmit={handleCheckoutWA}>
                    <div className="modal-body">
                      {pesanError && (
                        <div className="alert alert-danger py-2 small" role="alert">
                          {pesanError}
                        </div>
                      )}

                      <div className="row g-3">
                        <div className="col-md-6">
                          <label className="form-label small fw-bold">Nama Lengkap *</label>
                          <input
                            type="text"
                            name="nama"
                            required
                            minLength={2}
                            maxLength={100}
                            className="form-control"
                            value={form.nama}
                            onChange={handleInputChange}
                            placeholder="Contoh: Budi Santoso"
                          />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label small fw-bold">Nomor WhatsApp / HP *</label>
                          <input
                            type="tel"
                            name="noHp"
                            required
                            maxLength={20}
                            pattern="^[0-9+\-\s]{8,20}$"
                            title="Masukkan nomor WhatsApp yang valid (08xx atau 628xx)"
                            className="form-control"
                            value={form.noHp}
                            onChange={handleInputChange}
                            placeholder="Contoh: 08123456789"
                          />
                        </div>
                        <div className="col-12">
                          <label className="form-label small fw-bold">Alamat Pengiriman (Opsional)</label>
                          <textarea
                            name="alamat"
                            rows="2"
                            maxLength={300}
                            className="form-control"
                            value={form.alamat}
                            onChange={handleInputChange}
                            placeholder="Nama Jalan, RT/RW, Dusun/Kelurahan, Kecamatan, Kota"
                          ></textarea>
                        </div>
                        <div className="col-12">
                          <label className="form-label small fw-bold">Catatan Tambahan (Opsional)</label>
                          <input
                            type="text"
                            name="catatan"
                            maxLength={300}
                            className="form-control"
                            value={form.catatan}
                            onChange={handleInputChange}
                            placeholder="Contoh: titip di satpam / packing ekstra rapi"
                          />
                        </div>
                      </div>

                      <div className="alert alert-success mt-4 mb-0 py-2">
                        <div className="d-flex justify-content-between small">
                          <span>Jumlah item aktif:</span>
                          <span>{itemValid.length} jenis</span>
                        </div>
                        <div className="d-flex justify-content-between fw-bold fs-6 mt-1 border-top pt-1">
                          <span>Estimasi Total:</span>
                          <span>{formatRupiah(subtotalValid)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="modal-footer">
                      <button
                        type="button"
                        className="btn btn-secondary"
                        disabled={sedangCheckout}
                        onClick={() => setModalCheckoutBuka(false)}
                      >
                        Batal
                      </button>
                      <button type="submit" className="btn btn-wa" disabled={sedangCheckout}>
                        <i className="bi bi-whatsapp me-2"></i>
                        {sedangCheckout ? "Memproses Pesanan..." : "Kirim Pesanan ke WhatsApp"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
