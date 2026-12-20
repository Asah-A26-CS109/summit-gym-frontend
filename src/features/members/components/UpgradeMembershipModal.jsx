
import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  LoaderCircle,
  Lock,
  ReceiptText,
  X,
} from 'lucide-react';

import { useAuth } from '../../authentication/hooks/useAuth';
import { getPackages } from '../api/packageApi';

const PAYMENT_METHODS = ['Cash', 'Transfer', 'QRIS'];

const PAYMENT_STATUSES = [
  { value: 'Lunas', label: 'Lunas' },
  { value: 'Belum_Bayar', label: 'Belum Lunas' },
];

function normalizePackageName(name = '') {
  return String(name).replace(/\s+/g, '').toLowerCase();
}

function formatCurrency(value) {
  return `Rp ${new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 0,
  }).format(Number(value) || 0)}`;
}

function formatDate(dateString) {
  if (!dateString) return '-';

  const date = new Date(`${dateString}T00:00:00`);

  if (Number.isNaN(date.getTime())) return '-';

  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function getDurationMonths(startDate, endDate) {
  if (!startDate || !endDate) return null;

  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);

  if (
    Number.isNaN(start.getTime()) ||
    Number.isNaN(end.getTime()) ||
    end <= start
  ) {
    return null;
  }

  const totalDays = Math.round(
    (end.getTime() - start.getTime()) / 86400000
  );

  const months = Math.round(totalDays / 30);

  return months > 0 ? months : null;
}

function formatPackageName(name = '') {
  if (normalizePackageName(name) === 'gym+treadmill') {
    return 'Gym + Treadmill';
  }

  return name;
}

function findPackage(packages, name, durationMonths) {
  const candidates = packages.filter(
    (item) =>
      normalizePackageName(item.nama_paket) ===
      normalizePackageName(name)
  );

  if (durationMonths) {
    return (
      candidates.find(
        (item) =>
          Number(item.durasi) === durationMonths &&
          String(item.satuan_durasi).toLowerCase() === 'bulan'
      ) || null
    );
  }

  return candidates.length === 1 ? candidates[0] : null;
}

function formatPackageDescription(packageData, fallbackName) {
  if (!packageData) return fallbackName || '-';

  const packageName = formatPackageName(
    packageData.nama_paket || fallbackName
  );

  const duration = packageData.durasi
    ? `${packageData.durasi} ${packageData.satuan_durasi || 'Bulan'}`
    : '';

  const price =
    packageData.harga !== undefined &&
    packageData.harga !== null
      ? formatCurrency(packageData.harga)
      : '';

  return [
    packageName,
    duration,
    price ? `(${price})` : '',
  ]
    .filter(Boolean)
    .join(' — ');
}

export default function UpgradeMembershipModal({
  member,
  currentPackage,
  onClose,
  onSubmit,
}) {
  const { accessToken } = useAuth();

  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [paymentStatus, setPaymentStatus] = useState('Lunas');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const [packages, setPackages] = useState([]);
  const [isLoadingPackages, setIsLoadingPackages] = useState(true);
  const [packageError, setPackageError] = useState('');

  const startDate =
    member?.tanggalMulai || member?.tanggal_mulai || '';

  const endDate =
    member?.tanggalBerakhir || member?.tanggal_akhir || '';

  const durationMonths = getDurationMonths(startDate, endDate);

  useEffect(() => {
    let isActive = true;

    const loadPackages = async () => {
      if (!accessToken) {
        setIsLoadingPackages(false);
        setPackageError('Sesi login tidak tersedia.');
        return;
      }

      setIsLoadingPackages(true);
      setPackageError('');

      try {
        const result = await getPackages(accessToken, {
          satuan_durasi: 'Bulan',
        });

        if (isActive) {
          setPackages(Array.isArray(result) ? result : []);
        }
      } catch (err) {
        if (isActive) {
          setPackageError(
            err.message || 'Gagal mengambil harga paket.'
          );
        }
      } finally {
        if (isActive) {
          setIsLoadingPackages(false);
        }
      }
    };

    loadPackages();

    return () => {
      isActive = false;
    };
  }, [accessToken]);

  const currentPackageData = findPackage(
    packages,
    currentPackage,
    durationMonths
  );

  const targetPackageData = findPackage(
    packages,
    'Gym+Treadmill',
    durationMonths
  );

  const hasPriceData =
    currentPackageData?.harga !== undefined &&
    currentPackageData?.harga !== null &&
    targetPackageData?.harga !== undefined &&
    targetPackageData?.harga !== null;

  const upgradeDifference = hasPriceData
    ? Number(targetPackageData.harga) -
      Number(currentPackageData.harga)
    : null;

  const currentPackageLabel = formatPackageDescription(
    currentPackageData,
    currentPackage
  );

  const targetPackageLabel = formatPackageDescription(
    targetPackageData,
    'Gym + Treadmill'
  );

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const idMembership = Number(member?.idMembership);

    if (!idMembership) {
      setError('ID Membership tidak ditemukan.');
      return;
    }

    setIsSaving(true);

    try {
      await onSubmit({
        id_membership: idMembership,
        metode_pembayaran: paymentMethod,
        status_pembayaran: paymentStatus,
      });

      onClose();
    } catch (err) {
      setError(
        err.message || 'Gagal melakukan upgrade membership.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-black/45 p-3"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !isSaving
        ) {
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="upgrade-membership-title"
        className="my-auto flex max-h-[calc(100dvh-2rem)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl"
      >
        {/* HEADER */}
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-100 px-5 py-3 sm:px-6">
          <div>
            <h2
              id="upgrade-membership-title"
              className="text-lg font-semibold text-slate-900 sm:text-xl"
            >
              Upgrade Paket Membership
            </h2>

            <p className="mt-1 max-w-xl text-xs leading-relaxed text-slate-500 sm:text-sm">
              Naikkan fasilitas ke Gym + Treadmill tanpa
              mengubah tanggal mulai dan berakhir.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            aria-label="Tutup modal"
            className="shrink-0 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          {/* CONTENT */}
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4 sm:px-6">

            {/* PACKAGE SUMMARY */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">

              {/* MEMBER */}
              <div className="flex flex-col gap-1 border-b border-slate-200 pb-3 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-sm text-slate-500">
                  Member
                </span>

                <span className="break-words text-sm font-semibold text-slate-900 sm:text-right">
                  {member?.nama || '-'} ({member?.nomorKartu || member?.id || '-'})
                </span>
              </div>

              {/* CURRENT PACKAGE */}
              <div className="flex flex-col gap-1 pt-3 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-sm text-slate-500">
                  Paket Saat Ini
                </span>

                <span className="text-sm font-medium text-slate-700 sm:text-right">
                  {isLoadingPackages
                    ? 'Memuat harga paket...'
                    : currentPackageLabel}
                </span>
              </div>

              {/* TARGET PACKAGE */}
              <div className="flex flex-col gap-1 pt-2 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-sm text-slate-500">
                  Paket Tujuan
                </span>

                <div className="flex items-center gap-2 sm:justify-end">
                  <ArrowRight className="h-4 w-4 shrink-0 text-slate-500" />

                  <span className="text-sm font-semibold text-slate-900">
                    {isLoadingPackages
                      ? 'Memuat harga paket...'
                      : targetPackageLabel}
                  </span>
                </div>
              </div>

              {/* ACTIVE PERIOD */}
              <div className="flex flex-col gap-1 pt-2 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-sm text-slate-500">
                  Periode Aktif
                </span>

                <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                  <Lock className="h-4 w-4 shrink-0 text-slate-400" />

                  <span>
                    {startDate && endDate
                      ? `${formatDate(startDate)} – ${formatDate(endDate)} (Tetap)`
                      : 'Periode membership tetap'}
                  </span>
                </div>
              </div>

              {/* PRICE DIFFERENCE */}
              <div className="mt-4 flex flex-col gap-1 border-t border-slate-200 pt-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <div>
                  <p className="text-sm font-semibold text-slate-900 sm:text-base">
                    Selisih Biaya Upgrade
                  </p>

                  <p className="mt-0.5 text-xs text-slate-500">
                    {isLoadingPackages
                      ? 'Memuat informasi harga...'
                      : hasPriceData
                        ? `${formatCurrency(currentPackageData.harga)} → ${formatCurrency(targetPackageData.harga)}`
                        : packageError || 'Informasi harga belum tersedia.'}
                  </p>
                </div>

                <p className="text-lg font-bold tabular-nums text-slate-900 sm:text-xl">
                  {hasPriceData
                    ? formatCurrency(upgradeDifference)
                    : '—'}
                </p>
              </div>

              {packageError && (
                <p className="mt-2 text-xs text-rose-600">
                  {packageError}
                </p>
              )}
            </div>

            {/* PAYMENT */}
            <div>
              <div className="mb-2 flex items-center gap-2">
                <ReceiptText className="h-4 w-4 text-slate-700" />

                <h3 className="text-sm font-semibold text-slate-900 sm:text-base">
                  Pembayaran Selisih Upgrade
                </h3>
              </div>

              <span className="inline-flex rounded-md bg-slate-100 px-2.5 py-1 text-xs text-slate-600">
                Kategori: Upgrade Membership · Otomatis ke Transaksi
              </span>

              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="upgrade-payment-method"
                    className="mb-1.5 block text-sm font-medium text-slate-600"
                  >
                    Metode Pembayaran
                  </label>

                  <select
                    id="upgrade-payment-method"
                    value={paymentMethod}
                    onChange={(event) =>
                      setPaymentMethod(event.target.value)
                    }
                    disabled={isSaving}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-slate-900 disabled:bg-slate-50"
                  >
                    {PAYMENT_METHODS.map((method) => (
                      <option key={method} value={method}>
                        {method}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="upgrade-payment-status"
                    className="mb-1.5 block text-sm font-medium text-slate-600"
                  >
                    Status Pembayaran
                  </label>

                  <select
                    id="upgrade-payment-status"
                    value={paymentStatus}
                    onChange={(event) =>
                      setPaymentStatus(event.target.value)
                    }
                    disabled={isSaving}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-slate-900 disabled:bg-slate-50"
                  >
                    {PAYMENT_STATUSES.map((status) => (
                      <option
                        key={status.value}
                        value={status.value}
                      >
                        {status.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* ERROR */}
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* FOOTER */}
          <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-slate-100 bg-white px-5 py-3 sm:flex-row sm:justify-end sm:px-6">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Memproses...
                </>
              ) : (
                'Konfirmasi Upgrade'
              )}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
