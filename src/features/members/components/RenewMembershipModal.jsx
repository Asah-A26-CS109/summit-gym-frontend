import { useMemo, useState } from 'react';
import { Lock, ReceiptText, X } from 'lucide-react';

const PAYMENT_METHOD_OPTIONS = ['Cash', 'Transfer', 'QRIS'];

const PAYMENT_STATUS_OPTIONS = [
  { value: 'Lunas', label: 'Lunas' },
  { value: 'Belum_Bayar', label: 'Belum Lunas' },
];

function formatDateIndo(dateString) {
  if (!dateString) return '-';

  const date = new Date(`${dateString}T00:00:00`);

  if (Number.isNaN(date.getTime())) return '-';

  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatCurrency(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

function getTodayDate() {
  const today = new Date();
  const offset = today.getTimezoneOffset() * 60000;

  return new Date(today.getTime() - offset)
    .toISOString()
    .slice(0, 10);
}

function calculateEndDate(startDate, duration) {
  if (!startDate) return '';

  const days = Number(duration) * 30;

  if (!Number.isFinite(days) || days <= 0) return '';

  const date = new Date(`${startDate}T00:00:00`);

  if (Number.isNaN(date.getTime())) return '';

  date.setDate(date.getDate() + days);

  return date.toISOString().slice(0, 10);
}

function normalizePackageName(name = '') {
  return String(name).replace(/\s+/g, '').toLowerCase();
}

function RenewMembershipModal({
  member,
  currentPackage = '-',
  packages = [],
  onClose = () => {},
  onSubmit = async () => {},
}) {
  const monthlyPackages = useMemo(
    () =>
      packages.filter(
        (pkg) =>
          !pkg.satuan_durasi ||
          String(pkg.satuan_durasi).toLowerCase() === 'bulan'
      ),
    [packages]
  );

  const initialPackageId = useMemo(() => {
    const matched = monthlyPackages.find(
      (pkg) =>
        normalizePackageName(pkg.nama_paket) ===
        normalizePackageName(currentPackage)
    );

    if (matched) return String(matched.id_paket);
    if (monthlyPackages[0]) return String(monthlyPackages[0].id_paket);

    return '';
  }, [monthlyPackages, currentPackage]);

  const [packageId, setPackageId] = useState(initialPackageId);
  const [startDate, setStartDate] = useState(getTodayDate);
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [paymentStatus, setPaymentStatus] = useState('Lunas');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const selectedPackage = useMemo(
    () =>
      monthlyPackages.find(
        (pkg) => String(pkg.id_paket) === String(packageId)
      ) || monthlyPackages[0] || null,
    [monthlyPackages, packageId]
  );

  const endDate = useMemo(
    () => calculateEndDate(startDate, selectedPackage?.durasi ?? 1),
    [startDate, selectedPackage]
  );

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!selectedPackage) {
      setError('Pilih paket membership.');
      return;
    }

    if (!startDate) {
      setError('Tanggal mulai wajib diisi.');
      return;
    }

    setError('');
    setIsSubmitting(true);

    try {
      await onSubmit({
        id_membership: Number(member.idMembership),
        id_paket: Number(selectedPackage.id_paket),
        tanggal_mulai: startDate,
        metode_pembayaran: paymentMethod,
        status_pembayaran: paymentStatus,
      });

      onClose();
    } catch (err) {
      setError(
        err.message || 'Gagal memproses perpanjangan membership.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="renew-membership-title"
        className="w-full max-w-lg max-h-[calc(100dvh-2rem)] bg-white rounded-xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden"
      >
        <div className="shrink-0 px-5 py-4 border-b border-slate-200 flex items-start justify-between gap-4">
          <div>
            <h2
              id="renew-membership-title"
              className="text-[17px] font-semibold text-slate-900"
            >
              Perpanjang Membership
            </h2>
            <p className="text-[13px] text-slate-500 mt-0.5">
              Pilih paket dan tanggal mulai perpanjangan.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-50"
            aria-label="Tutup modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="min-h-0 flex-1 overflow-y-auto p-5 space-y-4"
        >
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-[13px] text-rose-700"
            >
              {error}
            </div>
          )}

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <p className="text-[12px] text-slate-500">Member</p>
            <p className="mt-1 text-[13.5px] font-semibold text-slate-900">
              {member.nama} ({member.nomorKartu || member.id})
            </p>
            <p className="mt-1 text-[12px] text-slate-500">
              Paket saat ini: {currentPackage}
            </p>
          </div>

          <div>
            <label className="block text-[13px] font-medium text-slate-700 mb-1.5">
              Paket Membership
            </label>
            <select
              value={selectedPackage ? String(selectedPackage.id_paket) : ''}
              onChange={(event) => setPackageId(event.target.value)}
              disabled={isSubmitting || monthlyPackages.length === 0}
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-[13.5px] text-slate-900"
            >
              {monthlyPackages.map((pkg) => (
                <option key={pkg.id_paket} value={pkg.id_paket}>
                  {pkg.nama_paket} — {pkg.durasi} Bulan (
                  {formatCurrency(pkg.harga)})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] font-medium text-slate-700 mb-1.5">
                Tanggal Mulai
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(event) => setStartDate(event.target.value)}
                disabled={isSubmitting}
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-[13.5px]"
              />
            </div>

            <div>
              <label className="block text-[13px] font-medium text-slate-700 mb-1.5">
                Tanggal Berakhir
              </label>
              <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[13.5px] text-slate-700">
                {formatDateIndo(endDate)}
                <Lock className="w-3 h-3 text-slate-400" />
              </div>
            </div>
          </div>

          <div className="pt-3.5 border-t border-slate-100">
            <div className="flex items-center gap-1.5 text-[13px] font-semibold text-slate-800">
              <ReceiptText className="w-4 h-4" />
              Pembayaran Perpanjangan
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3">
              <div>
                <label className="block text-[12.5px] font-medium text-slate-700 mb-1">
                  Metode
                </label>
                <select
                  value={paymentMethod}
                  onChange={(event) => setPaymentMethod(event.target.value)}
                  disabled={isSubmitting}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px]"
                >
                  {PAYMENT_METHOD_OPTIONS.map((method) => (
                    <option key={method} value={method}>
                      {method}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[12.5px] font-medium text-slate-700 mb-1">
                  Status
                </label>
                <select
                  value={paymentStatus}
                  onChange={(event) => setPaymentStatus(event.target.value)}
                  disabled={isSubmitting}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px]"
                >
                  {PAYMENT_STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg border border-slate-200 text-[13.5px] font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting || monthlyPackages.length === 0}
              className="px-4 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-[13.5px] font-medium disabled:opacity-50"
            >
              {isSubmitting ? 'Menyimpan...' : 'Simpan Perpanjangan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default RenewMembershipModal;
