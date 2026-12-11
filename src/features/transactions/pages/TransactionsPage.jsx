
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
  ShoppingBag,
  Trash2,
  AlertCircle,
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

const INCOME_CATEGORIES = [
  'Membership',
  'Tiket Harian',
  'Penjualan Produk',
];

const EXPENSE_CATEGORIES = [
  'Pembelian Stok',
  'Operasional',
  'Perawatan Alat',
];

const PAYMENT_METHODS = [
  'Cash',
  'Transfer',
  'QRIS',
];

const INITIAL_PRODUCTS = [
  {
    idProduk: 'PRD-001',
    namaProduk: 'Air Mineral 600ml',
    harga: 5000,
    stok: 48,
  },
  {
    idProduk: 'PRD-002',
    namaProduk: 'Pocari Sweat 500ml',
    harga: 10000,
    stok: 32,
  },
  {
    idProduk: 'PRD-003',
    namaProduk: 'Minuman Isotonik Dingin 350ml',
    harga: 8000,
    stok: 24,
  },
  {
    idProduk: 'PRD-004',
    namaProduk: 'Susu Tinggi Protein Siap Minum 250ml',
    harga: 18000,
    stok: 19,
  },
  {
    idProduk: 'PRD-005',
    namaProduk: 'Protein Energy Bar Cokelat 45g',
    harga: 15000,
    stok: 22,
  },
  {
    idProduk: 'PRD-006',
    namaProduk: 'Oat Bar Kacang Almond 40g',
    harga: 12000,
    stok: 14,
  },
  {
    idProduk: 'PRD-007',
    namaProduk: 'Pisang Cavendish Cup (Isi 2)',
    harga: 10000,
    stok: 9,
  },
];

const MOCK_MEMBERS = [
  {
    idMembership: 'MSH-2025-101',
    nama: 'Rizky Pratama Wijaya',
  },
  {
    idMembership: 'MSH-2025-102',
    nama: 'Nadia Kusuma Wardhani',
  },
  {
    idMembership: 'MSH-2025-103',
    nama: 'Dimas Arya Saputra',
  },
];

const MOCK_ATTENDANCE = [
  {
    idKunjungan: 'KNJ-250518-01',
    namaPengunjung: 'Nadia Kusuma Wardhani',
  },
  {
    idKunjungan: 'KNJ-250518-02',
    namaPengunjung: 'Fajar Ramadhan Putra',
  },
  {
    idKunjungan: 'KNJ-250518-03',
    namaPengunjung: 'Arif Budiman',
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
        aria-labelledby="detail-transaction-title"
        className="bg-white w-full max-w-xl rounded-2xl shadow-xl max-h-[90vh] overflow-y-auto"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-center px-5 py-4 border-b border-slate-100">
          <div>
            <h2
              id="detail-transaction-title"
              className="font-semibold text-slate-900"
            >
              Rincian Transaksi
            </h2>

            <p className="text-xs text-slate-400 mt-1">
              {transaction.kode}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-slate-100 text-slate-500"
            aria-label="Tutup detail"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Summary */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div>
              <p className="text-xs text-slate-500">
                Total Nominal
              </p>

              <p className="text-2xl font-semibold text-slate-900 mt-1">
                {formatCurrency(transaction.nominal)}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <TypeBadge jenis={transaction.jenis} />
              <StatusBadge status={transaction.status} />
            </div>
          </div>

          {/* Informasi transaksi */}
          <div className="space-y-3 text-[13px]">
            {[
              ['Tanggal', formatDate(transaction.tanggal)],
              ['Kategori', transaction.kategori],
              ['Metode Pembayaran', transaction.metode],
              ['Kode Transaksi', transaction.kode],
              ['Deskripsi', transaction.deskripsi],
            ].map(([label, value]) => (
              <div
                key={label}
                className="flex justify-between gap-4 border-b border-slate-100 pb-3"
              >
                <span className="text-slate-500 shrink-0">
                  {label}
                </span>

                <span className="font-medium text-slate-800 text-right break-words">
                  {value || '-'}
                </span>
              </div>
            ))}
          </div>

          {/* Detail item produk */}
          {transaction.detailProduk?.length > 0 && (
            <div className="pt-3 border-t border-slate-200">
              <h3 className="text-[13px] font-semibold text-slate-800 mb-3">
                Detail Item Produk
              </h3>

              <div className="rounded-lg border border-slate-200 overflow-x-auto">
                <table className="w-full min-w-[420px] text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500">
                    <tr>
                      <th className="py-3 px-3">Produk</th>
                      <th className="py-3 px-2 text-center">Jml</th>
                      <th className="py-3 px-2 text-right">Harga</th>
                      <th className="py-3 px-3 text-right">Subtotal</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {transaction.detailProduk.map((item, index) => (
                      <tr key={`${item.idProduk}-${index}`}>
                        <td className="py-3 px-3 font-medium text-slate-800">
                          {item.namaProduk}
                        </td>

                        <td className="py-3 px-2 text-center">
                          {item.jumlah}
                        </td>

                        <td className="py-3 px-2 text-right whitespace-nowrap">
                          {formatCurrency(item.hargaSatuan)}
                        </td>

                        <td className="py-3 px-3 text-right font-semibold text-slate-900 whitespace-nowrap">
                          {formatCurrency(item.subtotal)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Referensi terkait */}
          <div className="pt-3 border-t border-slate-200 space-y-3 text-[13px]">
            <h3 className="font-semibold text-slate-800">
              Referensi Terkait
            </h3>

            <div className="flex justify-between gap-4">
              <span className="text-slate-500">
                ID Membership
              </span>

              <span className="font-medium text-slate-800 text-right">
                {transaction.idMembershipRef || 'Tidak terkait'}
              </span>
            </div>

            <div className="flex justify-between gap-4">
              <span className="text-slate-500">
                ID Kunjungan
              </span>

              <span className="font-medium text-slate-800 text-right">
                {transaction.idKunjunganRef || 'Tidak terkait'}
              </span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-4 bg-slate-50 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}

function AddTransactionModal({
  onClose,
  onSave,
  products,
  members,
  attendance,
}) {
  const [form, setForm] = useState({
    tanggal: '2025-05-18',
    jenis: 'Pemasukan',
    kategori: 'Penjualan Produk',
    deskripsi: '',
    nominalManual: '225000',
    metode: 'Cash',
    status: 'Lunas',
    idMembershipRef: '',
    idKunjunganRef: '',
  });

  const [lineItems, setLineItems] = useState([
    {
      idProduk: products[0]?.idProduk || '',
      jumlah: 1,
    },
  ]);

  const [formError, setFormError] = useState('');
  const [showCategoryHelp, setShowCategoryHelp] = useState(false);

  const categories = form.jenis === 'Pemasukan'
    ? INCOME_CATEGORIES
    : EXPENSE_CATEGORIES;

  const isProductSale =
    form.jenis === 'Pemasukan' &&
    form.kategori === 'Penjualan Produk';

  const inputClass =
    'w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-[13px] text-slate-800 outline-none focus:border-zinc-800';

  // Menghitung subtotal setiap produk.
  const computedLineItems = useMemo(() => {
    return lineItems.map((row) => {
      const product = products.find(
        (item) => item.idProduk === row.idProduk
      );

      const jumlah = Math.max(1, Number(row.jumlah) || 1);
      const hargaSatuan = product?.harga || 0;

      return {
        idProduk: product?.idProduk || '',
        namaProduk: product?.namaProduk || 'Produk',
        jumlah,
        hargaSatuan,
        subtotal: jumlah * hargaSatuan,
      };
    });
  }, [lineItems, products]);

  const totalProductSubtotal = computedLineItems.reduce(
    (total, item) => total + item.subtotal,
    0
  );

  const handleChange = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setFormError('');
  };

  // Mengubah jenis transaksi sekaligus kategorinya.
  const handleJenisChange = (jenis) => {
    setForm((current) => ({
      ...current,
      jenis,
      kategori: jenis === 'Pemasukan'
        ? INCOME_CATEGORIES[0]
        : EXPENSE_CATEGORIES[0],
      nominalManual: jenis === 'Pemasukan'
        ? '225000'
        : '100000',
    }));

    setFormError('');
  };

  // Menambah baris produk.
  const handleAddLineItem = () => {
    const availableProduct = products.find(
      (product) => product.stok > 0
    );

    if (!availableProduct) return;

    setLineItems((current) => [
      ...current,
      {
        idProduk: availableProduct.idProduk,
        jumlah: 1,
      },
    ]);
  };

  // Mengubah produk pada baris tertentu.
  const handleProductChange = (index, idProduk) => {
    const selectedProduct = products.find(
      (product) => product.idProduk === idProduk
    );

    setLineItems((current) =>
      current.map((row, i) => {
        if (i !== index) return row;

        return {
          ...row,
          idProduk,
          jumlah: Math.min(
            row.jumlah,
            selectedProduct?.stok || 1
          ),
        };
      })
    );

    setFormError('');
  };

  // Mengubah jumlah produk.
  const handleQuantityChange = (index, value) => {
    setLineItems((current) =>
      current.map((row, i) => {
        if (i !== index) return row;

        const product = products.find(
          (item) => item.idProduk === row.idProduk
        );

        const maxStock = product?.stok || 1;
        const jumlah = Math.max(
          1,
          Math.min(Number(value) || 1, maxStock)
        );

        return {
          ...row,
          jumlah,
        };
      })
    );

    setFormError('');
  };

  // Menghapus baris produk.
  const handleRemoveLineItem = (index) => {
    if (lineItems.length <= 1) return;

    setLineItems((current) =>
      current.filter((_, i) => i !== index)
    );
  };

  // Validasi dan penyimpanan.
  const handleSubmit = (event) => {
    event.preventDefault();
    setFormError('');

    if (!form.tanggal) {
      setFormError('Tanggal transaksi wajib diisi.');
      return;
    }

    if (!form.deskripsi.trim()) {
      setFormError('Deskripsi transaksi wajib diisi.');
      return;
    }

    let finalAmount = Number(form.nominalManual);

    if (isProductSale) {
      if (computedLineItems.length === 0 || totalProductSubtotal <= 0) {
        setFormError('Tambahkan minimal satu produk dengan nominal valid.');
        return;
      }

      // Validasi stok kumulatif jika produk yang sama
      // dimasukkan pada beberapa baris.
      const quantityByProduct = {};

      computedLineItems.forEach((item) => {
        quantityByProduct[item.idProduk] =
          (quantityByProduct[item.idProduk] || 0) +
          item.jumlah;
      });

      const insufficientStock = Object.entries(
        quantityByProduct
      ).find(([idProduk, jumlah]) => {
        const product = products.find(
          (item) => item.idProduk === idProduk
        );

        return !product || jumlah > product.stok;
      });

      if (insufficientStock) {
        setFormError('Jumlah produk melebihi stok yang tersedia.');
        return;
      }

      finalAmount = totalProductSubtotal;
    }

    if (!Number.isFinite(finalAmount) || finalAmount <= 0) {
      setFormError('Nominal transaksi harus lebih dari Rp0.');
      return;
    }

    onSave({
      tanggal: form.tanggal,
      jenis: form.jenis,
      kategori: form.kategori,
      deskripsi: form.deskripsi.trim(),
      nominal: finalAmount,
      metode: form.metode,
      status: form.status,
      idMembershipRef: form.idMembershipRef || undefined,
      idKunjunganRef: form.idKunjunganRef || undefined,
      detailProduk: isProductSale
        ? computedLineItems
        : undefined,
    });
  };

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/40 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="transaction-modal-title"
        className="bg-white w-full max-w-3xl rounded-2xl shadow-xl max-h-[90vh] overflow-y-auto"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div>
            <h2
              id="transaction-modal-title"
              className="font-semibold text-slate-900 text-[15px]"
            >
              Catat Transaksi Operasional
            </h2>

            <p className="text-xs text-slate-500 mt-1">
              Masukkan rincian pemasukan atau pengeluaran operasional Summit Gym.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-slate-100 text-slate-500"
            aria-label="Tutup modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">

          {/* Error */}
          {formError && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 flex items-center gap-2 text-rose-700 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {formError}
            </div>
          )}

          {/* Tanggal, Jenis, Kategori */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Tanggal Transaksi
              </label>

              <input
                required
                type="date"
                value={form.tanggal}
                onChange={(event) =>
                  handleChange('tanggal', event.target.value)
                }
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Jenis Transaksi
              </label>

              <select
                value={form.jenis}
                onChange={(event) =>
                  handleJenisChange(event.target.value)
                }
                className={inputClass}
              >
                <option value="Pemasukan">Pemasukan</option>
                <option value="Pengeluaran">Pengeluaran</option>
              </select>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-medium text-slate-600">
                  Kategori ({form.jenis})
                </label>

                <button
                  type="button"
                  onClick={() =>
                    setShowCategoryHelp((current) => !current)
                  }
                  className="text-[11px] text-slate-600 underline"
                >
                  + Edit Opsi
                </button>
              </div>

              <select
                value={form.kategori}
                onChange={(event) =>
                  handleChange('kategori', event.target.value)
                }
                className={inputClass}
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>

              {showCategoryHelp && (
                <p className="text-[10px] text-slate-500 mt-1">
                  Pengaturan kategori akan dihubungkan ke menu Pengaturan.
                </p>
              )}
            </div>
          </div>

          {/* Deskripsi */}
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">
              Deskripsi Transaksi <span className="text-rose-500">*</span>
            </label>

            <input
              required
              type="text"
              value={form.deskripsi}
              onChange={(event) =>
                handleChange('deskripsi', event.target.value)
              }
              placeholder="Contoh: Pembelian minuman isotonik / Perpanjangan membership..."
              className={inputClass}
            />
          </div>

          {/* Rincian Penjualan Produk */}
          {isProductSale ? (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-zinc-800" />

                  <span className="text-[13px] font-semibold text-slate-900">
                    Rincian Item Penjualan Produk
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleAddLineItem}
                  disabled={!products.some((product) => product.stok > 0)}
                  className="px-2.5 py-1.5 rounded-md bg-zinc-900 hover:bg-zinc-800 disabled:opacity-40 text-white text-xs font-medium flex items-center justify-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Tambah Baris Produk
                </button>
              </div>

              <div className="space-y-2">
                {lineItems.map((row, index) => {
                  const calculated = computedLineItems[index];
                  const selectedProduct = products.find(
                    (product) => product.idProduk === row.idProduk
                  );

                  return (
                    <div
                      key={index}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end bg-white p-3 rounded-lg border border-slate-200"
                    >
                      {/* Produk */}
                      <div className="sm:col-span-5 min-w-0">
                        <label className="block text-[11px] text-slate-400 mb-1">
                          Produk
                        </label>

                        <select
                          value={row.idProduk}
                          onChange={(event) =>
                            handleProductChange(index, event.target.value)
                          }
                          className="w-full px-2.5 py-2 rounded border border-slate-200 bg-white text-xs text-slate-800"
                        >
                          {products.map((product) => (
                            <option
                              key={product.idProduk}
                              value={product.idProduk}
                              disabled={product.stok <= 0}
                            >
                              {product.namaProduk} (Stok: {product.stok})
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Jumlah */}
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] text-slate-400 mb-1">
                          Jumlah Item
                        </label>

                        <input
                          type="number"
                          min="1"
                          max={selectedProduct?.stok || 1}
                          value={row.jumlah}
                          onChange={(event) =>
                            handleQuantityChange(index, event.target.value)
                          }
                          className="w-full px-2.5 py-2 rounded border border-slate-200 text-xs"
                        />
                      </div>

                      {/* Harga */}
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] text-slate-400 mb-1">
                          Harga Satuan
                        </label>

                        <div className="py-2 text-xs font-medium text-slate-600">
                          {formatCurrency(calculated?.hargaSatuan || 0)}
                        </div>
                      </div>

                      {/* Subtotal */}
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] text-slate-400 mb-1">
                          Subtotal
                        </label>

                        <div className="py-2 text-xs font-semibold text-slate-900">
                          {formatCurrency(calculated?.subtotal || 0)}
                        </div>
                      </div>

                      {/* Hapus */}
                      <div className="sm:col-span-1 flex justify-end">
                        <button
                          type="button"
                          disabled={lineItems.length <= 1}
                          onClick={() => handleRemoveLineItem(index)}
                          className="p-2 text-slate-400 hover:text-rose-600 disabled:opacity-30"
                          title="Hapus baris produk"
                          aria-label="Hapus baris produk"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Total */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-3 border-t border-slate-200">
                <span className="text-xs font-medium text-slate-600">
                  Total Nominal (Otomatis dari Subtotal Produk)
                </span>

                <span className="text-base font-semibold text-zinc-900">
                  {formatCurrency(totalProductSubtotal)}
                </span>
              </div>
            </div>
          ) : (
            /* Nominal Manual */
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Nominal Transaksi (Rp)
              </label>

              <input
                required
                type="number"
                min="1"
                value={form.nominalManual}
                onChange={(event) =>
                  handleChange('nominalManual', event.target.value)
                }
                placeholder="Contoh: 225000"
                className={`${inputClass} font-semibold`}
              />
            </div>
          )}

          {/* Metode dan Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Metode Pembayaran
              </label>

              <select
                value={form.metode}
                onChange={(event) =>
                  handleChange('metode', event.target.value)
                }
                className={inputClass}
              >
                {PAYMENT_METHODS.map((method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Status Pembayaran
              </label>

              <select
                value={form.status}
                onChange={(event) =>
                  handleChange('status', event.target.value)
                }
                className={inputClass}
              >
                <option value="Lunas">Lunas</option>
                <option value="Belum Lunas">Belum Lunas</option>
              </select>
            </div>
          </div>

          {/* Referensi Opsional */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Referensi ID Membership (Opsional)
              </label>

              <select
                value={form.idMembershipRef}
                onChange={(event) =>
                  handleChange('idMembershipRef', event.target.value)
                }
                className={inputClass}
              >
                <option value="">
                  — Tidak Terkait Membership —
                </option>

                {members.map((member) => (
                  <option
                    key={member.idMembership}
                    value={member.idMembership}
                  >
                    {member.idMembership} ({member.nama})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Referensi ID Kunjungan (Opsional)
              </label>

              <select
                value={form.idKunjunganRef}
                onChange={(event) =>
                  handleChange('idKunjunganRef', event.target.value)
                }
                className={inputClass}
              >
                <option value="">
                  — Tidak Terkait Kunjungan —
                </option>

                {attendance.map((visit) => (
                  <option
                    key={visit.idKunjungan}
                    value={visit.idKunjungan}
                  >
                    {visit.idKunjungan} ({visit.namaPengunjung})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium"
            >
              Batal
            </button>

            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium"
            >
              Simpan Transaksi
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}


function TransactionsPage() {
  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS);
  const [products, setProducts] = useState(INITIAL_PRODUCTS);

  const [jenisFilter, setJenisFilter] = useState('Semua Jenis');
  const [statusFilter, setStatusFilter] = useState('Semua Status');
  const [tanggalMulai, setTanggalMulai] = useState('');
  const [tanggalAkhir, setTanggalAkhir] = useState('');
  const [search, setSearch] = useState('');

  const [currentPage, setCurrentPage] = useState(1);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);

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

  const handleAddTransaction = (form) => {
  const dateCode = form.tanggal.replaceAll('-', '');

  const nextId = Math.max(
    0,
    ...transactions.map((item) => item.id)
  ) + 1;

  const newTransaction = {
    id: nextId,
    kode: `TRX-${dateCode}-${String(nextId).padStart(3, '0')}`,
    ...form,
  };

  // Simpan transaksi ke state.
  setTransactions((current) => [
    newTransaction,
    ...current,
  ]);

  // Kurangi stok jika transaksi merupakan penjualan produk.
  if (form.detailProduk?.length) {
    setProducts((current) =>
      current.map((product) => {
        const totalTerjual = form.detailProduk
          .filter((item) => item.idProduk === product.idProduk)
          .reduce((total, item) => total + item.jumlah, 0);

        if (!totalTerjual) return product;

        return {
          ...product,
          stok: Math.max(0, product.stok - totalTerjual),
        };
      })
    );
  }

  resetFilters();
  setCurrentPage(1);
  setShowAddModal(false);
};

const handleMarkAsPaid = (transactionId) => {
  setTransactions((current) =>
    current.map((item) =>
      item.id === transactionId
        ? { ...item, status: 'Lunas' }
        : item
    )
  );

  // Perbarui modal detail jika sedang menampilkan transaksi tersebut.
  setSelectedTransaction((current) =>
    current?.id === transactionId
      ? { ...current, status: 'Lunas' }
      : current
  );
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
          onClick={() => setShowAddModal(true)}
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
  <div className="inline-flex items-center justify-center gap-1.5">
    {item.status === 'Belum Lunas' && (
      <button
        type="button"
        onClick={() => handleMarkAsPaid(item.id)}
        className="px-2.5 py-1.5 rounded-md bg-teal-50 hover:bg-teal-100 text-teal-700 text-[11px] font-medium inline-flex items-center gap-1"
        title="Tandai Lunas"
      >
        <CheckCircle2 className="w-3.5 h-3.5" />
        Lunasi
      </button>
    )}

    <button
      type="button"
      onClick={() => setSelectedTransaction(item)}
      className="inline-flex p-2 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100"
      title="Lihat detail transaksi"
      aria-label={`Detail ${item.kode}`}
    >
      <Eye className="w-4 h-4" />
    </button>
  </div>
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
     {showAddModal && (
    <AddTransactionModal
    products={products}
    members={MOCK_MEMBERS}
    attendance={MOCK_ATTENDANCE}
    onClose={() => setShowAddModal(false)}
    onSave={handleAddTransaction}
  />
)}
    </div>
  );
}

export default TransactionsPage;
