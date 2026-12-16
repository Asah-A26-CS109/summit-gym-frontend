
import { apiRequest } from '../../../services/apiClient';

// GET: Mengambil data kunjungan untuk referensi transaksi.
// GET: Mengambil daftar kunjungan dengan pencarian dan pagination.
export async function getVisits(
  accessToken,
  { page = 1, search = '' } = {}
) {
  const params = new URLSearchParams();

  params.set('page', String(page));

  if (search.trim()) {
    params.set('search', search.trim());
  }

  const response = await apiRequest(
    `/visits?${params.toString()}`,
    {
      method: 'GET',
      accessToken,
    }
  );

  return {
    visits: response.data?.visits ?? [],
    pagination: response.data?.pagination ?? {
      page,
      limit: 8,
      total_data: 0,
      total_pages: 1,
    },
  };
}
