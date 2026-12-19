
import { useEffect, useState } from 'react';
import {
  X,
  UserRound,
  Phone,
  MapPin,
  Users,
  CalendarDays,
  Hash,
  LoaderCircle,
  AlertCircle,
} from 'lucide-react';

import { getNonMemberVisitors } from '../api/attendanceApi';

function formatDate(dateString) {
  if (!dateString) return '-';

  const date = new Date(`${dateString}T00:00:00`);

  if (Number.isNaN(date.getTime())) return '-';

  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

function DetailItem({ icon: Icon, label, value }) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
        <Icon className="h-4 w-4" />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-medium text-slate-400">
          {label}
        </p>

        <p className="mt-1 break-words text-sm font-medium text-slate-800">
          {value || '-'}
        </p>
      </div>
    </div>
  );
}

export default function NonMemberDetailModal({
  accessToken,
  visit,
  onClose,
}) {
  const [visitor, setVisitor] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isActive = true;

    const loadVisitorDetail = async () => {
      if (!accessToken || !visit?.idPengunjung) {
        setError('Identitas pengunjung tidak tersedia.');
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError('');

      try {
        const visitors = await getNonMemberVisitors(
          accessToken,
          visit.namaPengunjung
        );

        const selectedVisitor = visitors.find(
          (item) =>
            String(item.id_pengunjung) ===
            String(visit.idPengunjung)
        );

        if (!selectedVisitor) {
          throw new Error(
            'Data detail pengunjung tidak ditemukan.'
          );
        }

        if (isActive) {
          setVisitor(selectedVisitor);
        }
      } catch (err) {
        if (isActive) {
          setError(
            err.message || 'Gagal mengambil detail pengunjung.'
          );
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    loadVisitorDetail();

    return () => {
      isActive = false;
    };
  }, [
    accessToken,
    visit?.idPengunjung,
    visit?.namaPengunjung,
  ]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleEscape);
    };
  }, [onClose]);

  const closeOnBackdrop = (event) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-black/40 p-3 sm:p-5"
      onMouseDown={closeOnBackdrop}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="non-member-detail-title"
        className="my-auto max-h-[85dvh] w-full max-w-[340px] overflow-y-auto rounded-2xl bg-white shadow-xl sm:max-w-lg"
      >
        {/* HEADER */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-4 py-3.5 sm:gap-4 sm:px-6 sm:py-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-600 sm:h-10 sm:w-10">
              <UserRound className="h-5 w-5" />
            </div>

            <div className="min-w-0">
              <h2
                id="non-member-detail-title"
                className="text-base font-semibold text-slate-900"
              >
                Detail Pengunjung
              </h2>

              <p className="mt-0.5 text-xs text-slate-400">
                Informasi profil pengunjung non-member
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Tutup modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* CONTENT */}
        <div className="px-4 py-3.5 sm:px-6 sm:py-5">
          {isLoading ? (
            <div className="flex min-h-52 flex-col items-center justify-center gap-3">
              <LoaderCircle className="h-7 w-7 animate-spin text-zinc-700" />

              <p className="text-sm text-slate-500">
                Memuat detail pengunjung...
              </p>
            </div>
          ) : error ? (
            <div
              role="alert"
              className="flex min-h-44 flex-col items-center justify-center gap-3 text-center"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-50 text-rose-600">
                <AlertCircle className="h-5 w-5" />
              </div>

              <p className="max-w-xs text-sm text-rose-700">
                {error}
              </p>
            </div>
          ) : visitor ? (
            <div className="space-y-3.5 sm:space-y-5">
              {/* IDENTITY */}
              <div className="rounded-xl border border-violet-100 bg-violet-50/60 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">
                      Nama pengunjung
                    </p>

                    <h3 className="mt-1 break-words text-lg font-semibold text-slate-900">
                      {visitor.nama_pengunjung || '-'}
                    </h3>
                  </div>

                  <span className="shrink-0 rounded-full border border-violet-200 bg-white px-2.5 py-1 text-[10px] font-medium text-violet-700">
                    Non-member
                  </span>
                </div>

                <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
                  <Hash className="h-3.5 w-3.5" />
                  ID Pengunjung: {visitor.id_pengunjung}
                </p>
              </div>

              {/* TOTAL VISITS */}
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                <div className="rounded-xl border border-slate-200 p-3 sm:p-3.5">
                  <div className="flex items-center gap-2 text-slate-500">
                    <Users className="h-4 w-4" />
                    <p className="text-[11px] font-medium">
                      Total Kunjungan
                    </p>
                  </div>

                  <p className="mt-2 text-2xl font-semibold text-slate-900">
                    {Number(visitor.total_kunjungan) || 0}
                    <span className="ml-1 text-xs font-normal text-slate-400">
                      kali
                    </span>
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 p-3 sm:p-3.5">
                  <div className="flex items-center gap-2 text-slate-500">
                    <CalendarDays className="h-4 w-4" />
                    <p className="text-[11px] font-medium">
                      Kunjungan Terakhir
                    </p>
                  </div>

                  <p className="mt-2 text-sm font-semibold text-slate-800">
                    {formatDate(visitor.tanggal_kunjungan_terakhir)}
                  </p>
                </div>
              </div>

              {/* PERSONAL INFORMATION */}
              <div className="space-y-4">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Informasi Pribadi
                </h4>

                <DetailItem
                  icon={Phone}
                  label="Nomor Telepon"
                  value={visitor.no_telp}
                />

                <DetailItem
                  icon={UserRound}
                  label="Jenis Kelamin"
                  value={visitor.jenis_kelamin}
                />

                <DetailItem
                  icon={MapPin}
                  label="Alamat"
                  value={visitor.alamat_pengunjung}
                />
              </div>
            </div>
          ) : null}
        </div>

        {/* FOOTER */}
        <div className="flex justify-end border-t border-slate-100 px-4 py-3 sm:px-6 sm:py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-zinc-900 px-5 py-2.5 text-xs font-medium text-white transition hover:bg-zinc-800"
          >
            Tutup
          </button>
        </div>
      </section>
    </div>
  );
}
