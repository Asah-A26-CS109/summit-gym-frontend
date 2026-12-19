
import { useEffect, useState } from 'react';
import {
  Search,
  UserRound,
  X,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  LockKeyhole,
} from 'lucide-react';

import { getMembers } from '../../members/api/memberApi';
import { checkInMember } from '../api/attendanceApi';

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

function MembershipBadge({ status }) {
  const normalizedStatus = String(status || '').toLowerCase();

  const styles = {
    aktif: 'bg-teal-50 text-teal-700 border-teal-200',
    'segera berakhir': 'bg-amber-50 text-amber-700 border-amber-200',
    kadaluwarsa: 'bg-rose-50 text-rose-700 border-rose-200',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-medium ${
        styles[normalizedStatus] ||
        'bg-slate-100 text-slate-600 border-slate-200'
      }`}
    >
      {status || 'Status tidak tersedia'}
    </span>
  );
}

export default function CheckInMemberModal({
  accessToken,
  onClose,
  onSuccess,
  onSwitchToNonMember,
}) {
  const [members, setMembers] = useState([]);
  const [selectedMember, setSelectedMember] = useState(null);

  const [searchInput, setSearchInput] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);

  const [locker, setLocker] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [error, setError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [success, setSuccess] = useState(false);

  // Ambil daftar Member saat modal dibuka.
  useEffect(() => {
    let isActive = true;

    const loadMembers = async () => {
      try {
        const result = await getMembers(accessToken, {
          page: 1,
        });

        if (!isActive) return;

        setMembers(result.members || []);
      } catch (err) {
        if (!isActive) return;

        setError(
          err.message || 'Gagal mengambil daftar Member.'
        );
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    if (accessToken) {
      loadMembers();
    }

    return () => {
      isActive = false;
    };
  }, [accessToken]);

  // Cari Member melalui GET /members.
  const handleSearch = async (event) => {
    event.preventDefault();

    setIsSearching(true);
    setError('');
    setSelectedMember(null);

    try {
      const result = await getMembers(accessToken, {
        page: 1,
        nama: searchInput.trim(),
      });

      setMembers(result.members || []);
    } catch (err) {
      setMembers([]);
      setError(
        err.message || 'Gagal mencari Member.'
      );
    } finally {
      setIsSearching(false);
    }
  };

  // Pilih Member.
  const handleSelectMember = (member) => {
    const isExpired =
      String(member.status).toLowerCase() === 'kadaluwarsa';

    if (isExpired) return;

    setSelectedMember(member);
    setSubmitError('');
  };

  // Simpan Check-in Member.
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!selectedMember) {
      setSubmitError('Pilih Member terlebih dahulu.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');

    try {
      await checkInMember(accessToken, {
        id_membership: Number(selectedMember.idMembership),
        nomor_loker: locker.trim() || null,
      });

      setSuccess(true);
      onSuccess?.();
    } catch (err) {
      setSubmitError(
        err.message || 'Check-in Member gagal diproses.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-3 sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkin-member-title"
        className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        {/* HEADER */}
        <div className="flex items-start justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
          <div>
            <h2
              id="checkin-member-title"
              className="text-lg font-semibold text-slate-900"
            >
              Check-in Member
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Pilih Member yang akan melakukan kunjungan.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40"
            aria-label="Tutup modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {success ? (
          /* SUCCESS STATE */
          <div className="px-5 py-12 text-center sm:px-6">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-teal-50">
              <CheckCircle2 className="h-8 w-8 text-teal-600" />
            </div>

            <h3 className="mt-4 text-lg font-semibold text-slate-900">
              Check-in Berhasil!
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Kunjungan Member {selectedMember?.nama} berhasil dicatat.
            </p>

            <button
              type="button"
              onClick={onClose}
              className="mt-6 w-full rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800"
            >
              Selesai
            </button>
          </div>
               ) : (
          <>
            {/* VISITOR CATEGORY */}
            <div className="grid grid-cols-2 gap-1 border-b border-slate-100 bg-slate-50 p-3">
              <button
                type="button"
                className="rounded-lg bg-white px-3 py-2.5 text-sm font-semibold text-slate-900 shadow-sm ring-1 ring-slate-200"
              >
                Member
              </button>

              <button
                type="button"
                onClick={onSwitchToNonMember}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-white"
              >
                Non-member
              </button>
            </div>

            {/* SEARCH */}
            <div className="border-b border-slate-100 p-5 sm:px-6">
              <form
                onSubmit={handleSearch}
                className="flex gap-2"
              >
                <div className="relative min-w-0 flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                  <input
                    type="text"
                    value={searchInput}
                    onChange={(event) =>
                      setSearchInput(event.target.value)
                    }
                    placeholder="Cari nama Member..."
                    className="h-10 w-full rounded-lg border border-slate-200 pl-9 pr-3 text-sm outline-none focus:border-zinc-400 focus:ring-2 focus:ring-zinc-100"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSearching}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-zinc-900 px-4 text-xs font-medium text-white transition hover:bg-zinc-800 disabled:opacity-50"
                >
                  {isSearching ? (
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                  ) : (
                    'Cari'
                  )}
                </button>
              </form>

              <p className="mt-2 text-[11px] text-slate-400">
                Cari berdasarkan nama Member yang sudah terdaftar.
              </p>
            </div>

            {/* MEMBER LIST */}
            <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:px-6">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-xs font-semibold text-slate-700">
                  Daftar Member
                </h3>

                <span className="text-[11px] text-slate-400">
                  {members.length} hasil
                </span>
              </div>

              {isLoading || isSearching ? (
                <div className="flex flex-col items-center justify-center gap-2 py-12">
                  <LoaderCircle className="h-7 w-7 animate-spin text-slate-400" />

                  <p className="text-xs text-slate-500">
                    {isLoading ? 'Memuat Member...' : 'Mencari Member...'}
                  </p>
                </div>
              ) : error ? (
                <div className="py-10 text-center">
                  <AlertCircle className="mx-auto h-8 w-8 text-rose-400" />

                  <p className="mt-2 text-sm font-medium text-slate-700">
                    Gagal mengambil data
                  </p>

                  <p className="mt-1 text-xs text-rose-600">
                    {error}
                  </p>
                </div>
              ) : members.length === 0 ? (
                <div className="py-12 text-center">
                  <UserRound className="mx-auto h-9 w-9 text-slate-300" />

                  <p className="mt-3 text-sm font-medium text-slate-700">
                    Member tidak ditemukan
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    Coba gunakan nama yang berbeda.
                  </p>
                </div>
              ) : (
                
<div className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200">
  {members.map((member) => {
    const isExpired =
      String(member.status).toLowerCase() === 'kadaluwarsa';

    const isSelected =
      selectedMember?.idMembership === member.idMembership;

    return (
      <button
        key={member.idMembership}
        type="button"
        disabled={isExpired}
        aria-pressed={isSelected}
        onClick={() => handleSelectMember(member)}
        className={`flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left transition ${
          isSelected
            ? 'bg-teal-50/60'
            : 'bg-white hover:bg-slate-50'
        } ${
          isExpired
            ? 'cursor-not-allowed opacity-50'
            : ''
        }`}
      >
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100">
            <UserRound className="h-4 w-4 text-slate-500" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2">
              <p className="text-xs font-semibold text-slate-800">
                {member.nama}
              </p>

              <span className="text-[10px] text-slate-400">
                {member.nomorKartu || member.id}
              </span>
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
              <MembershipBadge status={member.status} />

              <span className="text-[10px] text-slate-500">
                {member.paket}
              </span>

              <span className="text-[10px] text-slate-400">
                · Sampai {formatDate(member.tanggalBerakhir)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {isExpired ? (
            <span className="hidden text-[10px] text-rose-600 sm:inline">
              Kedaluwarsa
            </span>
          ) : null}

          {isSelected ? (
            <CheckCircle2 className="h-5 w-5 text-teal-600" />
          ) : (
            <span className="h-4 w-4 rounded-full border border-slate-300" />
          )}
        </div>
      </button>
    );
  })}
</div>

              )}
            </div>

            {/* SELECTED MEMBER & LOCKER */}
            <form
              onSubmit={handleSubmit}
              className="border-t border-slate-100 bg-slate-50/70 p-5 sm:px-6"
            >
              {selectedMember ? (
                <div className="mb-4 rounded-lg border border-teal-200 bg-teal-50 p-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-600" />

                    <p className="text-xs font-semibold text-teal-800">
                      Member dipilih
                    </p>
                  </div>

                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {selectedMember.nama}
                  </p>

                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {selectedMember.paket} · {selectedMember.nomorKartu}
                  </p>
                </div>
              ) : (
                <p className="mb-4 text-xs text-slate-400">
                  Pilih Member terlebih dahulu untuk melanjutkan.
                </p>
              )}

              <label
                htmlFor="member-locker"
                className="mb-2 block text-xs font-medium text-slate-700"
              >
                Nomor Loker
                <span className="ml-1 font-normal text-slate-400">
                  (Opsional)
                </span>
              </label>

              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                <input
                  id="member-locker"
                  type="text"
                  value={locker}
                  onChange={(event) => setLocker(event.target.value)}
                  placeholder="Contoh: L-10"
                  disabled={!selectedMember || isSubmitting}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-zinc-400 disabled:bg-slate-100"
                />
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2"
                >
                  <p className="text-xs text-rose-700">
                    {submitError}
                  </p>
                </div>
              )}

              <button
                type="submit"
                disabled={!selectedMember || isSubmitting}
                className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-zinc-900 px-4 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {isSubmitting ? (
                  <>
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                    Memproses...
                  </>
                ) : (
                  'Simpan Check-in'
                )}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
