import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  CupSoda,
  Layers3,
  LoaderCircle,
  Package,
  Pencil,
  Plus,
  Search,
  Tag,
  Trash2,
  Utensils,
  X,
} from 'lucide-react';

import { useAuth } from '../../authentication/hooks/useAuth';
import {
  createProduct,
  deleteProduct,
  getProductPage,
  updateProduct,
} from '../api/productApi';

const PRODUCT_CATEGORIES = ['Minuman', 'Makanan'];
const EMPTY_SUMMARY = {
  total_produk: 0,
  total_stok: 0,
  jumlah_kategori: 0,
};
const EMPTY_PAGINATION = {
  page: 1,
  limit: 8,
  total_data: 0,
  total_pages: 1,
};

function formatCurrency(value) {
  return `Rp ${new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 0,
  }).format(Number(value) || 0)}`;
}

function formatProductCode(value) {
  if (value) return value;
  return 'PRD-—';
}

function StockBadge({ status }) {
  if (!status || status === 'Tersedia') return null;

  const isOutOfStock = status === 'Habis';

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded px-2 py-1 text-[10px] font-medium ${
        isOutOfStock
          ? 'bg-rose-50 text-rose-700'
          : 'bg-amber-100 text-amber-800'
      }`}
    >
      {status}
    </span>
  );
}

function CategoryBadge({ category }) {
  const isFood = category === 'Makanan';

  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-medium ${
        isFood
          ? 'border-amber-200 bg-amber-50 text-amber-800'
          : 'border-slate-200 bg-slate-100 text-slate-700'
      }`}
    >
      {category || '—'}
    </span>
  );
}

function ProductIcon({ category, className = '' }) {
  const Icon = category === 'Makanan' ? Utensils : CupSoda;

  return (
    <span
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
        category === 'Makanan'
          ? 'border-amber-100 bg-amber-50 text-amber-700'
          : 'border-slate-200 bg-slate-50 text-slate-700'
      } ${className}`}
    >
      <Icon className="h-4 w-4" />
    </span>
  );
}

function SummaryCard({ title, value, suffix, icon: Icon, tone = 'slate' }) {
  const toneClasses = {
    slate: 'bg-slate-50 text-slate-700',
    teal: 'bg-teal-50 text-teal-600',
  };

  return (
    <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[12px] font-medium text-slate-500 sm:text-[13px]">
          {title}
        </p>
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${toneClasses[tone]}`}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
      <p className="mt-1 flex items-baseline gap-1.5 text-2xl font-semibold tracking-tight text-slate-900 sm:text-[27px]">
        {Number(value || 0).toLocaleString('id-ID')}
        {suffix && <span className="text-xs font-normal text-slate-400">{suffix}</span>}
      </p>
    </section>
  );
}

function ProductFormModal({ product, onClose, onSubmit, isSaving }) {
  const isEditing = Boolean(product);
  const [name, setName] = useState(product?.nama_produk ?? '');
  const [category, setCategory] = useState(product?.kategori_produk ?? 'Minuman');
  const [price, setPrice] = useState(
    product?.harga_produk !== undefined ? String(product.harga_produk) : ''
  );
  const [stock, setStock] = useState(
    product?.stok !== undefined ? String(product.stok) : ''
  );
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const normalizedName = name.trim();
    const numericPrice = Number(price);
    const numericStock = Number(stock);

    if (!normalizedName) {
      setError('Nama produk wajib diisi.');
      return;
    }

    if (price === '' || !Number.isFinite(numericPrice) || numericPrice < 0) {
      setError('Harga produk harus berupa angka minimal 0.');
      return;
    }

    if (stock === '' || !Number.isInteger(numericStock) || numericStock < 0) {
      setError('Jumlah stok harus berupa bilangan bulat minimal 0.');
      return;
    }

    try {
      await onSubmit({
        nama_produk: normalizedName,
        kategori_produk: category,
        harga_produk: numericPrice,
        stok: numericStock,
      });
    } catch (submitError) {
      setError(submitError.message || 'Produk gagal disimpan.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/45 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSaving) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-form-title"
        className="max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-xl bg-white shadow-2xl"
      >
        <header className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 id="product-form-title" className="text-base font-semibold text-slate-900">
              {isEditing ? 'Edit Produk' : 'Tambah Produk Baru'}
            </h2>
            <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
              Masukkan informasi produk minuman atau makanan yang dijual di Summit Gym.
            </p>
          </div>
          <button type="button" onClick={onClose} disabled={isSaving} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40" aria-label="Tutup form produk">
            <X className="h-5 w-5" />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {error && (
            <div role="alert" className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label htmlFor="product-name" className="mb-1.5 block text-xs font-medium text-slate-700">
              Nama Produk <span className="text-rose-500">*</span>
            </label>
            <input
              id="product-name"
              autoFocus
              required
              type="text"
              maxLength={120}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Contoh: Air Mineral 600ml"
              disabled={isSaving}
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-zinc-800 disabled:bg-slate-50"
            />
          </div>

          <div>
            <label
              htmlFor="product-category"
              className="mb-1.5 block text-xs font-medium text-slate-700"
              >
              Kategori Produk
              </label>
            <select
              id="product-category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              disabled={isSaving}
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none focus:border-zinc-800 disabled:bg-slate-50"
            >
              {PRODUCT_CATEGORIES.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="product-price" className="mb-1.5 block text-xs font-medium text-slate-700">
                Harga Produk (Rp)
              </label>
              <input
                id="product-price"
                required
                type="number"
                min="0"
                step="1"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                placeholder="Contoh: 10000"
                disabled={isSaving}
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 outline-none focus:border-zinc-800 disabled:bg-slate-50"
              />
            </div>
            <div>
              <label htmlFor="product-stock" className="mb-1.5 block text-xs font-medium text-slate-700">
                Jumlah Stok (Unit)
              </label>
              <input
                id="product-stock"
                required
                type="number"
                min="0"
                step="1"
                value={stock}
                onChange={(event) => setStock(event.target.value)}
                placeholder="Contoh: 24"
                disabled={isSaving}
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 outline-none focus:border-zinc-800 disabled:bg-slate-50"
              />
            </div>
          </div>

          <footer className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} disabled={isSaving} className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40">
              Batal
            </button>
            <button type="submit" disabled={isSaving} className="inline-flex items-center justify-center gap-2 rounded-lg bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50">
              {isSaving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
              {isSaving ? 'Menyimpan...' : 'Simpan Produk'}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}

function DeleteProductModal({ product, onClose, onConfirm, isDeleting }) {
  if (!product) return null;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/45 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isDeleting) onClose();
      }}
    >
      <section role="alertdialog" aria-modal="true" aria-labelledby="delete-product-title" className="w-full max-w-md overflow-hidden rounded-xl bg-white shadow-2xl">
        <header className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 id="delete-product-title" className="text-base font-semibold text-slate-900">
              Hapus Produk?
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Konfirmasi penghapusan produk dari katalog Summit Gym.
            </p>
          </div>
          <button type="button" onClick={onClose} disabled={isDeleting} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 disabled:opacity-40" aria-label="Tutup konfirmasi">
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="p-5 text-[13px] leading-relaxed text-slate-600">
          Apakah Anda yakin ingin menghapus produk <strong className="font-semibold text-slate-900">{product.nama_produk}</strong> ({formatProductCode(product.kode_produk)})? Tindakan ini akan menghapus data produk dari daftar stok.
        </div>

        <footer className="flex flex-col-reverse gap-2 border-t border-slate-100 bg-slate-50 px-5 py-3 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} disabled={isDeleting} className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40">
            Batal
          </button>
          <button type="button" onClick={onConfirm} disabled={isDeleting} className="inline-flex items-center justify-center gap-2 rounded-lg bg-rose-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50">
            {isDeleting ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
            {isDeleting ? 'Menghapus...' : 'Ya, Hapus Produk'}
          </button>
        </footer>
      </section>
    </div>
  );
}

export default function ProductsPage() {
  const { accessToken } = useAuth();

  const [products, setProducts] = useState([]);
  const [summary, setSummary] = useState(EMPTY_SUMMARY);
  const [pagination, setPagination] = useState(EMPTY_PAGINATION);
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState('Semua');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');

  const [isLoading, setIsLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [actionError, setActionError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [formProduct, setFormProduct] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 350);

    return () => clearTimeout(timeoutId);
  }, [searchInput]);

  const fetchProducts = useCallback(async () => {
    if (!accessToken) return;

    setIsLoading(true);
    setPageError('');

    try {
      const result = await getProductPage(accessToken, {
        page,
        kategori: category,
        nama: search,
      });

      setProducts(Array.isArray(result.products) ? result.products : []);
      setSummary(result.summary ?? EMPTY_SUMMARY);
      setPagination(result.pagination ?? EMPTY_PAGINATION);
    } catch (error) {
      setProducts([]);
      setPageError(error.message || 'Gagal mengambil data produk.');
    } finally {
      setIsLoading(false);
    }
  }, [accessToken, page, category, search]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleOpenCreate = () => {
    setFormProduct(null);
    setIsFormOpen(true);
    setActionError('');
  };

  const handleOpenEdit = (product) => {
    setFormProduct(product);
    setIsFormOpen(true);
    setActionError('');
  };

  const handleSaveProduct = async (payload) => {
    if (!accessToken) throw new Error('Sesi login tidak tersedia.');

    setIsSaving(true);
    setActionError('');

    try {
      if (formProduct) {
        await updateProduct(accessToken, formProduct.id_produk, payload);
      } else {
        await createProduct(accessToken, payload);
      }

      setIsFormOpen(false);
      setFormProduct(null);
      setPage(1);

      if (page === 1) {
        await fetchProducts();
      }
    } catch (error) {
      setActionError(error.message || 'Produk gagal disimpan.');
      throw error;
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteProduct = async () => {
    if (!deleteTarget || !accessToken) return;

    setIsDeleting(true);
    setActionError('');

    try {
      await deleteProduct(accessToken, deleteTarget.id_produk);
      setDeleteTarget(null);

      if (products.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        await fetchProducts();
      }
    } catch (error) {
      setActionError(error.message || 'Produk gagal dihapus.');
    } finally {
      setIsDeleting(false);
    }
  };

  const totalPages = Math.max(1, Number(pagination.total_pages) || 1);
  const currentPage = Number(pagination.page) || page;
  const totalData = Number(pagination.total_data) || 0;
  const limit = Number(pagination.limit) || 8;
  const firstItem = totalData === 0 ? 0 : (currentPage - 1) * limit + 1;
  const lastItem = Math.min(currentPage * limit, totalData);

  const handleCategoryChange = (nextCategory) => {
    setCategory(nextCategory);
    setPage(1);
  };

  return (
    <div className="w-full min-w-0 space-y-5">
      {/* PAGE HEADER */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Produk
          </h1>
          <p className="mt-0.5 text-[13px] text-slate-500">
            Kelola produk yang tersedia untuk dijual di Summit Gym.
          </p>
        </div>

        <button type="button" onClick={handleOpenCreate} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-zinc-800 sm:w-auto">
          <Plus className="h-4 w-4" />
          Tambah Produk
        </button>
      </div>

      {/* SUMMARY */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 sm:gap-4">
        <SummaryCard title="Total Produk" value={summary.total_produk} icon={Package} />
        <SummaryCard title="Total Stok" value={summary.total_stok} suffix="unit" icon={Layers3} tone="teal" />
        <SummaryCard title="Jumlah Kategori" value={summary.jumlah_kategori} icon={Tag} />
      </div>

      {/* CATEGORY TABS + SEARCH */}
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="inline-flex w-fit max-w-full items-center gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1">
            {['Semua', 'Minuman', 'Makanan'].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => handleCategoryChange(item)}
                className={`whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-medium transition ${
                  category === item
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="relative w-full xl:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Cari nama produk..."
            aria-label="Cari nama produk"
            className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-zinc-800"
          />
        </div>
      </div>

      {/* ERROR */}
      {(actionError || pageError) && (
        <div role="alert" className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{actionError || pageError}</span>
          {pageError && (
            <button type="button" onClick={fetchProducts} className="ml-auto shrink-0 font-semibold underline underline-offset-2">
              Coba lagi
            </button>
          )}
        </div>
      )}

      {/* PRODUCT LIST */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {isLoading ? (
          <div className="flex min-h-64 items-center justify-center gap-2 text-sm text-slate-500">
            <LoaderCircle className="h-5 w-5 animate-spin" />
            Memuat data produk...
          </div>
        ) : products.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
              <Package className="h-5 w-5" />
            </span>
            <h2 className="mt-3 text-sm font-semibold text-slate-800">
              Produk tidak ditemukan
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {search || category !== 'Semua'
                ? 'Coba ubah kata kunci pencarian atau kategori.'
                : 'Belum ada produk yang terdaftar.'}
            </p>
            {(search || category !== 'Semua') && (
              <button type="button" onClick={() => { setSearchInput(''); setSearch(''); setCategory('Semua'); setPage(1); }} className="mt-3 text-xs font-semibold text-slate-800 underline underline-offset-2">
                Reset filter
              </button>
            )}
          </div>
        ) : (
          <>
            {/* DESKTOP TABLE */}
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full min-w-[850px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-[10.5px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-3.5">ID Produk</th>
                    <th className="px-4 py-3.5">Nama Produk</th>
                    <th className="px-4 py-3.5">Kategori</th>
                    <th className="px-4 py-3.5">Harga</th>
                    <th className="px-4 py-3.5">Stok</th>
                    <th className="px-5 py-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[12px]">
                  {products.map((product) => (
                    <tr key={product.id_produk} className="transition hover:bg-slate-50/60">
                      <td className="whitespace-nowrap px-5 py-3.5 text-[11px] font-semibold text-slate-600">
                        {formatProductCode(product.kode_produk)}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex min-w-0 items-center gap-3">
                          <ProductIcon category={product.kategori_produk} />
                          <span className="min-w-0 break-words font-medium text-slate-900">
                            {product.nama_produk}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <CategoryBadge category={product.kategori_produk} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-slate-800">
                        {formatCurrency(product.harga_produk)}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="whitespace-nowrap font-semibold text-slate-800">
                            {Number(product.stok).toLocaleString('id-ID')} unit
                          </span>
                          <StockBadge status={product.status_stok} />
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          <button type="button" onClick={() => handleOpenEdit(product)} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-medium text-slate-700 transition hover:bg-slate-50">
                            <Pencil className="h-3 w-3" />
                            Edit
                          </button>
                          <button type="button" onClick={() => setDeleteTarget(product)} className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600" aria-label={`Hapus ${product.nama_produk}`} title="Hapus produk">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* MOBILE / TABLET CARDS */}
            <div className="divide-y divide-slate-100 lg:hidden">
              {products.map((product) => (
                <article key={product.id_produk} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <ProductIcon category={product.kategori_produk} className="h-10 w-10" />
                      <div className="min-w-0">
                        <p className="break-words text-sm font-semibold text-slate-900">
                          {product.nama_produk}
                        </p>
                        <p className="mt-1 text-[10px] font-medium text-slate-400">
                          {formatProductCode(product.kode_produk)}
                        </p>
                      </div>
                    </div>
                    <CategoryBadge category={product.kategori_produk} />
                  </div>

                  <div className="grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3">
                    <div>
                      <p className="text-[10px] text-slate-500">Harga</p>
                      <p className="mt-1 text-xs font-semibold text-slate-900">
                        {formatCurrency(product.harga_produk)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-500">Stok</p>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-semibold text-slate-900">
                          {Number(product.stok).toLocaleString('id-ID')} unit
                        </span>
                        <StockBadge status={product.status_stok} />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2">
                    <button type="button" onClick={() => handleOpenEdit(product)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button type="button" onClick={() => setDeleteTarget(product)} className="inline-flex items-center gap-1.5 rounded-lg border border-rose-100 px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50">
                      <Trash2 className="h-3.5 w-3.5" />
                      Hapus
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {/* PAGINATION */}
            <footer className="flex flex-col gap-3 border-t border-slate-100 px-4 py-3 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <span>
                Menampilkan {firstItem}–{lastItem} dari {totalData} produk
              </span>
              <div className="flex items-center justify-between gap-3 sm:justify-end">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Sebelumnya
                </button>
                <span className="whitespace-nowrap font-medium text-slate-700">
                  {currentPage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Berikutnya
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </footer>
          </>
        )}
      </section>

      {isFormOpen && (
        <ProductFormModal
          key={formProduct?.id_produk ?? 'new-product'}
          product={formProduct}
          onClose={() => setIsFormOpen(false)}
          onSubmit={handleSaveProduct}
          isSaving={isSaving}
        />
      )}

      {deleteTarget && (
        <DeleteProductModal
          product={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDeleteProduct}
          isDeleting={isDeleting}
        />
      )}
    </div>
  );
}
