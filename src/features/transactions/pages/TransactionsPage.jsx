
import { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ArrowDownLeft,
  ArrowUpRight,
  ReceiptText,
  Clock3,
  Eye,
  X,
  CheckCircle2,
} from 'lucide-react';

const INITIAL_TRANSACTIONS = [
  {
    id: 1,
    kode: 'TRX-20250518-001',
    tanggal: '2025-05-18',
    deskripsi: 'Kunjungan harian Non-member (Arif Budiman)',
    kategori: 'Tiket Harian',
    jenis: 'Pemasukan',
    status: 'Lunas',
    metode: 'QRIS',
    nominal: 25000,
  },
  {
    id: 2,
    kode: 'TRX-20250518-002',
    tanggal: '2025-05-18',
    deskripsi: 'Pembelian minuman & camilan setelah latihan',
    kategori: 'Penjualan Produk',
    jenis: 'Pemasukan',
    status: 'Lunas',
    metode: 'Cash',
    nominal: 35000,
  },
  {
    id: 3,
    kode: 'TRX-20250518-003',
    tanggal: '2025-05-18',
    deskripsi: 'Kunjungan harian Non-member Gym + Treadmill',
    kategori: 'Tiket Harian',
    jenis: 'Pemasukan',
    status: 'Lunas',
    metode: 'QRIS',
    nominal: 35000,
  },
  {
    id: 4,
    kode: 'TRX-20250517-004',
    tanggal: '2025-05-17',
    deskripsi: 'Pendaftaran paket Bulanan Gym (Kevin Mahendra)',
    kategori: 'Membership',
    jenis: 'Pemasukan',
    status: 'Lunas',
    metode: 'Transfer',
    nominal: 225000,
  },
  {
    id: 5,
    kode: 'TRX-20250514-008',
    tanggal: '2025-05-14',
    deskripsi: 'Perpanjangan membership Gym + Treadmill',
    kategori: 'Membership',
    jenis: 'Pemasukan',
    status: 'Lunas',
    metode: 'QRIS',
    nominal: 300000,
  },
  {
    id: 6,
    kode: 'TRX-20250513-005',
    tanggal: '2025-05-13',
    deskripsi: 'Pembayaran tagihan listrik dan air',
    kategori: 'Operasional',
    jenis: 'Pengeluaran',
    status: 'Belum Lunas',
    metode: 'Transfer',
    nominal: 250000,
  },
  {
    id: 7,
    kode: 'TRX-20250512-006',
    tanggal: '2025-05-12',
    deskripsi: 'Pembelian perlengkapan kebersihan gym',
    kategori: 'Perlengkapan',
    jenis: 'Pengeluaran',
    status: 'Lunas',
    metode: 'Cash',
    nominal: 180000,
  },
  {
    id: 8,
    kode: 'TRX-20250511-007',
    tanggal: '2025-05-11',
    deskripsi: 'Pembelian kebutuhan pantry',
    kategori: 'Operasional',
    jenis: 'Pengeluaran',
    status: 'Lunas',
    metode: 'Cash',
    nominal: 110000,
  },
];

const formatCurrency = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value);

const formatDate = (value) => {
  if (!value) return '-';

  return new Date(`${value}T00:00:00`).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
};

function SummaryCard({ title, value, icon: Icon, variant }) {
  const styles = {
    income: 'bg-teal-50 text-teal-600',
    expense: 'bg-rose-50 text-rose-600',
    total: 'bg-slate-100 text-slate-600',
    unpaid: 'bg-amber-50 text-amber-600',
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 p-5 min-w-0">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[13px] font-medium text-slate-500">
          {title}
        </p>

        <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${styles[variant]}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <p className="text-[23px] sm:text-[25px] font-semibold text-slate-900 mt-1">
        {value}
      </p>
    </div>
  );
}

function TypeBadge({ jenis }) {
  const isIncome = jenis === 'Pemasukan';

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11.5px] font-medium whitespace-nowrap ${
      isIncome
        ? 'bg-teal-50 text-teal-700 border-teal-200'
        : 'bg-rose-50 text-rose-700 border-rose-200'
    }`}>
      {isIncome
        ? <ArrowDownLeft className="w-3.5 h-3.5" />
        : <ArrowUpRight className="w-3.5 h-3.5" />
      }
      {jenis}
    </span>
  );
}

function StatusBadge({ status }) {
  const isPaid = status === 'Lunas';

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11.5px] font-medium whitespace-nowrap ${
      isPaid
        ? 'bg-teal-50 text-teal-700 border-teal-200'
        : 'bg-amber-50 text-amber-700 border-amber-200'
    }`}>
      {isPaid
        ? <CheckCircle2 className="w-3.5 h-3.5" />
        : <Clock3 className="w-3.5 h-3.5" />
      }
      {status}
    </span>
  );
}

function TransactionModal({ transaction, onClose }) {
  if (!transaction) return null;

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/40 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="bg-white w-full max-w-lg rounded-2xl shadow-xl overflow-hidden"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex justify-between items-center px-5 py-4 border-b border-slate-100">
          <div>
            <h2 className="font-semibold text-slate-900">
              Detail Transaksi
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              {transaction.kode}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-slate-100 text-slate-500"
            aria-label="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="text-center py-4">
            <p className="text-sm text-slate-500">Total Transaksi</p>
            <p className="text-3xl font-semibold text-slate-900 mt-2">
              {formatCurrency(transaction.nominal)}
            </p>

            <div className="flex justify-center gap-2 mt-3">
              <TypeBadge jenis={transaction.jenis} />
              <StatusBadge status={transaction.status} />
            </div>
          </div>

          {[
            ['Deskripsi', transaction.deskripsi],
            ['Kategori', transaction.kategori],
            ['Tanggal', formatDate(transaction.tanggal)],
            ['Metode Pembayaran', transaction.metode],
            ['Kode Transaksi', transaction.kode],
          ].map(([label, value]) => (
            <div
              key={label}
              className="flex justify-between gap-4 border-b border-slate-100 pb-3 text-sm"
            >
              <span className="text-slate-500">{label}</span>
              <span className="font-medium text-slate-800 text-right">
                {value}
              </span>
            </div>
          ))}
        </div>

        <div className="px-5 py-4 bg-slate-50 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-zinc-900 text-white text-sm font-medium"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}

function TransactionsPage() {
  const [transactions] = useState(INITIAL_TRANSACTIONS);

  const [jenisFilter, setJenisFilter] = useState('Semua Jenis');
  const [statusFilter, setStatusFilter] = useState('Semua Status');
  const [tanggalMulai, setTanggalMulai] = useState('');
  const [tanggalAkhir, setTanggalAkhir] = useState('');
  const [search, setSearch] = useState('');

  const [currentPage, setCurrentPage] = useState(1);
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  const pageSize = 8;

  // Financial summary.
  const summary = useMemo(() => ({
    income: transactions
      .filter((item) => item.jenis === 'Pemasukan')
      .reduce((total, item) => total + item.nominal, 0),

    expense: transactions
      .filter((item) => item.jenis === 'Pengeluaran')
      .reduce((total, item) => total + item.nominal, 0),

    total: transactions.length,

    unpaid: transactions.filter(
      (item) => item.status === 'Belum Lunas'
    ).length,
  }), [transactions]);

  // Filter dan pencarian.
  const filteredTransactions = useMemo(() => {
    return transactions.filter((item) => {
      if (
        jenisFilter !== 'Semua Jenis' &&
        item.jenis !== jenisFilter
      ) return false;

      if (
        statusFilter !== 'Semua Status' &&
        item.status !== statusFilter
      ) return false;

      if (tanggalMulai && item.tanggal < tanggalMulai) {
        return false;
      }

      if (tanggalAkhir && item.tanggal > tanggalAkhir) {
        return false;
      }

      if (search.trim()) {
        const keyword = search.trim().toLowerCase();

        const searchable = [
          item.kode,
          item.deskripsi,
          item.kategori,
        ].join(' ').toLowerCase();

        if (!searchable.includes(keyword)) return false;
      }

      return true;
    }).sort((a, b) => b.tanggal.localeCompare(a.tanggal));
  }, [
    transactions,
    jenisFilter,
    statusFilter,
    tanggalMulai,
    tanggalAkhir,
    search,
  ]);

  // Pagination.
  const totalPages = Math.max(
    1,
    Math.ceil(filteredTransactions.length / pageSize)
  );

  const safePage = Math.min(currentPage, totalPages);

  const paginatedTransactions = filteredTransactions.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const resetFilters = () => {
    setJenisFilter('Semua Jenis');
    setStatusFilter('Semua Status');
    setTanggalMulai('');
    setTanggalAkhir('');
    setSearch('');
    setCurrentPage(1);
  };

  const handleFilterChange = (setter, value) => {
    setter(value);
    setCurrentPage(1);
  };

  const inputClass =
    'h-9 w-full px-3 rounded-lg border border-slate-200 bg-white text-[12px] text-slate-700 outline-none focus:border-zinc-800';

  return (
    <div className="space-y-5 min-w-0 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] lg:text-[26px] font-semibold text-slate-900 tracking-tight">
            Transaksi
          </h1>

          <p className="text-[13.5px] text-slate-500 mt-0.5">
            Catat dan kelola aktivitas pemasukan serta pengeluaran Summit Gym.
          </p>
        </div>

        <button
          type="button"
          className="w-full sm:w-auto px-4 py-2.5 rounded-lg bg-[#18181B] hover:bg-zinc-800 text-white font-medium text-[13px] flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Catat Transaksi
        </button>
      </div>

      {/* Financial Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <SummaryCard
          title="Total Pemasukan"
          value={formatCurrency(summary.income)}
          icon={ArrowDownLeft}
          variant="income"
        />

        <SummaryCard
          title="Total Pengeluaran"
          value={formatCurrency(summary.expense)}
          icon={ArrowUpRight}
          variant="expense"
        />

        <SummaryCard
          title="Jumlah Transaksi"
          value={summary.total.toLocaleString('id-ID')}
          icon={ReceiptText}
          variant="total"
        />

        <SummaryCard
          title="Belum Lunas"
          value={summary.unpaid.toLocaleString('id-ID')}
          icon={Clock3}
          variant="unpaid"
        />
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-[140px_150px_minmax(280px,1fr)_minmax(260px,1fr)] gap-2">
        <select
          value={jenisFilter}
          onChange={(e) => handleFilterChange(setJenisFilter, e.target.value)}
          className={inputClass}
          aria-label="Filter jenis transaksi"
        >
          <option>Semua Jenis</option>
          <option>Pemasukan</option>
          <option>Pengeluaran</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => handleFilterChange(setStatusFilter, e.target.value)}
          className={inputClass}
          aria-label="Filter status pembayaran"
        >
          <option>Semua Status</option>
          <option>Belum Lunas</option>
          <option>Lunas</option>
        </select>

        <div className="h-9 flex items-center gap-2 px-2.5 rounded-lg border border-slate-200 bg-white min-w-0">
          <CalendarDays className="w-4 h-4 shrink-0 text-slate-400" />

          <input
            type="date"
            value={tanggalMulai}
            onChange={(e) => handleFilterChange(setTanggalMulai, e.target.value)}
            className="w-full min-w-0 text-[11.5px] text-slate-600 bg-transparent outline-none"
            aria-label="Tanggal mulai"
          />

          <span className="text-slate-300">–</span>

          <input
            type="date"
            value={tanggalAkhir}
            min={tanggalMulai || undefined}
            onChange={(e) => handleFilterChange(setTanggalAkhir, e.target.value)}
            className="w-full min-w-0 text-[11.5px] text-slate-600 bg-transparent outline-none"
            aria-label="Tanggal akhir"
          />
        </div>

        <div className="relative h-9 min-w-0">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />

          <input
            type="text"
            value={search}
            onChange={(e) => handleFilterChange(setSearch, e.target.value)}
            placeholder="Cari deskripsi atau kategori..."
            className="w-full h-full pl-9 pr-9 rounded-lg border border-slate-200 bg-white text-[12px] text-slate-700 placeholder:text-slate-400 outline-none focus:border-zinc-800"
          />

          {search && (
            <button
              type="button"
              onClick={() => handleFilterChange(setSearch, '')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              aria-label="Hapus pencarian"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Transaction Table */}
      <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden min-w-0">
        {paginatedTransactions.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="mx-auto w-11 h-11 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
              <ReceiptText className="w-5 h-5" />
            </div>

            <h3 className="text-[15px] font-semibold text-slate-900">
              Transaksi Tidak Ditemukan
            </h3>

            <p className="text-sm text-slate-500">
              Tidak ada transaksi yang sesuai dengan filter.
            </p>

            <button
              type="button"
              onClick={resetFilters}
              className="px-3.5 py-2 rounded-lg border border-slate-200 text-sm hover:bg-slate-50"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200/80 bg-slate-50/60 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    <th className="py-3.5 px-5">Tanggal</th>
                    <th className="py-3.5 px-4">Deskripsi & Kategori</th>
                    <th className="py-3.5 px-4">Jenis</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Nominal</th>
                    <th className="py-3.5 px-5 text-center">Aksi</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100 text-[12.5px]">
                  {paginatedTransactions.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      <td className="py-4 px-5 whitespace-nowrap">
                        <p className="font-medium text-slate-800">
                          {formatDate(item.tanggal)}
                        </p>

                        <p className="text-[10.5px] text-slate-400 font-mono mt-1">
                          {item.kode}
                        </p>
                      </td>

                      <td className="py-4 px-4 max-w-[340px]">
                        <p className="font-medium text-slate-800 truncate">
                          {item.deskripsi}
                        </p>

                        <p className="text-[11.5px] text-slate-400 mt-1">
                          {item.kategori} · {item.metode}
                        </p>
                      </td>

                      <td className="py-4 px-4">
                        <TypeBadge jenis={item.jenis} />
                      </td>

                      <td className="py-4 px-4">
                        <StatusBadge status={item.status} />
                      </td>

                      <td className={`py-4 px-4 font-semibold whitespace-nowrap ${
                        item.jenis === 'Pemasukan'
                          ? 'text-slate-800'
                          : 'text-rose-700'
                      }`}>
                        {item.jenis === 'Pengeluaran' ? '- ' : ''}
                        {formatCurrency(item.nominal)}
                      </td>

                      <td className="py-4 px-5 text-center">
                        <button
                          type="button"
                          onClick={() => setSelectedTransaction(item)}
                          className="inline-flex p-2 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100"
                          title="Lihat detail transaksi"
                          aria-label={`Detail ${item.kode}`}
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="px-4 sm:px-5 py-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-[12px] text-slate-500">
              <span>
                {filteredTransactions.length > 0
                  ? `${(safePage - 1) * pageSize + 1}–${Math.min(
                      safePage * pageSize,
                      filteredTransactions.length
                    )} dari ${filteredTransactions.length} transaksi`
                  : '0 transaksi'}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                  className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40"
                  aria-label="Halaman sebelumnya"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <span className="font-medium text-slate-700">
                  {safePage} / {totalPages}
                </span>

                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                  className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40"
                  aria-label="Halaman berikutnya"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Transaction Detail Modal */}
      {selectedTransaction && (
        <TransactionModal
          transaction={selectedTransaction}
          onClose={() => setSelectedTransaction(null)}
        />
      )}
    </div>
  );
}

export default TransactionsPage;
