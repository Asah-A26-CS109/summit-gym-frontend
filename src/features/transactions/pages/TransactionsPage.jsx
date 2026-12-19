import { useEffect, useMemo, useState } from 'react';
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

import { useTransactions } from '../hooks/useTransactions';

const PAYMENT_METHODS = ['Cash', 'Transfer', 'QRIS'];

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

const getTodayDate = () => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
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

          {transaction.jenis === 'Pemasukan' && (
            <div className="pt-3 border-t border-slate-200 space-y-3 text-[13px]">
              <h3 className="font-semibold text-slate-800">
                Informasi Pengunjung
              </h3>

              {[
                [
                  'ID Kunjungan',
                  transaction.idKunjunganRef
                    ? `#${transaction.idKunjunganRef}`
                    : '-',
                ],
                [
                  'Nama Pengunjung',
                  transaction.namaPengunjungRef || '-',
                ],
                [
                  'Waktu Check-in',
                  transaction.waktuCheckIn || '-',
                ],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4">
                  <span className="text-slate-500">{label}</span>
                  <span className="font-medium text-slate-800 text-right">
                    {value}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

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
  isSaving = false,
  products,
  attendance,
  attendancePagination,
  attendanceSearchLoading,
  attendanceLoadMoreLoading,
  attendanceError,
  onSearchAttendance,
  onLoadMoreAttendance,
  categories: transactionCategories = [],
  referenceError = '',
}) {
  const [form, setForm] = useState({
    tanggal: getTodayDate(),
    jenis: 'Pemasukan',
    kategori: 'Penjualan Produk',
    deskripsi: '',
    nominalManual: '225000',
    metode: 'Cash',
    status: 'Lunas',
    idKunjunganRef: '',
  });

  const [lineItems, setLineItems] = useState(() => {
    const firstAvailableProduct = products.find(
      (product) => product.stok > 0
    );

    return firstAvailableProduct
      ? [
          {
            idProduk: firstAvailableProduct.idProduk,
            jumlah: 1,
          },
        ]
      : [];
  });

  const [formError, setFormError] = useState('');
  const [attendanceSearch, setAttendanceSearch] = useState('');
  const [isAttendanceDropdownOpen, setIsAttendanceDropdownOpen] =
    useState(false);
  const [selectedAttendance, setSelectedAttendance] = useState(null);

  useEffect(() => {
  if (
    form.jenis !== 'Pemasukan' ||
    !isAttendanceDropdownOpen
  ) {
    return;
  }

  const timeoutId = setTimeout(() => {
    onSearchAttendance(attendanceSearch, form.tanggal);
  }, 350);

  return () => clearTimeout(timeoutId);
}, [
  attendanceSearch,
  isAttendanceDropdownOpen,
  form.jenis,
  form.tanggal,
  onSearchAttendance,
]);

  const availableCategories = transactionCategories.filter(
    (category) =>
      form.jenis === 'Pemasukan'
        ? Number(category.idKategori) === 3
        : category.jenisTransaksi === 'Pengeluaran'
  );

  const selectedCategoryName = availableCategories.some(
    (category) => category.namaKategori === form.kategori
  )
    ? form.kategori
    : availableCategories[0]?.namaKategori ?? '';

  const selectedCategory = availableCategories.find(
    (category) => category.namaKategori === selectedCategoryName
  ) ?? null;

  const isProductSale =
    form.jenis === 'Pemasukan' &&
    selectedCategory?.namaKategori === 'Penjualan Produk';

  const inputClass =
    'w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-[13px] text-slate-800 outline-none focus:border-zinc-800';

  const computedLineItems = useMemo(() => {
    return lineItems.map((row) => {
      const product = products.find(
        (item) => String(item.idProduk) === String(row.idProduk)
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

  const handleJenisChange = (jenis) => {
    const defaultCategory = transactionCategories.find(
      (category) =>
        jenis === 'Pemasukan'
          ? Number(category.idKategori) === 3
          : category.jenisTransaksi === 'Pengeluaran'
    );

    setForm((current) => ({
      ...current,
      jenis,
      kategori: defaultCategory?.namaKategori ?? '',
      nominalManual: jenis === 'Pemasukan' ? '225000' : '100000',
      idKunjunganRef:
        jenis === 'Pemasukan' ? current.idKunjunganRef : '',
    }));

    setFormError('');
  };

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

  const handleProductChange = (index, idProduk) => {
    const selectedProduct = products.find(
      (product) => String(product.idProduk) === String(idProduk)
    );

    setLineItems((current) =>
      current.map((row, i) => {
        if (i !== index) return row;

        return {
          ...row,
          idProduk: selectedProduct?.idProduk ?? Number(idProduk),
          jumlah: Math.min(
            row.jumlah,
            selectedProduct?.stok || 1
          ),
        };
      })
    );

    setFormError('');
  };

  const handleQuantityChange = (index, value) => {
    setLineItems((current) =>
      current.map((row, i) => {
        if (i !== index) return row;

        const product = products.find(
          (item) => String(item.idProduk) === String(row.idProduk)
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

  const handleRemoveLineItem = (index) => {
    if (lineItems.length <= 1) return;

    setLineItems((current) =>
      current.filter((_, i) => i !== index)
    );
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setFormError('');

    if (!form.tanggal) {
      setFormError('Tanggal transaksi wajib diisi.');
      return;
    }

    if (form.jenis === 'Pemasukan' && !form.idKunjunganRef) {
      setFormError('Silakan pilih pengunjung terlebih dahulu.');
      return;
    }

    if (!form.deskripsi.trim()) {
      setFormError('Deskripsi transaksi wajib diisi.');
      return;
    }

    if (!selectedCategory) {
      setFormError('Kategori transaksi belum tersedia.');
      return;
    }

    let finalAmount = Number(form.nominalManual);

    if (isProductSale) {
      if (computedLineItems.length === 0 || totalProductSubtotal <= 0) {
        setFormError('Tambahkan minimal satu produk dengan nominal valid.');
        return;
      }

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
          (item) => String(item.idProduk) === String(idProduk)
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
      kategori: selectedCategoryName,
      idKategori: selectedCategory.idKategori,
      deskripsi: form.deskripsi.trim(),
      nominal: finalAmount,
      metode: form.metode,
      status: form.status,
      idKunjunganRef: form.jenis === 'Pemasukan'
        ? form.idKunjunganRef || undefined
        : undefined,
      namaPengunjungRef:
        form.jenis === 'Pemasukan'
          ? selectedAttendance?.namaPengunjung || ''
          : '',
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
          {formError && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 flex items-center gap-2 text-rose-700 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {formError}
            </div>
          )}

          {referenceError && (
            <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs">
              Data referensi belum lengkap: {referenceError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Tanggal Transaksi
              </label>

              <input
                required
                type="date"
                value={form.tanggal}
                onChange={(event) => {
                  const nextDate = event.target.value;

                  setForm((current) => ({
                    ...current,
                    tanggal: nextDate,
                    idKunjunganRef: '',
                  }));

                  setSelectedAttendance(null);
                  setAttendanceSearch('');
                  setFormError('');
                }}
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
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Kategori ({form.jenis})
              </label>

              <select
                value={selectedCategoryName}
                onChange={(event) =>
                  handleChange('kategori', event.target.value)
                }
                className={inputClass}
              >
                {availableCategories.map((category) => (
                  <option
                    key={category.idKategori}
                    value={category.namaKategori}
                  >
                    {category.namaKategori}
                  </option>
                ))}
              </select>
            </div>
          </div>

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
                {lineItems.length === 0 && (
                  <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-3">
                    Tidak ada produk dengan stok tersedia.
                  </p>
                )}

                {lineItems.map((row, index) => {
                  const calculated = computedLineItems[index];

                  const selectedProduct = products.find(
                    (product) => String(product.idProduk) === String(row.idProduk)
                  );

                  return (
                    <div
                      key={index}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end bg-white p-3 rounded-lg border border-slate-200"
                    >
                      <div className="sm:col-span-5 min-w-0">
                        <label className="block text-[11px] text-slate-400 mb-1">
                          Produk
                        </label>

                        <select
                          value={String(row.idProduk)}
                          onChange={(event) =>
                            handleProductChange(index, event.target.value)
                          }
                          className="w-full px-2.5 py-2 rounded border border-slate-200 bg-white text-xs text-slate-800"
                        >
                          {products.map((product) => (
                            <option
                              key={product.idProduk}
                              value={String(product.idProduk)}
                              disabled={product.stok <= 0}
                            >
                              {product.namaProduk} (Stok: {product.stok})
                            </option>
                          ))}
                        </select>
                      </div>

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

                      <div className="sm:col-span-2">
                        <label className="block text-[11px] text-slate-400 mb-1">
                          Harga Satuan
                        </label>

                        <div className="py-2 text-xs font-medium text-slate-600">
                          {formatCurrency(calculated?.hargaSatuan || 0)}
                        </div>
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-[11px] text-slate-400 mb-1">
                          Subtotal
                        </label>

                        <div className="py-2 text-xs font-semibold text-slate-900">
                          {formatCurrency(calculated?.subtotal || 0)}
                        </div>
                      </div>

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

          {form.jenis === 'Pemasukan' && (
            <div className="pt-3 border-t border-slate-100">
              <div className="w-full sm:max-w-[calc(50%-8px)]">
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  Pengunjung <span className="text-rose-500">*</span>
                </label>

                <div
                  className="relative"
                  onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget)) {
                      setIsAttendanceDropdownOpen(false);
                    }
                  }}
                >
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={
                        selectedAttendance
                          ? selectedAttendance.namaPengunjung
                          : attendanceSearch
                      }
                      onFocus={() => setIsAttendanceDropdownOpen(true)}
                      onChange={(event) => {
                        setSelectedAttendance(null);
                        handleChange('idKunjunganRef', '');
                        setAttendanceSearch(event.target.value);
                        setIsAttendanceDropdownOpen(true);
                      }}
                      placeholder="Cari nama pengunjung atau nomor loker..."
                      className={`${inputClass} pr-10`}
                    />

                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  </div>

                  {selectedAttendance && (
                    <div className="mt-2 p-3 rounded-lg border border-emerald-200 bg-emerald-50">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold text-slate-800">
                            {selectedAttendance.namaPengunjung}
                          </p>

                          <p className="text-[11px] text-slate-600 mt-1">
                            Kunjungan #{selectedAttendance.idKunjungan}
                          </p>

                          <p className="text-[11px] text-slate-500 mt-1">
                            {selectedAttendance.tanggalKunjungan}
                            {' · '}
                            {selectedAttendance.waktuCheckIn || '-'}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setSelectedAttendance(null);
                            handleChange('idKunjunganRef', '');
                            setAttendanceSearch('');
                            setIsAttendanceDropdownOpen(true);
                          }}
                          className="text-xs text-emerald-700 hover:underline"
                        >
                          Ganti
                        </button>
                      </div>
                    </div>
                  )}

                  {isAttendanceDropdownOpen && !selectedAttendance && (
                    <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden">
                      <div className="max-h-56 overflow-y-auto">
                        {attendanceSearchLoading ? (
                          <p className="p-4 text-xs text-center text-slate-500">
                            Mencari pengunjung...
                          </p>
                        ) : attendanceError ? (
                          <p className="p-4 text-xs text-center text-rose-600">
                            {attendanceError}
                          </p>
                        ) : attendance.length === 0 ? (
                          <p className="p-4 text-xs text-center text-slate-500">
                            Pengunjung tidak ditemukan.
                          </p>
                        ) : (
                          attendance.map((visit) => (
                            <button
                              key={visit.idKunjungan}
                              type="button"
                              onMouseDown={(event) => event.preventDefault()}
                              onClick={() => {
                                setSelectedAttendance(visit);
                                handleChange(
                                  'idKunjunganRef',
                                  String(visit.idKunjungan)
                                );
                                setAttendanceSearch('');
                                setIsAttendanceDropdownOpen(false);
                              }}
                              className="w-full text-left px-3 py-2.5 border-b border-slate-100 hover:bg-slate-50"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-medium text-slate-800">
                                  {visit.namaPengunjung}
                                </span>

                                <span className="text-[10px] text-slate-500">
                                  #{visit.idKunjungan}
                                </span>
                              </div>

                              <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1 text-[10px] text-slate-500">
                                <span>
                                  {visit.tanggalKunjungan || '-'}
                                </span>

                                <span>
                                  {visit.waktuCheckIn || '-'}
                                </span>

                                {visit.nomorLoker && (
                                  <span>
                                    Loker: {visit.nomorLoker}
                                  </span>
                                )}

                                <span>
                                  {visit.statusPengunjung || '-'}
                                </span>

                                <span className={
                                  visit.statusKunjungan === 'Selesai'
                                    ? 'font-medium text-teal-700'
                                    : 'font-medium text-amber-700'
                                }>
                                  {visit.statusKunjungan || 'Status belum tersedia'}
                                </span>

                                {visit.waktuCheckOut && (
                                  <span>
                                    Check-out: {visit.waktuCheckOut}
                                  </span>
                                )}
                              </div>
                            </button>
                          ))
                        )}
                      </div>

                      {attendancePagination.page <
                        attendancePagination.total_pages && (
                        <button
                          type="button"
                          onMouseDown={(event) => event.preventDefault()}
                          disabled={attendanceLoadMoreLoading}
                          onClick={() =>
                            onLoadMoreAttendance(form.tanggal, attendanceSearch)
                          }
                          className="w-full py-2.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border-t border-slate-200 disabled:opacity-50"
                        >
                          {attendanceLoadMoreLoading
                            ? 'Memuat...'
                            : `Muat lebih banyak (${attendance.length} dari ${attendancePagination.total_data})`}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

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
              disabled={isSaving}
              className="px-4 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSaving ? 'Menyimpan...' : 'Simpan Transaksi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function TransactionsPage() {
  const [jenisFilter, setJenisFilter] = useState('Semua Jenis');
  const [statusFilter, setStatusFilter] = useState('Semua Status');
  const [tanggalMulai, setTanggalMulai] = useState('');
  const [tanggalAkhir, setTanggalAkhir] = useState('');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 350);

    return () => clearTimeout(timeoutId);
  }, [search]);

  const [currentPage, setCurrentPage] = useState(1);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);

  const {
    transactions: paginatedTransactions,
    summary,
    pagination,
    products: apiProducts,
    attendance: apiAttendance,
    categories: apiCategories,
    attendancePagination,
    attendanceSearchLoading,
    attendanceLoadMoreLoading,
    attendanceError,
    searchAttendance,
    loadMoreAttendance,
    isLoading,
    referenceLoading,
    referenceError,
    error,
    actionError,
    loadTransactions,
    settleTransaction,
    saveIncome,
    saveExpense,
    isSaving,
  } = useTransactions({
    page: currentPage,
    jenis: jenisFilter,
    status: statusFilter,
    tanggalMulai,
    tanggalAkhir,
    search: debouncedSearch,
  });

  const pageSize = pagination.limit || 8;
  const safePage = pagination.page || currentPage;
  const totalPages = Math.max(1, pagination.total_pages || 1);
  const totalTransactions = pagination.total_data || 0;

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

  const handleAddTransaction = async (form) => {
    let success = false;

    const now = new Date();
    let transactionTimestamp = now.toISOString();

    if (form.tanggal) {
      const [year, month, day] = form.tanggal.split('-').map(Number);

      if (year && month && day) {
        transactionTimestamp = new Date(
          year,
          month - 1,
          day,
          now.getHours(),
          now.getMinutes(),
          now.getSeconds(),
          now.getMilliseconds()
        ).toISOString();
      }
    }

    if (form.jenis === 'Pemasukan') {
      const payload = {
        id_kategori: 3,
        id_kunjungan: Number(form.idKunjunganRef),
        metode_pembayaran: form.metode,
        status_pembayaran:
          form.status === 'Belum Lunas' ? 'Belum_Bayar' : 'Lunas',
        tanggal_transaksi: transactionTimestamp,
        deskripsi: form.deskripsi.trim(),
        item_penjualan: (form.detailProduk || []).map((item) => ({
          id_produk: Number(item.idProduk),
          jumlah_item: Number(item.jumlah),
        })),
      };

      success = await saveIncome(payload);
    } else if (form.jenis === 'Pengeluaran') {
      const payload = {
        id_kategori: Number(form.idKategori),
        metode_pembayaran: form.metode,
        total_transaksi: Number(form.nominal),
        status_pembayaran:
          form.status === 'Belum Lunas' ? 'Belum_Bayar' : 'Lunas',
        tanggal_transaksi: transactionTimestamp,
        deskripsi: form.deskripsi.trim(),
      };

      success = await saveExpense(payload);
    }

    if (!success) return;

    resetFilters();
    setCurrentPage(1);
    setShowAddModal(false);
  };

  const handleMarkAsPaid = async (transactionId) => {
    const success = await settleTransaction(transactionId);

    if (!success) return;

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
          disabled={referenceLoading}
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
          onChange={(event) =>
            handleFilterChange(setJenisFilter, event.target.value)
          }
          className={inputClass}
          aria-label="Filter jenis transaksi"
        >
          <option>Semua Jenis</option>
          <option>Pemasukan</option>
          <option>Pengeluaran</option>
        </select>

        <select
          value={statusFilter}
          onChange={(event) =>
            handleFilterChange(setStatusFilter, event.target.value)
          }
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
            onChange={(event) =>
              handleFilterChange(setTanggalMulai, event.target.value)
            }
            className="w-full min-w-0 text-[11.5px] text-slate-600 bg-transparent outline-none"
            aria-label="Tanggal mulai"
          />

          <span className="text-slate-300">–</span>

          <input
            type="date"
            value={tanggalAkhir}
            min={tanggalMulai || undefined}
            onChange={(event) =>
              handleFilterChange(setTanggalAkhir, event.target.value)
            }
            className="w-full min-w-0 text-[11.5px] text-slate-600 bg-transparent outline-none"
            aria-label="Tanggal akhir"
          />
        </div>

        <div className="relative h-9 min-w-0">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />

          <input
            type="text"
            value={search}
            onChange={(event) =>
              handleFilterChange(setSearch, event.target.value)
            }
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
      {actionError && (
        <div className="mb-3 p-3 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 text-xs">
          {actionError}
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden min-w-0">
        {isLoading ? (
          <div className="p-12 text-center text-sm text-slate-500">
            Memuat data transaksi...
          </div>
        ) : error ? (
          <div className="p-12 text-center space-y-3">
            <p className="text-sm text-rose-600">{error}</p>

            <button
              type="button"
              onClick={loadTransactions}
              className="px-3.5 py-2 rounded-lg border border-slate-200 text-sm hover:bg-slate-50"
            >
              Coba Lagi
            </button>
          </div>
        ) : paginatedTransactions.length === 0 ? (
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
            {/* Mobile & tablet: transaction cards */}
            <div className="xl:hidden divide-y divide-slate-100">
              {paginatedTransactions.map((item) => (
                <article key={item.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-500">
                        {formatDate(item.tanggal)}
                      </p>

                      <p className="mt-1 text-[10px] font-mono text-slate-400">
                        {item.kode}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      {item.status === 'Belum Lunas' && (
                        <button
                          type="button"
                          onClick={() => handleMarkAsPaid(item.id)}
                          disabled={isSaving}
                          className="inline-flex items-center gap-1 rounded-md bg-teal-50 px-2 py-1.5 text-[10px] font-medium text-teal-700 hover:bg-teal-100 disabled:opacity-50"
                          title="Tandai Lunas"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Lunasi
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setSelectedTransaction(item)}
                        className="inline-flex rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-900"
                        title="Lihat detail transaksi"
                        aria-label={`Detail ${item.kode}`}
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="min-w-0">
                    <p className="break-words text-sm font-semibold text-slate-800">
                      {item.deskripsi}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {item.kategori} · {item.metode}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <TypeBadge jenis={item.jenis} />
                    <StatusBadge status={item.status} />
                  </div>

                  <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
                    <span className="text-xs text-slate-500">
                      Nominal
                    </span>

                    <span
                      className={`text-sm font-semibold tabular-nums ${
                        item.jenis === 'Pengeluaran'
                          ? 'text-rose-700'
                          : 'text-slate-900'
                      }`}
                    >
                      {item.jenis === 'Pengeluaran' ? '- ' : ''}
                      {formatCurrency(item.nominal)}
                    </span>
                  </div>
                </article>
              ))}
            </div>

            {/* Desktop: transaction table */}
            <div className="hidden xl:block overflow-x-auto">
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
                {totalTransactions > 0
                  ? `${(safePage - 1) * pageSize + 1}–${Math.min(
                      safePage * pageSize,
                      totalTransactions
                    )} dari ${totalTransactions} transaksi`
                  : '0 transaksi'}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() =>
                    setCurrentPage((page) => Math.max(1, page - 1))
                  }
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
                  onClick={() =>
                    setCurrentPage((page) => Math.min(totalPages, page + 1))
                  }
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

      {selectedTransaction && (
        <TransactionModal
          transaction={selectedTransaction}
          onClose={() => setSelectedTransaction(null)}
        />
      )}

      {showAddModal && (
        <AddTransactionModal
          products={apiProducts}
          attendance={apiAttendance}
          attendancePagination={attendancePagination}
          attendanceSearchLoading={attendanceSearchLoading}
          attendanceLoadMoreLoading={attendanceLoadMoreLoading}
          attendanceError={attendanceError}
          onSearchAttendance={searchAttendance}
          onLoadMoreAttendance={loadMoreAttendance}
          categories={apiCategories}
          referenceError={referenceError}
          onClose={() => setShowAddModal(false)}
          onSave={handleAddTransaction}
          isSaving={isSaving}
        />
      )}
    </div>
  );
}

export default TransactionsPage;