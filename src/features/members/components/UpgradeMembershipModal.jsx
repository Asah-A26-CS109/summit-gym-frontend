import { useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  LoaderCircle,
  X,
} from 'lucide-react';

const PAYMENT_METHODS = ['Cash', 'Transfer', 'QRIS'];

const PAYMENT_STATUSES = [
  { value: 'Lunas', label: 'Lunas' },
  { value: 'Belum_Bayar', label: 'Belum Bayar' },
];

export default function UpgradeMembershipModal({
  member,
  currentPackage,
  onClose,
  onSubmit,
}) {
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [paymentStatus, setPaymentStatus] = useState('Lunas');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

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
      className="fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-black/45 p-3 sm:p-5"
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
        className="my-auto max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl bg-white shadow-xl"
      >
        {/* HEADER */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <ArrowUpRight className="h-5 w-5" />
            </div>

            <div>
              <h2
                id="upgrade-membership-title"
                className="text-base font-semibold text-slate-900"
              >
                Upgrade Membership
              </h2>

              <p className="mt-0.5 text-xs text-slate-500">
                Tingkatkan fasilitas membership
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            aria-label="Tutup modal"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5">
          {/* MEMBER */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-[11px] font-medium text-slate-400">
              Member
            </p>

            <p className="mt-1 text-sm font-semibold text-slate-900">
              {member?.nama || '-'}
            </p>

            <p className="mt-0.5 text-xs text-slate-500">
              {member?.nomorKartu || member?.id || '-'}
            </p>
          </div>

          {/* PACKAGE COMPARISON */}
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Perubahan Paket
            </p>

            <div className="flex items-center gap-2">
              <div className="min-w-0 flex-1 rounded-lg border border-slate-200 p-3">
                <p className="text-[10px] text-slate-400">
                  Paket Saat Ini
                </p>

                <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                  {currentPackage || '-'}
                </p>
              </div>

              <ArrowUpRight className="h-5 w-5 shrink-0 text-teal-600" />

              <div className="min-w-0 flex-1 rounded-lg border border-teal-200 bg-teal-50 p-3">
                <p className="text-[10px] text-teal-700">
                  Paket Tujuan
                </p>

                <p className="mt-1 break-words text-sm font-semibold text-teal-800">
                  Gym+Treadmill
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-blue-100 bg-blue-50 p-3">
              <p className="text-[11px] leading-relaxed text-blue-800">
                Masa berlaku membership tetap mengikuti periode
                yang sedang berjalan. Selisih biaya upgrade
                dihitung otomatis oleh sistem dan dicatat sebagai
                transaksi.
              </p>
            </div>
          </div>

          {/* PAYMENT */}
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Informasi Pembayaran
            </p>

            <div>
              <label
                htmlFor="upgrade-payment-method"
                className="mb-1.5 block text-xs font-medium text-slate-700"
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
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-zinc-900 disabled:bg-slate-50"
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
                className="mb-1.5 block text-xs font-medium text-slate-700"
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
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-zinc-900 disabled:bg-slate-50"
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

          {/* FOOTER */}
          <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-zinc-900 px-4 py-2.5 text-xs font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Memproses...
                </>
              ) : (
                <>
                  <ArrowUpRight className="h-4 w-4" />
                  Konfirmasi Upgrade
                </>
              )}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}