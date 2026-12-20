import { apiRequest } from '../../../services/apiClient';

const buildProductsQuery = ({ page = 1, kategori = 'Semua', nama = '' } = {}) => {
  const params = new URLSearchParams();
  params.set('page', String(page));

  if (kategori) params.set('kategori', kategori);
  if (nama.trim()) params.set('nama', nama.trim());

  return params.toString();
};

// GET: Mengambil daftar produk, ringkasan stok, dan pagination.
export async function getProductPage(
  accessToken,
  { page = 1, kategori = 'Semua', nama = '' } = {}
) {
  const query = buildProductsQuery({ page, kategori, nama });
  const response = await apiRequest(`/products?${query}`, {
    method: 'GET',
    accessToken,
  });

  return response.data ?? {
    summary: {
      total_produk: 0,
      total_stok: 0,
      jumlah_kategori: 0,
    },
    products: [],
    pagination: {
      page: 1,
      limit: 8,
      total_data: 0,
      total_pages: 1,
    },
  };
}

// GET: Mengambil produk untuk kebutuhan modul lain (misalnya transaksi).
// Return tetap berupa array agar kompatibel dengan pemanggil yang sudah ada.
export async function getProducts(accessToken) {
  const data = await getProductPage(accessToken, { page: 1 });
  return data.products ?? [];
}

// POST: Menambahkan produk baru.
export async function createProduct(accessToken, payload) {
  const response = await apiRequest('/products', {
    method: 'POST',
    accessToken,
    body: payload,
  });

  return response.data;
}

// PATCH: Memperbarui data produk.
export async function updateProduct(accessToken, productId, payload) {
  const response = await apiRequest(`/products/${productId}`, {
    method: 'PATCH',
    accessToken,
    body: payload,
  });

  return response.data;
}

// DELETE: Menghapus produk.
export async function deleteProduct(accessToken, productId) {
  const response = await apiRequest(`/products/${productId}`, {
    method: 'DELETE',
    accessToken,
  });

  return response.data;
}
