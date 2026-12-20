
import { apiRequest } from '../../../services/apiClient';

// GET: Mengambil daftar kehadiran, summary, filter, dan pagination.
export async function getVisits(
  accessToken,
  {
    page = 1,
    search = '',
    filter = '',
    tanggalMulai = '',
    tanggalAkhir = '',
  } = {}
) {
  const params = new URLSearchParams();

  params.set('page', String(page));

  if (search?.trim()) {
    params.set('search', search.trim());
  }

  if (filter && filter !== 'Semua') {
    params.set('filter', filter);
  }

  if (tanggalMulai) {
    params.set('tanggal_mulai', tanggalMulai);
  }

  if (tanggalAkhir) {
    params.set('tanggal_akhir', tanggalAkhir);
  }

  const response = await apiRequest(
    `/visits?${params.toString()}`,
    {
      method: 'GET',
      accessToken,
    }
  );

  const data = response.data ?? {};

  return {
    summary: {
      kunjungan_hari_ini: Number(
        data.summary?.kunjungan_hari_ini ?? 0
      ),
      member: Number(data.summary?.member ?? 0),
      non_member: Number(data.summary?.non_member ?? 0),
      sedang_berkunjung: Number(
        data.summary?.sedang_berkunjung ?? 0
      ),
    },

    visits: Array.isArray(data.visits)
      ? data.visits
      : [],

    pagination: {
      page: Number(data.pagination?.page) || Number(page) || 1,
      limit: Number(data.pagination?.limit) || 8,
      total_data: Number(data.pagination?.total_data) || 0,
      total_pages: Math.max(
        1,
        Number(data.pagination?.total_pages) || 1
      ),
    },
  };
}


// POST: Check-in Member
export async function checkInMember(accessToken, payload) {
  const response = await apiRequest('/visits/member', {
    method: 'POST',
    accessToken,
    body: payload,
  });

  return response.data;
}


// GET: Mencari pengunjung Non-member yang pernah terdaftar.
export async function getNonMemberVisitors(
  accessToken,
  search = ''
) {
  const params = new URLSearchParams();

  if (search.trim()) {
    params.set('search', search.trim());
  }

  const queryString = params.toString();
  const endpoint = queryString
    ? `/visits/non-members?${queryString}`
    : '/visits/non-members';

  const response = await apiRequest(endpoint, {
    method: 'GET',
    accessToken,
  });

  return Array.isArray(response.data)
    ? response.data
    : [];
}

// POST: Check-in Non-member sekaligus membuat transaksi.
export async function checkInNonMember(accessToken, payload) {
  const response = await apiRequest('/visits/non-member', {
    method: 'POST',
    accessToken,
    body: payload,
  });

  return response.data;
}

// PATCH: Check-out pengunjung
export async function checkOutVisit(accessToken, idKunjungan) {
  const response = await apiRequest(
    `/visits/${idKunjungan}/check-out`,
    {
      method: 'PATCH',
      accessToken,
    }
  );

  return response.data;
}