export function mapSubscriptionSummary(summary = {}) {
  return {
    aktif: Number(summary.aktif) || 0,
    segera_berakhir: Number(summary.segera_berakhir) || 0,
    kadaluwarsa: Number(summary.kadaluwarsa) || 0,
    perlu_perpanjangan:
      Number(summary.perlu_perpanjangan) || 0,
  };
}

export function mapSubscriptionListItem(item = {}) {
  return {
    idMembership: item.id_membership,
    nomorKartu: item.nomor_kartu ?? '-',
    nama: item.nama_pengunjung ?? '-',
    idPaket: item.id_paket ?? null,
    paket: item.nama_paket ?? '-',
    tanggalMulai: item.tanggal_mulai ?? '',
    tanggalBerakhir: item.tanggal_akhir ?? '',
    status: item.status_membership ?? 'Belum tersedia',
  };
}

export function mapSubscriptionsResponse(data = {}) {
  const members = Array.isArray(data.members)
    ? data.members.map(mapSubscriptionListItem)
    : [];

  return {
    summary: mapSubscriptionSummary(data.summary),
    members,
    pagination: {
      page: Number(data.pagination?.page) || 1,
      limit: Number(data.pagination?.limit) || 8,
      total_data: Number(data.pagination?.total_data) || 0,
      total_pages: Number(data.pagination?.total_pages) || 1,
    },
  };
}
