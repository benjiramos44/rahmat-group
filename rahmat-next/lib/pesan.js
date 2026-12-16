import { formatRupiah } from "@/lib/format";

export const TEMPLATE_PESAN_ADMIN = {
  dikonfirmasi: `Yth. Bapak/Ibu {nama},

Terima kasih telah berbelanja di Rahmat Group. Dengan ini kami mengonfirmasi pesanan Anda sebagai berikut:

{daftar_item}

Total pembayaran: {total}

Mohon kesediaan Bapak/Ibu untuk memeriksa kembali rincian di atas. Apabila terdapat ketidaksesuaian, silakan menghubungi kami melalui pesan ini.

Hormat kami,
Rahmat Group`,

  baru: `Yth. Bapak/Ibu {nama},

Terima kasih telah melakukan pemesanan di Rahmat Group. Pesanan Anda berikut ini telah kami terima dan sedang kami periksa:

{daftar_item}

Kami akan segera menyampaikan konfirmasi.

Hormat kami,
Rahmat Group`,

  selesai: `Yth. Bapak/Ibu {nama},

Pesanan Anda berikut ini telah selesai diproses:

{daftar_item}

Terima kasih atas kepercayaan Bapak/Ibu kepada Rahmat Group. Kami berharap produk yang Anda terima sesuai dengan harapan.

Hormat kami,
Rahmat Group`,

  batal: `Yth. Bapak/Ibu {nama},

Mohon maaf, pesanan Anda berikut ini telah kami batalkan:

{daftar_item}

Apabila Bapak/Ibu memiliki pertanyaan atau ingin melakukan pemesanan kembali, silakan menghubungi kami melalui pesan ini.

Hormat kami,
Rahmat Group`,
};

export function susunPesanAdmin(pesanan, items = [], status = "baru") {
  const template = TEMPLATE_PESAN_ADMIN[status] || TEMPLATE_PESAN_ADMIN.baru;
  const nama = String(pesanan?.nama_pemesan || "Pelanggan");
  const total = formatRupiah(pesanan?.total_harga || 0);

  const daftarItem = (items || [])
    .map(
      (itm, idx) =>
        `${idx + 1}. ${String(itm.nama_produk || "-")}, ukuran ${String(itm.ukuran || "-")}, ${
          itm.jumlah || 0
        } buah x ${formatRupiah(itm.harga_satuan || 0)} = ${formatRupiah(itm.subtotal || 0)}`
    )
    .join("\n");

  return template
    .replaceAll("{nama}", nama)
    .replaceAll("{daftar_item}", daftarItem || "-")
    .replaceAll("{total}", total);
}
