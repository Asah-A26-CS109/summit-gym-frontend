
export function mapTransactionListItem(item) {
  const pengunjung = item.pengunjung ?? null;
  return {
    id: item.id_transaksi,
    kode: item.kode_transaksi ?? '',
    tanggal: item.tanggal_transaksi
      ? String(item.tanggal_transaksi).slice(0, 10)
      : '',
    deskripsi: item.deskripsi ?? '',
    kategori: item.nama_kategori ?? '',
    idKategori: item.id_kategori,
    jenis: item.jenis_transaksi ?? '',
    status: item.status_pembayaran === 'Belum Bayar'
      ? 'Belum Lunas'
      : item.status_pembayaran ?? '',
    metode: item.metode_pembayaran ?? '',
    nominal: Number(item.total_transaksi ?? 0),
    idKunjunganRef:
    pengunjung?.id_kunjungan != null
    ? String(pengunjung.id_kunjungan)
    : item.id_kunjungan != null
      ? String(item.id_kunjungan)
      : '',

    namaPengunjungRef: pengunjung?.nama ?? '',
    waktuCheckIn: pengunjung?.waktu_check_in ?? '',
    detailProduk: Array.isArray(item.detail_transaksi)
      ? item.detail_transaksi.map((detail) => ({
          idDetailTransaksi: detail.id_detail_transaksi,
          idProduk: detail.id_produk,
          namaProduk: detail.nama_produk ?? '',
          jumlah: Number(detail.jumlah_item ?? 0),
          hargaSatuan: Number(detail.harga_satuan ?? 0),
          subtotal: Number(detail.subtotal ?? 0),
        }))
      : [],
  };
}

export function mapTransactionSummary(summary = {}) {
  return {
    income: Number(summary.total_pemasukan ?? 0),
    expense: Number(summary.total_pengeluaran ?? 0),
    total: Number(summary.jumlah_transaksi ?? 0),
    unpaid: Number(summary.belum_lunas ?? 0),
  };
}

export function mapProductListItem(item) {
  return {
    idProduk: Number(item.id_produk),
    kodeProduk: item.kode_produk ?? '',
    namaProduk: item.nama_produk ?? '',
    kategori: item.kategori_produk ?? '',
    harga: Number(item.harga_produk ?? 0),
    stok: Number(item.stok ?? 0),
  };
}

export function mapAttendanceListItem(item) {
  return {
    idKunjungan: Number(item.id_kunjungan),
    idPengunjung: item.id_pengunjung,
    namaPengunjung: item.nama_pengunjung ?? '',
    statusPengunjung: item.status_pengunjung ?? '',
    tanggalKunjungan: item.tanggal_kunjungan ?? '',
    waktuCheckIn: item.waktu_check_in ?? '',
    waktuCheckOut: item.waktu_check_out ?? '',
    nomorLoker: item.nomor_loker ?? '',
    statusKunjungan: item.status_kunjungan ?? '',
  };
}

export function mapTransactionCategory(item) {
  return {
    idKategori: Number(item.id_kategori),
    namaKategori: item.nama_kategori ?? '',
    jenisTransaksi: item.jenis_transaksi ?? '',
  };
}
