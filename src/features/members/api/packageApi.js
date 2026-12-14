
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

export async function createPackage(accessToken, payload) {
  const response = await apiRequest('/packages', {
    method: 'POST',
    accessToken,
    body: payload,
  });

  return response.data;
}

export async function updatePackage(
  accessToken,
  idPaket,
  payload
) {
  const response = await apiRequest(`/packages/${idPaket}`, {
    method: 'PATCH',
    accessToken,
    body: payload,
  });

  return response.data;
}

export async function deletePackage(accessToken, idPaket) {
  const response = await apiRequest(`/packages/${idPaket}`, {
    method: 'DELETE',
    accessToken,
  });

  return response.data;
}
