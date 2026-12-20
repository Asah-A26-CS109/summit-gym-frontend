
import { apiRequest } from '../../../services/apiClient';

// GET: Mengambil daftar transaksi, summary, dan pagination.
export async function getTransactions(
  accessToken,
  {
    page = 1,
    jenis = '',
    status = '',
    tanggalMulai = '',
    tanggalAkhir = '',
    search = '',
  } = {}
) {
  const params = new URLSearchParams();

  params.set('page', String(page));

  if (jenis && jenis !== 'Semua Jenis') {
    params.set('jenis', jenis);
  }

  if (status && status !== 'Semua Status') {
    params.set(
      'status_pembayaran',
      status === 'Belum Lunas' ? 'Belum_Bayar' : status
    );
  }

  if (tanggalMulai) {
    params.set('tanggal_mulai', tanggalMulai);
  }

  if (tanggalAkhir) {
    params.set('tanggal_akhir', tanggalAkhir);
  }

  if (search.trim()) {
    params.set('search', search.trim());
  }

  const response = await apiRequest(
    `/transactions?${params.toString()}`,
    {
      method: 'GET',
      accessToken,
    }
  );

  return response.data;
}

// GET: Mengambil kategori pemasukan atau pengeluaran.
export async function getTransactionCategories(
  accessToken,
  jenis = ''
) {
  const params = new URLSearchParams();

  if (jenis) {
    params.set('jenis', jenis);
  }

  const query = params.toString();
  const endpoint = query
    ? `/transactions/categories?${query}`
    : '/transactions/categories';

  const response = await apiRequest(endpoint, {
    method: 'GET',
    accessToken,
  });

  return response.data ?? [];
}

// POST: Menyimpan transaksi pemasukan penjualan produk.
export async function createIncomeTransaction(
  accessToken,
  payload
) {
  const response = await apiRequest('/transactions/income', {
    method: 'POST',
    accessToken,
    body: payload,
  });

  return response.data;
}

// POST: Menyimpan transaksi pengeluaran.
export async function createExpenseTransaction(
  accessToken,
  payload
) {
  const response = await apiRequest('/transactions/expense', {
    method: 'POST',
    accessToken,
    body: payload,
  });

  return response.data;
}

// PATCH: Mengubah status pembayaran menjadi Lunas.
export async function markTransactionAsPaid(
  accessToken,
  transactionId
) {
  const response = await apiRequest(
    `/transactions/${transactionId}/payment-status`,
    {
      method: 'PATCH',
      accessToken,
    }
  );

  return response.data;
}
