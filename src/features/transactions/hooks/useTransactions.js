
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import { useAuth } from '../../authentication/hooks/useAuth';

import {
  getTransactions,
  getTransactionCategories,
  createIncomeTransaction,
  createExpenseTransaction,
  markTransactionAsPaid,
} from '../api/transactionApi';

import { getProducts } from '../../products/api/productApi';
import { getVisits } from '../../attendance/api/attendanceApi';

import {
  mapTransactionListItem,
  mapTransactionSummary,
  mapProductListItem,
  mapAttendanceListItem,
  mapTransactionCategory,
} from '../utils/transactionMapper';

const EMPTY_SUMMARY = {
  income: 0,
  expense: 0,
  total: 0,
  unpaid: 0,
};

const INITIAL_PAGINATION = {
  page: 1,
  limit: 8,
  total_data: 0,
  total_pages: 1,
};

const INITIAL_ATTENDANCE_PAGINATION = {
  page: 1,
  limit: 8,
  total_data: 0,
  total_pages: 1,
};

export function useTransactions({
  page = 1,
  jenis = 'Semua Jenis',
  status = 'Semua Status',
  tanggalMulai = '',
  tanggalAkhir = '',
  search = '',
} = {}) {
  const { accessToken } = useAuth();

  // Data transaksi.
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState(EMPTY_SUMMARY);
  const [pagination, setPagination] = useState(
    INITIAL_PAGINATION
  );

  // Data pendukung form.
  const [products, setProducts] = useState([]);
  const [attendance, setAttendance] = useState([]);

const [attendancePagination, setAttendancePagination] =
  useState(INITIAL_ATTENDANCE_PAGINATION);

const [attendanceSearchQuery, setAttendanceSearchQuery] =
  useState('');

const [attendanceSearchLoading, setAttendanceSearchLoading] =
  useState(false);

const [attendanceLoadMoreLoading, setAttendanceLoadMoreLoading] =
  useState(false);

const [attendanceError, setAttendanceError] = useState('');

const attendanceRequestId = useRef(0);
const transactionRequestId = useRef(0);
const [categories, setCategories] = useState([]);

  // Loading state.
  const [isLoading, setIsLoading] = useState(false);
  const [referenceLoading, setReferenceLoading] =
    useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Error state.
  const [error, setError] = useState('');
  const [referenceError, setReferenceError] = useState('');
  const [actionError, setActionError] = useState('');

  // Mengambil daftar transaksi dan summary.
const loadTransactions = useCallback(async () => {
  if (!accessToken) return;

  const requestId = ++transactionRequestId.current;

  setIsLoading(true);
  setError('');

  try {
    const data = await getTransactions(accessToken, {
      page,
      jenis,
      status,
      tanggalMulai,
      tanggalAkhir,
      search,
    });

    // Abaikan response dari request yang lebih lama.
    if (requestId !== transactionRequestId.current) return;

    const transactionList = Array.isArray(data?.transactions)
      ? data.transactions.map(mapTransactionListItem)
      : [];

    setTransactions(transactionList);
    setSummary(mapTransactionSummary(data?.summary));

    setPagination({
      page: Number(data?.pagination?.page) || 1,
      limit: Number(data?.pagination?.limit) || 8,
      total_data: Number(data?.pagination?.total_data) || 0,
      total_pages: Math.max(
        1,
        Number(data?.pagination?.total_pages) || 1
      ),
    });
  } catch (err) {
    // Jangan timpa state dengan error dari request lama.
    if (requestId !== transactionRequestId.current) return;

    setTransactions([]);
    setSummary(EMPTY_SUMMARY);
    setPagination(INITIAL_PAGINATION);

    setError(
      err.message || 'Gagal mengambil data transaksi.'
    );
  } finally {
    // Loading hanya diubah oleh request terbaru.
    if (requestId === transactionRequestId.current) {
      setIsLoading(false);
    }
  }
}, [
  accessToken,
  page,
  jenis,
  status,
  tanggalMulai,
  tanggalAkhir,
  search,
]);

  // Mengambil produk, kunjungan, dan kategori untuk form.
  const loadReferenceData = useCallback(async () => {
    if (!accessToken) return;

    setReferenceLoading(true);
    setReferenceError('');

    const results = await Promise.allSettled([
      getProducts(accessToken),
      getVisits(accessToken, { page: 1 }),
      getTransactionCategories(accessToken),
    ]);

    const errors = [];

    // Produk.
    if (results[0].status === 'fulfilled') {
      const productList = results[0].value;

      setProducts(
        Array.isArray(productList)
          ? productList.map(mapProductListItem)
          : []
      );
    } else {
      setProducts([]);
      errors.push(
        results[0].reason?.message || 'Gagal mengambil data produk.'
      );
    }

    // Kunjungan.
if (results[1].status === 'fulfilled') {
  const visitResult = results[1].value;
  const visitList = Array.isArray(visitResult?.visits)
    ? visitResult.visits
    : [];

  setAttendance(
    visitList.map(mapAttendanceListItem)
  );

  setAttendancePagination({
    page: Number(visitResult?.pagination?.page) || 1,
    limit: Number(visitResult?.pagination?.limit) || 8,
    total_data: Number(visitResult?.pagination?.total_data) || 0,
    total_pages: Math.max(
      1,
      Number(visitResult?.pagination?.total_pages) || 1
    ),
  });

  setAttendanceError('');
} else {
  setAttendance([]);
  setAttendancePagination(INITIAL_ATTENDANCE_PAGINATION);

  errors.push(
    results[1].reason?.message || 'Gagal mengambil data kunjungan.'
  );
}

    // Kategori transaksi.
    if (results[2].status === 'fulfilled') {
      const categoryList = results[2].value;

      setCategories(
        Array.isArray(categoryList)
          ? categoryList.map(mapTransactionCategory)
          : []
      );
    } else {
      setCategories([]);
      errors.push(
        results[2].reason?.message || 'Gagal mengambil kategori transaksi.'
      );
    }

    setReferenceError(errors.join(' '));
    setReferenceLoading(false);
  }, [accessToken]);

  // Mencari kunjungan berdasarkan nama pengunjung atau nomor loker.
const searchAttendance = useCallback(async (keyword = '') => {
  if (!accessToken) return;

  const requestId = ++attendanceRequestId.current;

  setAttendanceSearchLoading(true);
  setAttendanceError('');
  setAttendanceSearchQuery(keyword);

  try {
    const result = await getVisits(accessToken, {
      page: 1,
      search: keyword,
    });

    // Abaikan response pencarian lama.
    if (requestId !== attendanceRequestId.current) return;

    const visitList = Array.isArray(result?.visits)
      ? result.visits.map(mapAttendanceListItem)
      : [];

    setAttendance(visitList);

    setAttendancePagination({
      page: Number(result?.pagination?.page) || 1,
      limit: Number(result?.pagination?.limit) || 8,
      total_data: Number(result?.pagination?.total_data) || 0,
      total_pages: Math.max(
        1,
        Number(result?.pagination?.total_pages) || 1
      ),
    });
  } catch (err) {
    if (requestId !== attendanceRequestId.current) return;

    setAttendance([]);
    setAttendanceError(
      err.message || 'Gagal mencari data pengunjung.'
    );
  } finally {
    if (requestId === attendanceRequestId.current) {
      setAttendanceSearchLoading(false);
    }
  }
}, [accessToken]);

// Mengambil halaman berikutnya dari hasil pencarian.
const loadMoreAttendance = useCallback(async () => {
  if (
    !accessToken ||
    attendanceSearchLoading ||
    attendanceLoadMoreLoading ||
    attendancePagination.page >= attendancePagination.total_pages
  ) {
    return;
  }

  const requestId = ++attendanceRequestId.current;
  const nextPage = attendancePagination.page + 1;

  setAttendanceLoadMoreLoading(true);
  setAttendanceError('');

  try {
    const result = await getVisits(accessToken, {
      page: nextPage,
      search: attendanceSearchQuery,
    });

    // Abaikan response jika pencarian sudah berubah.
    if (requestId !== attendanceRequestId.current) return;

    const nextVisits = Array.isArray(result?.visits)
      ? result.visits.map(mapAttendanceListItem)
      : [];

    setAttendance((current) => {
      const existingIds = new Set(
        current.map((visit) => visit.idKunjungan)
      );

      return [
        ...current,
        ...nextVisits.filter(
          (visit) => !existingIds.has(visit.idKunjungan)
        ),
      ];
    });

    setAttendancePagination({
      page: Number(result?.pagination?.page) || nextPage,
      limit: Number(result?.pagination?.limit) || 8,
      total_data: Number(result?.pagination?.total_data) || 0,
      total_pages: Math.max(
        1,
        Number(result?.pagination?.total_pages) || 1
      ),
    });
  } catch (err) {
    if (requestId !== attendanceRequestId.current) return;

    setAttendanceError(
      err.message || 'Gagal mengambil kunjungan berikutnya.'
    );
  } finally {
    if (requestId === attendanceRequestId.current) {
      setAttendanceLoadMoreLoading(false);
    }
  }
}, [
  accessToken,
  attendancePagination,
  attendanceSearchQuery,
  attendanceSearchLoading,
  attendanceLoadMoreLoading,
]);

  // Mengambil transaksi saat halaman atau filter berubah.
  useEffect(() => {
  let isActive = true;

  Promise.resolve().then(() => {
    if (isActive) {
      loadTransactions();
    }
  });

  return () => {
    isActive = false;
  };
}, [loadTransactions]);

  // Mengambil data pendukung saat token tersedia.
  useEffect(() => {
  let isActive = true;

  Promise.resolve().then(() => {
    if (isActive) {
      loadReferenceData();
    }
  });

  return () => {
    isActive = false;
  };
}, [loadReferenceData]);

  // Menyimpan transaksi pemasukan.
  const saveIncome = async (payload) => {
    if (!accessToken || isSaving) return false;

    setIsSaving(true);
    setActionError('');

    try {
      await createIncomeTransaction(accessToken, payload);

      await Promise.all([
        loadTransactions(),
        loadReferenceData(),
      ]);

      return true;
    } catch (err) {
      setActionError(
        err.message || 'Gagal menyimpan transaksi pemasukan.'
      );

      return false;
    } finally {
      setIsSaving(false);
    }
  };

  // Menyimpan transaksi pengeluaran.
  const saveExpense = async (payload) => {
    if (!accessToken || isSaving) return false;

    setIsSaving(true);
    setActionError('');

    try {
      await createExpenseTransaction(accessToken, payload);

      await loadTransactions();

      return true;
    } catch (err) {
      setActionError(
        err.message || 'Gagal menyimpan transaksi pengeluaran.'
      );

      return false;
    } finally {
      setIsSaving(false);
    }
  };

  // Melunasi transaksi.
  const settleTransaction = async (transactionId) => {
    if (!accessToken || isSaving) return false;

    setIsSaving(true);
    setActionError('');

    try {
      await markTransactionAsPaid(
        accessToken,
        transactionId
      );

      await loadTransactions();

      return true;
    } catch (err) {
      setActionError(
        err.message || 'Gagal memperbarui status pembayaran.'
      );

      return false;
    } finally {
      setIsSaving(false);
    }
  };

  // Menghapus pesan error tindakan.
  const clearActionError = () => {
    setActionError('');
  };

  return {
    transactions,
    summary,
    pagination,

    products,
    attendance,
    categories,

    attendancePagination,
    attendanceSearchLoading,
    attendanceLoadMoreLoading,
    attendanceError,

    isLoading,
    referenceLoading,
    isSaving,

    error,
    referenceError,
    actionError,

    loadTransactions,
    loadReferenceData,
    searchAttendance,
    loadMoreAttendance,

    saveIncome,
    saveExpense,
    settleTransaction,

    clearActionError,
  };
}
