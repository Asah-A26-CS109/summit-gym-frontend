
import { apiRequest } from '../../../services/apiClient';

// GET: Mengambil seluruh daftar paket membership
export async function getPackages(
  accessToken,
  { satuan_durasi } = {}
) {
  const params = new URLSearchParams();

  if (satuan_durasi) {
    params.set('satuan_durasi', satuan_durasi);
  }

  const queryString = params.toString();
  const endpoint = queryString
    ? `/packages?${queryString}`
    : '/packages';

  const response = await apiRequest(endpoint, {
    method: 'GET',
    accessToken,
  });

  return response.data ?? [];
}
