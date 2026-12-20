
function mapGender(gender) {
  if (gender === 'Laki-Laki') return 'Laki-laki';
  if (gender === 'Wanita') return 'Perempuan';

  return '';
}

function mapRiskLevel(risk) {
  if (!risk) return null;

  const normalized = String(risk).trim().toLowerCase();

  if (normalized === 'rendah' || normalized === 'low') return 'Rendah';
  if (normalized === 'sedang' || normalized === 'medium') return 'Sedang';
  if (normalized === 'tinggi' || normalized === 'high') return 'Tinggi';

  return String(risk).trim();
}

function normalizePackageName(name = '') {
  return String(name).replace(/\s+/g, '').toLowerCase();
}

// Mapping response GET /members.
export function mapMemberListItem(apiMember) {
  return {
    id: apiMember.nomor_kartu ?? `MBR-${apiMember.id_membership}`,
    idMembership: apiMember.id_membership,
    idRiwayatMembership: apiMember.id_riwayat ?? null,
    nomorKartu: apiMember.nomor_kartu ?? '-',

    nama: apiMember.nama ?? '-',
    telepon: apiMember.no_telp ?? '',
    alamat: '',
    gender: mapGender(apiMember.jenis_kelamin),

    paket: apiMember.nama_paket ?? '-',
    tanggalMulai: apiMember.tanggal_mulai ?? '',
    tanggalBerakhir: apiMember.tanggal_akhir ?? '',
    status: apiMember.status_membership ?? 'Belum tersedia',

    risikoAI: mapRiskLevel(apiMember.risiko_ai),
  };
}

// Mapping response GET /members/:id.
export function mapMemberDetail(apiMember) {
  const rawHistory = Array.isArray(apiMember.riwayat_membership)
    ? apiMember.riwayat_membership
    : [];

  const riwayatMembership = rawHistory
    .map((history) => ({
      idRiwayat: history.id_riwayat,
      paket: history.nama_paket ?? '-',
      tanggalMulai: history.tanggal_mulai ?? '',
      tanggalBerakhir: history.tanggal_akhir ?? '',
      status: history.status_membership ?? 'Belum tersedia',
    }))
    .sort((a, b) =>
      (b.tanggalMulai || '').localeCompare(a.tanggalMulai || '')
    );

  const latestHistory = riwayatMembership[0] ?? null;

  const riwayatKunjungan = (
    Array.isArray(apiMember.riwayat_kunjungan)
      ? apiMember.riwayat_kunjungan
      : []
  ).map((visit) => ({
    tanggalKunjungan: visit.tanggal_kunjungan ?? '',
    waktuCheckIn: visit.waktu_check_in ?? '',
    waktuCheckOut: visit.waktu_check_out ?? '',
    nomorLoker: visit.nomor_loker ?? '-',
  }));

  return {
    id: apiMember.nomor_kartu ?? `MBR-${apiMember.id_membership}`,
    idMembership: apiMember.id_membership,
    idRiwayatMembership: latestHistory?.idRiwayat ?? null,
    nomorKartu: apiMember.nomor_kartu ?? '-',

    nama: apiMember.nama_pengunjung ?? '-',
    gender: mapGender(apiMember.jenis_kelamin),
    telepon: apiMember.no_telp ?? '',
    alamat: apiMember.alamat_pengunjung ?? '',

    paket: latestHistory?.paket ?? '-',
    tanggalMulai: latestHistory?.tanggalMulai ?? '',
    tanggalBerakhir: latestHistory?.tanggalBerakhir ?? '',
    status: latestHistory?.status ?? 'Belum tersedia',

    riwayatMembership,
    riwayatKunjungan,

    risikoAI: mapRiskLevel(apiMember.risiko_ai),
  };
}

// Mapping form ke payload POST /members.
export function mapMemberCreatePayload(form) {
  const membershipPayload = {
    id_paket: Number(form.idPaket),
    tanggal_mulai: form.tanggalMulai,

    metode_pembayaran: form.payment.metodePembayaran,
    status_pembayaran: form.payment.statusPembayaran,
  };

  // Existing visitor: gunakan ID pengunjung yang sudah tersimpan.
  // Jangan mengirim ulang biodata karena backend melarangnya.
  if (
    form.idPengunjung !== undefined &&
    form.idPengunjung !== null
  ) {
    return {
      id_pengunjung: Number(form.idPengunjung),
      ...membershipPayload,
    };
  }

  // New visitor: kirim biodata untuk dibuat oleh backend.
  return {
    nama_pengunjung: form.nama.trim(),
    no_telp: form.telepon.trim(),
    jenis_kelamin: form.gender,
    alamat_pengunjung: form.alamat.trim(),

    ...membershipPayload,
  };
}

// Mapping form ke payload PATCH /members/:id.
export function mapMemberUpdatePayload(form) {
  return {
    nama_pengunjung: form.nama.trim(),
    no_telp: form.telepon.trim(),
    jenis_kelamin: form.gender,
    alamat_pengunjung: form.alamat.trim(),
    tanggal_mulai: form.tanggalMulai,
  };
}

// Mapping response GET /members/:id/visits.
export function mapMemberVisitListItem(item) {
  return {
    idKunjungan: item.id_kunjungan,
    tanggalKunjungan: item.tanggal_kunjungan ?? '',
    waktuCheckIn: item.waktu_check_in ?? '',
    waktuCheckOut: item.waktu_check_out ?? '',
    nomorLoker: item.nomor_loker ?? '-',
  };
}

// Mapping response GET /members/:id/subscriptions.
export function mapMemberSubscriptionListItem(item) {
  return {
    idRiwayat: item.id_riwayat,
    paket: item.nama_paket ?? '-',
    tanggalMulai: item.tanggal_mulai ?? '',
    tanggalBerakhir: item.tanggal_akhir ?? '',
    status: item.status_membership ?? 'Belum tersedia',
  };
}

// Mencocokkan nama paket dengan ID paket dari API.
export function findPackageIdByName(packageName, packages = []) {
  const normalizedName = normalizePackageName(packageName);

  const matchedPackage = packages.find(
    (item) =>
      normalizePackageName(item.nama_paket) === normalizedName
  );

  return matchedPackage?.id_paket ?? null;
}
