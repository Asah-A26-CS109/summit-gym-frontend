
import { apiRequest } from '../../../services/apiClient';

// GET: Mengambil seluruh produk dan informasi stok.
export async function getProducts(accessToken) {
  const response = await apiRequest('/products', {
    method: 'GET',
    accessToken,
  });

  return response.data?.products ?? [];
}
