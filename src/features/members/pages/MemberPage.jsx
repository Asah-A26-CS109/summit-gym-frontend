
import { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  ChevronLeft,
  ChevronRight,
  Edit3,
  UserX,
  X,
  ArrowRight,
  CheckCircle2,
  Clock,
  AlertCircle,
  Sparkles,
  Dumbbell,
} from 'lucide-react';

const STATUS_OPTIONS = [
  'Aktif',
  'Segera Berakhir',
  'Kadaluwarsa',
];

const PACKAGE_OPTIONS = [
  'Gym',
  'Gym + Treadmill',
];

// Menyamakan format nama paket untuk proses filter.
function normalizePackageName(name = '') {
  return String(name).replace(/\s+/g, '').toLowerCase();
}

function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
}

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

function MembershipBadge({ status }) {
  const styles = {
    Aktif: 'bg-teal-50 text-teal-700 border-teal-200',
    'Segera Berakhir': 'bg-amber-50 text-amber-800 border-amber-200',
    Kadaluwarsa: 'bg-rose-50 text-rose-700 border-rose-200',
  };

  const icons = {
    Aktif: <CheckCircle2 className="w-3.5 h-3.5" />,
    'Segera Berakhir': <Clock className="w-3.5 h-3.5" />,
    Kadaluwarsa: <AlertCircle className="w-3.5 h-3.5" />,
  };

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-1 rounded-full border text-[11.5px] font-medium whitespace-nowrap ${
        styles[status] || 'bg-slate-100 text-slate-600 border-slate-200'
      }`}
    >
      {icons[status]}
      {status || 'Belum tersedia'}
    </span>
  );
}

function RiskBadge({ risk }) {
  const styles = {
    Rendah: 'bg-teal-50 text-teal-800 border-teal-200',
    Sedang: 'bg-amber-50 text-amber-800 border-amber-200',
    Tinggi: 'bg-rose-50 text-rose-800 border-rose-200',
  };

  if (!risk) {
    return (
      <span className="text-[11.5px] text-slate-400">
        Belum tersedia
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-1 rounded-md border text-[11.5px] font-medium whitespace-nowrap ${
        styles[risk] || 'bg-slate-100 text-slate-700 border-slate-200'
      }`}
    >
      <Sparkles className="w-3 h-3" />
      {risk}
    </span>
  );
}

function PackageBadge({ paket = '-' }) {
  const isPlus = paket.toLowerCase().includes('treadmill');

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[12px] font-medium max-w-full ${
        isPlus
          ? 'bg-zinc-900 text-white border-zinc-900'
          : 'bg-zinc-100 text-zinc-700 border-zinc-200'
      }`}
    >
      <Dumbbell
        className={`w-3 h-3 shrink-0 ${
          isPlus ? 'text-[#FDD103]' : 'opacity-70'
        }`}
      />
      <span className="break-words">{paket}</span>
    </span>
  );
}

function MemberPage({
  members = [],
  isLoading = false,
  error = '',
  onSelectMember = () => {},
  onAddMember = () => {},
  onEditMember = () => {},
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [packageFilter, setPackageFilter] = useState('Semua');
  const [currentPage, setCurrentPage] = useState(1);

  const pageSize = 8;

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('Semua');
    setPackageFilter('Semua');
    setCurrentPage(1);
  };

  // Search dan filter Member.
  const filteredMembers = useMemo(() => {
    return members.filter((member) => {
      const query = search.trim().toLowerCase();

      if (query) {
        const matchesName = (member.nama || '')
          .toLowerCase()
          .includes(query);

        const matchesId = (member.id || '')
          .toLowerCase()
          .includes(query);

        const matchesPhone = String(member.telepon || '')
          .toLowerCase()
          .includes(query);

        if (!matchesName && !matchesId && !matchesPhone) {
          return false;
        }
      }

      if (
        statusFilter !== 'Semua' &&
        member.status !== statusFilter
      ) {
        return false;
      }

      if (
        packageFilter !== 'Semua' &&
        normalizePackageName(member.paket) !==
          normalizePackageName(packageFilter)
      ) {
        return false;
      }

      return true;
    });
  }, [members, search, statusFilter, packageFilter]);

  // Pagination.
  const totalPages = Math.max(
    1,
    Math.ceil(filteredMembers.length / pageSize)
  );

  const safePage = Math.min(currentPage, totalPages);

  const paginatedMembers = filteredMembers.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  // Jumlah masing-masing status.
  const statusTabs = [
    {
      id: 'Semua',
      label: 'Semua',
      count: members.length,
    },
    ...STATUS_OPTIONS.map((status) => ({
      id: status,
      label: status,
      count: members.filter(
        (member) => member.status === status
      ).length,
    })),
  ];

  return (
    <div className="space-y-5 min-w-0 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-[24px] lg:text-[26px] font-semibold text-slate-900 tracking-tight">
            Data Member
          </h1>

          <p className="text-[13.5px] text-slate-500 mt-0.5">
            Kelola informasi anggota dan pantau status membership bulanan.
          </p>
        </div>

        <button
          type="button"
          onClick={onAddMember}
          className="w-full sm:w-auto px-4 py-2.5 rounded-lg bg-[#18181B] hover:bg-zinc-800 text-white font-medium text-[13.5px] flex items-center justify-center gap-1.5 transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
          Tambah Member
        </button>
      </div>

      {/* Status Tabs */}
      <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
        {statusTabs.map((tab) => {
          const active = statusFilter === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setStatusFilter(tab.id);
                setCurrentPage(1);
              }}
              className={`min-w-0 px-3 py-2 rounded-lg border text-[12.5px] sm:text-[13px] font-medium flex items-center justify-center gap-2 transition-all ${
                active
                  ? 'bg-white border-slate-300 text-slate-900 shadow-sm'
                  : 'bg-slate-100 border-transparent text-slate-600 hover:bg-slate-200'
              }`}
            >
              <span className="truncate">{tab.label}</span>

              <span
                className={`shrink-0 text-[11px] px-1.5 py-0.5 rounded-full ${
                  active
                    ? 'bg-slate-100 text-slate-800'
                    : 'bg-white/70 text-slate-500'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search and Filters */}
      <div className="grid grid-cols-2 sm:grid-cols-2 gap-2">
        <div className="relative col-span-2 sm:col-span-1 min-w-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />

          <input
            type="text"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setCurrentPage(1);
            }}
            placeholder="Cari nama, ID, telepon..."
            className="w-full min-w-0 pl-9 pr-9 py-2.5 text-[13px] bg-white border border-zinc-200 rounded-lg text-zinc-800 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900"
          />

          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCurrentPage(1);
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              aria-label="Hapus pencarian"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <select
          value={packageFilter}
          onChange={(event) => {
            setPackageFilter(event.target.value);
            setCurrentPage(1);
          }}
          className="w-full min-w-0 px-2.5 sm:px-3 py-2.5 text-[12.5px] sm:text-[13px] bg-white border border-slate-200 rounded-lg text-slate-700"
          aria-label="Filter paket"
        >
          <option value="Semua">Semua Paket</option>

          {PACKAGE_OPTIONS.map((paket) => (
            <option key={paket} value={paket}>
              {paket}
            </option>
          ))}
        </select>
      </div>

      {/* Member List Container */}
      <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden min-w-0">
        {isLoading ? (
          <div
            role="status"
            className="p-10 sm:p-14 text-center space-y-3"
          >
            <div className="mx-auto h-7 w-7 rounded-full border-2 border-slate-200 border-t-zinc-900 animate-spin" />

            <p className="text-[13px] text-slate-500">
              Memuat data member...
            </p>
          </div>
        ) : error ? (
          <div
            role="alert"
            className="p-8 sm:p-12 text-center space-y-2"
          >
            <h3 className="text-[15px] font-semibold text-rose-700">
              Gagal Memuat Data Member
            </h3>

            <p className="text-[13px] text-slate-500">
              {error}
            </p>
          </div>
        ) : filteredMembers.length === 0 ? (
          /* Empty State */
          <div className="p-8 sm:p-12 text-center max-w-sm mx-auto space-y-2.5">
            <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
              <UserX className="w-5 h-5" />
            </div>

            <h3 className="text-[15px] font-semibold text-slate-900">
              Member Tidak Ditemukan
            </h3>

            <p className="text-[13px] text-slate-500">
              Tidak ada anggota yang sesuai dengan filter pencarian.
            </p>

            <button
              type="button"
              onClick={resetFilters}
              className="px-3.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-[12.5px] font-medium"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <>
            {/* MOBILE MEMBER CARDS */}
            <div className="xl:hidden divide-y divide-slate-100">
              {paginatedMembers.map((member) => (
                <div
                  key={member.id}
                  className="p-4 space-y-3 min-w-0"
                >
                  {/* Member Identity */}
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectMember(member)}
                      className="flex items-center gap-3 min-w-0 text-left"
                    >
                      <div className="w-10 h-10 rounded-full bg-zinc-100 text-zinc-800 font-semibold text-xs flex items-center justify-center shrink-0">
                        {getInitials(member.nama)}
                      </div>

                      <div className="min-w-0">
                        <p className="font-semibold text-[13.5px] text-slate-900 break-words">
                          {member.nama}
                        </p>

                        <p className="text-[11.5px] text-slate-400 mt-0.5">
                          {member.gender
                            ? `${member.id} · ${member.gender}`
                            : member.id}
                        </p>
                      </div>
                    </button>

                    <div className="shrink-0">
                      <MembershipBadge status={member.status} />
                    </div>
                  </div>

                  {/* Package and AI Risk */}
                  <div className="flex flex-wrap items-center gap-2">
                    <PackageBadge paket={member.paket} />
                    <RiskBadge risk={member.risikoAI} />
                  </div>

                  {/* Contact and Membership Expiration */}
                  <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100">
                    <div className="min-w-0">
                      <p className="text-[11px] text-slate-400">
                        Nomor Telepon
                      </p>

                      <p className="text-[12px] text-slate-700 font-medium break-all mt-1">
                        {member.telepon}
                      </p>
                    </div>

                    <div className="min-w-0">
                      <p className="text-[11px] text-slate-400">
                        Berlaku Sampai
                      </p>

                      <p className="text-[12px] text-slate-700 font-medium mt-1">
                        {formatDateIndo(member.tanggalBerakhir)}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onEditMember(member)}
                      className="px-3.5 py-2 rounded-lg border border-slate-200 text-[12px] font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      <span className="flex items-center gap-1.5">
                        <Edit3 className="w-3.5 h-3.5" />
                        Edit
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelectMember(member)}
                      className="px-3.5 py-2 rounded-lg bg-zinc-900 text-white text-[12px] font-medium hover:bg-zinc-800 transition-colors"
                    >
                      <span className="flex items-center gap-1.5">
                        Detail
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* DESKTOP MEMBER TABLE */}
            <div className="hidden xl:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200/80 bg-slate-50/60 text-[11.5px] font-semibold text-slate-500 uppercase tracking-wider">
                    <th className="py-3.5 px-5">Member</th>
                    <th className="py-3.5 px-4">Kontak</th>
                    <th className="py-3.5 px-4">Paket Bulanan</th>
                    <th className="py-3.5 px-4">Masa Berlaku</th>
                    <th className="py-3.5 px-4">Status &amp; Risiko AI</th>
                    <th className="py-3.5 px-5 text-right">Aksi</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100 text-[13.5px]">
                  {paginatedMembers.map((member) => (
                    <tr
                      key={member.id}
                      onClick={() => onSelectMember(member)}
                      className="hover:bg-slate-50/80 transition-colors cursor-pointer group"
                    >
                      {/* Member */}
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-zinc-100 text-zinc-800 font-semibold text-[12px] flex items-center justify-center shrink-0 group-hover:bg-zinc-900 group-hover:text-[#FDD103] transition-colors">
                            {getInitials(member.nama)}
                          </div>

                          <div>
                            <div className="font-medium text-zinc-900 group-hover:underline">
                              {member.nama}
                            </div>

                            <div className="text-[12px] text-slate-400">
                              {member.gender
                                ? `${member.id} · ${member.gender}`
                                : member.id}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Contact */}
                      <td className="py-3.5 px-4 text-slate-600 font-mono text-[13px]">
                        {member.telepon}
                      </td>

                      {/* Package */}
                      <td className="py-3.5 px-4">
                        <PackageBadge paket={member.paket} />
                      </td>

                      {/* Membership Period */}
                      <td className="py-3.5 px-4">
                        <div className="text-slate-800 font-medium">
                          {formatDateIndo(member.tanggalBerakhir)}
                        </div>

                        <div className="text-[11.5px] text-slate-400">
                          Mulai {formatDateIndo(member.tanggalMulai)}
                        </div>
                      </td>

                      {/* Status and AI Risk */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2 flex-wrap">
                          <MembershipBadge status={member.status} />
                          <RiskBadge risk={member.risikoAI} />
                        </div>
                      </td>

                      {/* Actions */}
                      <td
                        className="py-3.5 px-5 text-right"
                        onClick={(event) => event.stopPropagation()}
                      >
                        <div className="inline-flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => onEditMember(member)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                            title="Edit Member"
                            aria-label={`Edit ${member.nama}`}
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => onSelectMember(member)}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 transition-colors"
                            title="Lihat Detail"
                            aria-label={`Lihat detail ${member.nama}`}
                          >
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="px-4 sm:px-5 py-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-[12.5px] text-slate-500">
              <span>
                {filteredMembers.length > 0
                  ? `${(safePage - 1) * pageSize + 1}–${Math.min(
                      safePage * pageSize,
                      filteredMembers.length
                    )} dari ${filteredMembers.length} member`
                  : '0 member'}
              </span>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() =>
                    setCurrentPage((page) => Math.max(1, page - 1))
                  }
                  className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
                  aria-label="Halaman sebelumnya"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <span className="px-2.5 font-medium text-slate-700">
                  {safePage} / {totalPages}
                </span>

                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() =>
                    setCurrentPage((page) =>
                      Math.min(totalPages, page + 1)
                    )
                  }
                  className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
                  aria-label="Halaman berikutnya"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default MemberPage;
