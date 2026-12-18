
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CalendarCheck2,
  UserCheck,
  Users,
  Clock3,
  Search,
  Plus,
  LogOut,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';

import { useAuth } from '../../authentication/hooks/useAuth';
import {
  getVisits,
  checkOutVisit,
} from '../api/attendanceApi';
import CheckInMemberModal from '../components/CheckInMemberModal';
import CheckInNonMemberModal from '../components/CheckInNonMemberModal';
import NonMemberDetailModal from '../components/NonMemberDetailModal';

// ==========================================
// INITIAL STATE
// ==========================================

const INITIAL_SUMMARY = {
  kunjungan_hari_ini: 0,
  member: 0,
  non_member: 0,
  sedang_berkunjung: 0,
};

const INITIAL_PAGINATION = {
  page: 1,
  limit: 8,
  total_data: 0,
  total_pages: 1,
};

// ==========================================
// DATA MAPPER
// Menyesuaikan response backend dengan UI
// ==========================================

function normalizeTime(value) {
  if (!value) return '';

  return String(value)
    .replace(/\s*WIB$/i, '')
    .slice(0, 5);
}

function mapAttendanceItem(item) {
  return {
    idKunjungan: String(item.id_kunjungan ?? ''),
    idPengunjung: item.id_pengunjung,
    idMembership: item.id_membership ?? null,
    namaPengunjung: item.nama_pengunjung ?? '-',

    statusPengunjung:
      String(item.status_pengunjung).toLowerCase() === 'membership'
        ? 'Member'
        : 'Non-member',

    pilihanPaket: item.nama_paket ?? '-',
    nomorLoker: item.nomor_loker || '-',
    tanggal: item.tanggal_kunjungan ?? '',
    waktuCheckIn: normalizeTime(item.waktu_check_in),
    waktuCheckOut: item.waktu_check_out
      ? normalizeTime(item.waktu_check_out)
      : null,

    statusKunjungan:
      item.status_kunjungan ??
      (item.waktu_check_out ? 'Selesai' : 'Aktif'),
  };
}

// ==========================================
// HELPER
// ==========================================

const formatDate = (value) => {
  if (!value) return '-';

  const [year, month, day] = value.split('-').map(Number);

  return new Date(year, month - 1, day).toLocaleDateString(
    'id-ID',
    {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }
  );
};

// ==========================================
// SUMMARY CARD
// ==========================================

function SummaryCard({ title, value, icon: Icon, variant }) {
  const iconStyles = {
    total: 'bg-slate-100 text-slate-700',
    member: 'bg-zinc-900 text-[#FDD103]',
    nonMember: 'bg-slate-100 text-slate-600',
    active: 'bg-teal-50 text-teal-600',
  };

  return (
    <div className="min-w-0 rounded-xl border border-slate-200/80 bg-white p-3 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-medium text-slate-500 sm:text-[13px]">
          {title}
        </p>

        <div
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg sm:h-10 sm:w-10 ${iconStyles[variant]}`}
        >
          <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
        </div>
      </div>

      <p className="mt-2 text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
        {value}
      </p>
    </div>
  );
}

// ==========================================
// BADGES
// ==========================================

function VisitorBadge({ status }) {
  const isMember = status === 'Member';

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-medium ${
        isMember
          ? 'border-zinc-200 bg-zinc-100 text-zinc-700'
          : 'border-violet-200 bg-violet-50 text-violet-700'
      }`}
    >
      {status}
    </span>
  );
}

function AttendanceStatus({ isActive }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-medium ${
        isActive
          ? 'border-teal-200 bg-teal-50 text-teal-700'
          : 'border-slate-200 bg-slate-100 text-slate-600'
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          isActive ? 'bg-teal-500' : 'bg-slate-400'
        }`}
      />

      {isActive ? 'Sedang Berkunjung' : 'Selesai'}
    </span>
  );
}

// ==========================================
// MAIN PAGE
// ==========================================

export default function AttendancePage() {
  const navigate = useNavigate();
  const { accessToken } = useAuth();

  // Data dari backend.
  const [attendance, setAttendance] = useState([]);
  const [summary, setSummary] = useState(INITIAL_SUMMARY);
  const [pagination, setPagination] = useState(INITIAL_PAGINATION);

  // Filter dan pencarian.
  const [search, setSearch] = useState('');
  const [quickFilter, setQuickFilter] = useState('Semua');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // Loading dan error.
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  // Modal check-in (akan dikerjakan di checkpoint berikutnya).
  const [showCheckInModal, setShowCheckInModal] = useState(false);
  const [checkInType, setCheckInType] = useState('member');
  // Check-out state
  const [selectedVisitForCheckout, setSelectedVisitForCheckout] =
    useState(null);

  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [selectedNonMemberVisit, setSelectedNonMemberVisit] =
  useState(null);
  const [checkoutError, setCheckoutError] = useState('');
  const pageLoading = Boolean(accessToken) && isLoading;

  const pageError = !accessToken
  ? 'Access token tidak tersedia. Silakan login kembali.'
  : error;

  // ==========================================
  // FETCH ATTENDANCE API
  // ==========================================

  useEffect(() => {
  if (!accessToken) return;

  let isActive = true;

    const loadAttendance = async () => {
      setIsLoading(true);
      setError('');

      try {
        const result = await getVisits(accessToken, {
          page: currentPage,
          search,
          filter: quickFilter,
          tanggalMulai: dateFrom,
          tanggalAkhir: dateTo,
        });

        if (!isActive) return;

        setAttendance(
          Array.isArray(result.visits)
            ? result.visits.map(mapAttendanceItem)
            : []
        );

        setSummary({
          kunjungan_hari_ini: Number(
            result.summary?.kunjungan_hari_ini ?? 0
          ),
          member: Number(result.summary?.member ?? 0),
          non_member: Number(result.summary?.non_member ?? 0),
          sedang_berkunjung: Number(
            result.summary?.sedang_berkunjung ?? 0
          ),
        });

        setPagination({
          page: Number(result.pagination?.page) || 1,
          limit: Number(result.pagination?.limit) || 8,
          total_data: Number(result.pagination?.total_data) || 0,
          total_pages: Math.max(
            1,
            Number(result.pagination?.total_pages) || 1
          ),
        });
      } catch (err) {
        if (!isActive) return;

        setAttendance([]);
        setError(
          err.message || 'Gagal mengambil data kehadiran.'
        );
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    loadAttendance();

    return () => {
      isActive = false;
    };
  }, [
    accessToken,
    currentPage,
    search,
    quickFilter,
    dateFrom,
    dateTo,
    refreshKey,
  ]);

  // ==========================================
  // PAGINATION
  // ==========================================

  const totalPages = Math.max(
    1,
    Number(pagination.total_pages) || 1
  );

  const safePage = Math.min(currentPage, totalPages);
  const pageSize = Number(pagination.limit) || 8;
  const totalData = Number(pagination.total_data) || 0;

  const startItem =
    totalData === 0
      ? 0
      : (safePage - 1) * pageSize + 1;

  const endItem = Math.min(
    safePage * pageSize,
    totalData
  );

  // ==========================================
  // FILTER HANDLERS
  // ==========================================

  const resetFilters = () => {
    setSearch('');
    setQuickFilter('Semua');
    setDateFrom('');
    setDateTo('');
    setCurrentPage(1);
  };


const handleFilterChange = (filter) => {
  setQuickFilter(filter);
  setCurrentPage(1);
};

// ==========================================
// CHECK-OUT HANDLER
// ==========================================

const handleCheckOut = async () => {
  if (!selectedVisitForCheckout || !accessToken || isCheckingOut) {
    return;
  }

  setIsCheckingOut(true);
  setCheckoutError('');

  try {
    await checkOutVisit(
      accessToken,
      selectedVisitForCheckout.idKunjungan
    );

    // Tutup modal setelah backend berhasil.
    setSelectedVisitForCheckout(null);

    // Refresh summary dan riwayat Attendance.
    setRefreshKey((key) => key + 1);
  } catch (err) {
    setCheckoutError(
      err.message || 'Gagal memproses Check-out.'
    );
  } finally {
    setIsCheckingOut(false);
  }
};


  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="space-y-5">

      {/* HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Kehadiran
          </h1>

          <p className="mt-1 text-[13px] text-slate-500">
            Catat kunjungan dan pantau aktivitas pengunjung Summit Gym.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setCheckInType('member');
            setShowCheckInModal(true);
          }}
          className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-zinc-900 px-4 py-2.5 text-[13px] font-medium text-white transition hover:bg-zinc-800 sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          Check-in Pengunjung
        </button>
      </div>

      {/* SUMMARY */}
      <div className="grid grid-cols-2 gap-2 sm:gap-3 xl:grid-cols-4">
        <SummaryCard
          title="Kunjungan Hari Ini"
          value={summary.kunjungan_hari_ini}
          icon={CalendarCheck2}
          variant="total"
        />

        <SummaryCard
          title="Member"
          value={summary.member}
          icon={UserCheck}
          variant="member"
        />

        <SummaryCard
          title="Non-member"
          value={summary.non_member}
          icon={Users}
          variant="nonMember"
        />

        <SummaryCard
          title="Sedang Berkunjung"
          value={summary.sedang_berkunjung}
          icon={Clock3}
          variant="active"
        />
      </div>

      {/* FILTER SECTION */}
      <div className="rounded-xl border border-slate-200/80 bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-4">

          {/* QUICK FILTER */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'Semua', label: 'Semua' },
              {
                id: 'Sedang Berkunjung',
                label: `Sedang Berkunjung (${summary.sedang_berkunjung})`,
              },
              { id: 'Member', label: 'Member' },
              { id: 'Non-member', label: 'Non-member' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleFilterChange(tab.id)}
                className={`rounded-lg px-3 py-2 text-[12px] font-medium transition ${
                  quickFilter === tab.id
                    ? 'bg-zinc-900 text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* SEARCH AND DATE FILTER */}
          <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

              <input
                type="text"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Cari nama atau nomor loker..."
                className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-[12px] text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-zinc-400 focus:ring-2 focus:ring-zinc-100"
              />
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <span className="text-[12px] font-medium text-slate-500">
                Tanggal:
              </span>

              <div className="flex min-w-0 items-center gap-2">
                <input
                  type="date"
                  value={dateFrom}
                  max={dateTo || undefined}
                  onChange={(event) => {
                    setDateFrom(event.target.value);
                    setCurrentPage(1);
                  }}
                  aria-label="Tanggal mulai"
                  className="h-10 min-w-0 flex-1 rounded-lg border border-slate-200 px-2 text-[12px] text-slate-600 outline-none focus:border-zinc-400 sm:w-36 sm:flex-none"
                />

                <span className="text-slate-400">–</span>

                <input
                  type="date"
                  value={dateTo}
                  min={dateFrom || undefined}
                  onChange={(event) => {
                    setDateTo(event.target.value);
                    setCurrentPage(1);
                  }}
                  aria-label="Tanggal akhir"
                  className="h-10 min-w-0 flex-1 rounded-lg border border-slate-200 px-2 text-[12px] text-slate-600 outline-none focus:border-zinc-400 sm:w-36 sm:flex-none"
                />
              </div>

              {(search ||
                quickFilter !== 'Semua' ||
                dateFrom ||
                dateTo) && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-[12px] font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                >
                  <X className="h-3.5 w-3.5" />
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ATTENDANCE TABLE */}
      <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white">

        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Riwayat Kehadiran
            </h2>

            <p className="mt-0.5 text-[11px] text-slate-400">
              Daftar kunjungan member dan non-member.
            </p>
          </div>

          <span className="text-[11px] text-slate-500">
            {totalData} kunjungan
          </span>
        </div>

        {/* LOADING */}
        {pageLoading ? (
          <div
            role="status"
            className="flex flex-col items-center justify-center gap-3 px-5 py-16"
          >
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-zinc-900" />

            <p className="text-xs text-slate-500">
              Memuat data kehadiran...
            </p>
          </div>

        ) : pageError ? (

          /* ERROR */
          <div
            role="alert"
            className="px-5 py-16 text-center"
          >
            <p className="text-sm font-semibold text-rose-700">
              Gagal memuat data kehadiran
            </p>

            <p className="mt-2 text-xs text-slate-500">
              {pageError}
            </p>

            <button
              type="button"
              onClick={() => setRefreshKey((key) => key + 1)}
              className="mt-4 rounded-lg bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800"
            >
              Coba Lagi
            </button>
          </div>

        ) : attendance.length === 0 ? (

          /* EMPTY STATE */
          <div className="px-5 py-16 text-center">
            <CalendarCheck2 className="mx-auto h-9 w-9 text-slate-300" />

            <h3 className="mt-3 text-sm font-semibold text-slate-700">
              Tidak ada data kehadiran
            </h3>

            <p className="mt-1 text-xs text-slate-400">
              Belum ada kunjungan yang sesuai dengan filter.
            </p>

            {(search ||
              quickFilter !== 'Semua' ||
              dateFrom ||
              dateTo) && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 text-xs font-medium text-zinc-800 underline underline-offset-4"
              >
                Reset filter
              </button>
            )}
          </div>

        ) : (
          <>
            {/* DESKTOP TABLE */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[850px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    <th className="px-5 py-3">Pengunjung</th>
                    <th className="px-4 py-3">Kategori</th>
                    <th className="px-4 py-3">Paket</th>
                    <th className="px-4 py-3">Loker</th>
                    <th className="px-4 py-3">Waktu Kunjungan</th>
                    <th className="px-5 py-3">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100 text-[12.5px]">
                  {attendance.map((item) => {
                    const isActive = item.waktuCheckOut === null;

                    return (
                      <tr
                        key={item.idKunjungan}
                        className="transition hover:bg-slate-50/70"
                      >
                        <td className="px-5 py-3">
                          {item.statusPengunjung === 'Member' && item.idMembership ? (
  <button
    type="button"
    onClick={() => navigate(`/members/${item.idMembership}`)}
    className="text-left font-semibold text-slate-800 transition hover:text-teal-700 hover:underline"
  >
    {item.namaPengunjung}
  </button>
) : item.statusPengunjung === 'Non-member' && item.idPengunjung ? (
  <button
    type="button"
    onClick={() => setSelectedNonMemberVisit(item)}
    className="text-left font-semibold text-slate-800 transition hover:text-violet-700 hover:underline"
  >
    {item.namaPengunjung}
  </button>
) : (
  <p className="font-semibold text-slate-800">
    {item.namaPengunjung}
  </p>
)}

                          <p className="mt-0.5 text-[10.5px] text-slate-400">
                            KNJ-{item.idKunjungan}
                          </p>
                        </td>

                        <td className="px-4 py-3">
                          <VisitorBadge status={item.statusPengunjung} />
                        </td>

                        <td className="px-4 py-3 text-slate-600">
                          {item.pilihanPaket}
                        </td>

                        <td className="px-4 py-3 text-slate-600">
                          {item.nomorLoker}
                        </td>

                        <td className="px-4 py-3">
                          <p className="font-medium text-slate-700">
                            {formatDate(item.tanggal)}
                          </p>

                          <p className="mt-0.5 text-[11px] text-slate-400">
                            {item.waktuCheckIn || '-'} –{' '}
                            {item.waktuCheckOut || 'Sekarang'}
                          </p>
                        </td>

                        <td className="px-5 py-3">
  <div className="flex flex-col items-start gap-2">
    <AttendanceStatus isActive={isActive} />

    {isActive && (
      <button
        type="button"
        onClick={() => {
          setCheckoutError('');
          setSelectedVisitForCheckout(item);
        }}
        className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-600 transition hover:text-rose-800"
      >
        <LogOut className="h-3.5 w-3.5" />
        Check-out
      </button>
    )}
  </div>
</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* MOBILE CARDS */}
            <div className="divide-y divide-slate-100 md:hidden">
              {attendance.map((item) => {
                const isActive = item.waktuCheckOut === null;

                return (
                  <div
                    key={item.idKunjungan}
                    className="space-y-3 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        {item.statusPengunjung === 'Member' && item.idMembership ? (
  <button
    type="button"
    onClick={() => navigate(`/members/${item.idMembership}`)}
    className="break-words text-left text-[13px] font-semibold text-slate-900 hover:text-teal-700 hover:underline"
  >
    {item.namaPengunjung}
  </button>
) : item.statusPengunjung === 'Non-member' && item.idPengunjung ? (
  <button
    type="button"
    onClick={() => setSelectedNonMemberVisit(item)}
    className="break-words text-left text-[13px] font-semibold text-slate-900 hover:text-violet-700 hover:underline"
  >
    {item.namaPengunjung}
  </button>
) : (
  <p className="break-words text-[13px] font-semibold text-slate-900">
    {item.namaPengunjung}
  </p>
)}

                        <p className="mt-0.5 text-[10px] text-slate-400">
                          KNJ-{item.idKunjungan}
                        </p>
                      </div>

                      <VisitorBadge status={item.statusPengunjung} />
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-[11px]">
                      <div>
                        <p className="text-slate-400">Paket</p>
                        <p className="mt-1 font-medium text-slate-700">
                          {item.pilihanPaket}
                        </p>
                      </div>

                      <div>
                        <p className="text-slate-400">Loker</p>
                        <p className="mt-1 font-medium text-slate-700">
                          {item.nomorLoker}
                        </p>
                      </div>

                      <div>
                        <p className="text-slate-400">Tanggal</p>
                        <p className="mt-1 font-medium text-slate-700">
                          {formatDate(item.tanggal)}
                        </p>
                      </div>

                      <div>
                        <p className="text-slate-400">Jam kunjungan</p>
                        <p className="mt-1 font-medium text-slate-700">
                          {item.waktuCheckIn || '-'} –{' '}
                          {item.waktuCheckOut || 'Sekarang'}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
  <AttendanceStatus isActive={isActive} />

  {isActive && (
    <button
      type="button"
      onClick={() => {
        setCheckoutError('');
        setSelectedVisitForCheckout(item);
      }}
      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 px-3 py-2 text-[11px] font-medium text-rose-600 transition hover:bg-rose-50"
    >
      <LogOut className="h-3.5 w-3.5" />
      Check-out
    </button>
  )}
</div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* PAGINATION */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-3 sm:px-5">
          <p className="text-[11px] text-slate-500">
            Menampilkan {startItem}–{endItem} dari {totalData} kunjungan
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isLoading || safePage <= 1}
              onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Halaman sebelumnya"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <span className="min-w-16 text-center text-[11px] font-medium text-slate-600">
              {safePage} / {totalPages}
            </span>

            <button
              type="button"
              disabled={isLoading || safePage >= totalPages}
              onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Halaman berikutnya"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* CHECK-IN MEMBER */}
{showCheckInModal && checkInType === 'member' && (
  <CheckInMemberModal
    accessToken={accessToken}
    onClose={() => setShowCheckInModal(false)}
    onSuccess={() => setRefreshKey((key) => key + 1)}
    onSwitchToNonMember={() => setCheckInType('nonMember')}
  />
)}

{/* CHECK-IN NON-MEMBER */}
{showCheckInModal && checkInType === 'nonMember' && (
  <CheckInNonMemberModal
    accessToken={accessToken}
    onClose={() => setShowCheckInModal(false)}
    onSuccess={() => setRefreshKey((key) => key + 1)}
    onSwitchToMember={() => setCheckInType('member')}
  />
)}

{/* NON-MEMBER DETAIL MODAL */}
{selectedNonMemberVisit && (
  <NonMemberDetailModal
    accessToken={accessToken}
    visit={selectedNonMemberVisit}
    onClose={() => setSelectedNonMemberVisit(null)}
  />
)}


{/* CHECK-OUT CONFIRMATION MODAL */}
{selectedVisitForCheckout && (
  <div
    className="fixed inset-0 z-[110] flex items-center justify-center bg-black/40 p-4"
    onMouseDown={(event) => {
      if (
        event.target === event.currentTarget &&
        !isCheckingOut
      ) {
        setSelectedVisitForCheckout(null);
        setCheckoutError('');
      }
    }}
  >
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-title"
      className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl sm:p-6"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-50">
          <LogOut className="h-5 w-5 text-rose-600" />
        </div>

        <div className="min-w-0 flex-1">
          <h2
            id="checkout-title"
            className="text-base font-semibold text-slate-900"
          >
            Konfirmasi Check-out
          </h2>

          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            Apakah kamu yakin ingin mengakhiri kunjungan pengunjung ini?
          </p>
        </div>

        <button
          type="button"
          disabled={isCheckingOut}
          onClick={() => {
            setSelectedVisitForCheckout(null);
            setCheckoutError('');
          }}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 disabled:opacity-40"
          aria-label="Tutup"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-3">
        <p className="text-sm font-semibold text-slate-800">
          {selectedVisitForCheckout.namaPengunjung}
        </p>

        <p className="mt-1 text-[11px] text-slate-500">
          ID Kunjungan: KNJ-{selectedVisitForCheckout.idKunjungan}
        </p>

        <p className="mt-1 text-[11px] text-slate-500">
          {selectedVisitForCheckout.statusPengunjung}
          {' · '}
          {selectedVisitForCheckout.pilihanPaket}
        </p>

        <p className="mt-1 text-[11px] text-slate-500">
          Check-in: {selectedVisitForCheckout.waktuCheckIn}
        </p>
      </div>

      {checkoutError && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3"
        >
          <p className="text-xs text-rose-700">
            {checkoutError}
          </p>
        </div>
      )}

      <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          disabled={isCheckingOut}
          onClick={() => {
            setSelectedVisitForCheckout(null);
            setCheckoutError('');
          }}
          className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40"
        >
          Batal
        </button>

        <button
          type="button"
          disabled={isCheckingOut}
          onClick={handleCheckOut}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-rose-600 px-4 py-2.5 text-xs font-medium text-white hover:bg-rose-700 disabled:opacity-50"
        >
          {isCheckingOut ? (
            'Memproses...'
          ) : (
            <>
              <LogOut className="h-4 w-4" />
              Ya, Check-out
            </>
          )}
        </button>
      </div>
    </div>
  </div>
)}

    </div>
  );
}
