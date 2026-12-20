import {
  useEffect,
  useState,
} from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Clock,
  Dumbbell,
  Edit3,
  Lock,
  Plus,
  ReceiptText,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';

import { useSubscriptions } from '../hooks/useSubscriptions';

const STATUS_TABS = [
  {
    id: 'perlu_perpanjangan',
    label: 'Perlu Perpanjangan',
  },
  {
    id: 'semua',
    label: 'Semua',
  },
  {
    id: 'aktif',
    label: 'Aktif',
  },
];

const PAYMENT_METHOD_OPTIONS = ['Cash', 'Transfer', 'QRIS'];
const PAYMENT_STATUS_OPTIONS = [
  { value: 'Lunas', label: 'Lunas' },
  { value: 'Belum_Bayar', label: 'Belum Bayar' },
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

  const endDate = new Date(`${startDate}T00:00:00`);
  endDate.setDate(endDate.getDate() + days);

  const year = endDate.getFullYear();
  const month = String(endDate.getMonth() + 1).padStart(2, '0');
  const day = String(endDate.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function MembershipBadge({ status }) {
  const styles = {
    Aktif: 'bg-teal-50 text-teal-700 border-teal-200',
    'Segera Berakhir':
      'bg-amber-50 text-amber-800 border-amber-200',
    Kadaluwarsa:
      'bg-rose-50 text-rose-700 border-rose-200',
  };

  const icons = {
    Aktif: <CheckCircle2 className="w-3.5 h-3.5" />,
    'Segera Berakhir': <Clock className="w-3.5 h-3.5" />,
    Kadaluwarsa: <AlertCircle className="w-3.5 h-3.5" />,
  };

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-1 rounded-full border text-[11.5px] font-medium whitespace-nowrap ${
        styles[status] ||
        'bg-slate-100 text-slate-600 border-slate-200'
      }`}
    >
      {icons[status]}
      {status || 'Belum tersedia'}
    </span>
  );
}

function PackageBadge({ paket }) {
  const isPlus = String(paket)
    .toLowerCase()
    .includes('treadmill');

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[12px] font-medium ${
        isPlus
          ? 'bg-zinc-900 text-white border-zinc-900'
          : 'bg-zinc-100 text-zinc-700 border-zinc-200'
      }`}
    >
      <Dumbbell
        className={`w-3 h-3 ${
          isPlus ? 'text-[#FDD103]' : 'opacity-70'
        }`}
      />
      {paket || '-'}
    </span>
  );
}

function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;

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
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-xl bg-white shadow-xl"
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4">
          <div>
            <h2 className="text-[17px] font-semibold text-slate-900">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-1 text-[12.5px] text-slate-500">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Tutup modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

function SummaryCard({ label, count, icon, tone }) {
  const tones = {
    teal: 'bg-teal-50 text-teal-600 border-teal-100',
    amber: 'bg-amber-50 text-amber-600 border-amber-100',
    rose: 'bg-rose-50 text-rose-600 border-rose-100',
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 flex items-center justify-between">
      <div>
        <p className="text-[13px] font-medium text-slate-500">
          {label}
        </p>
        <p className="mt-1 text-[28px] font-semibold text-slate-900 leading-none">
          {count}
        </p>
      </div>
      <div
        className={`w-11 h-11 rounded-xl border flex items-center justify-center ${tones[tone]}`}
      >
        {icon}
      </div>
    </div>
  );
}

function SubscriptionPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    query,
    subscriptions,
    pagination,
    summary,
    packages,
    monthlyPackages,
    subscriptionsLoading,
    packagesLoading,
    subscriptionsError,
    packagesError,
    actionError,
    isSaving,
    updateQuery,
    clearActionError,
    renewMembership,
    savePackage,
    removePackage,
  } = useSubscriptions();

  const [activeTab, setActiveTab] = useState('membership');
  const [searchInput, setSearchInput] = useState(query.nama);
  const [packageUnitFilter, setPackageUnitFilter] =
    useState('Semua');

  const [renewTarget, setRenewTarget] = useState(null);
  const [renewPackageId, setRenewPackageId] = useState('');
  const [renewStartDate, setRenewStartDate] = useState('');
  const [renewPaymentMethod, setRenewPaymentMethod] =
    useState('Cash');
  const [renewPaymentStatus, setRenewPaymentStatus] =
    useState('Lunas');
  const [renewError, setRenewError] = useState('');

  const [packageModalOpen, setPackageModalOpen] = useState(false);
  const [editingPackage, setEditingPackage] = useState(null);
  const [packageName, setPackageName] = useState('');
  const [packageDuration, setPackageDuration] = useState('1');
  const [packageUnit, setPackageUnit] = useState('Bulan');
  const [packagePrice, setPackagePrice] = useState('');
  const [packageError, setPackageError] = useState('');

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      const nextName = searchInput.trim();

      if (nextName !== query.nama) {
        updateQuery({ nama: nextName });
      }
    }, 350);

    return () => clearTimeout(timeoutId);
  }, [searchInput, query.nama, updateQuery]);

  const selectedRenewPackage =
    monthlyPackages.find(
      (item) =>
        String(item.id_paket) === String(renewPackageId)
    ) || monthlyPackages[0];

  const renewEndDate = calculateEndDate(
    renewStartDate,
    selectedRenewPackage?.durasi
  );

  const filteredPackages =
    packageUnitFilter === 'Semua'
      ? packages
      : packages.filter(
          (item) => item.satuan_durasi === packageUnitFilter
        );

  const pageSize = Number(pagination.limit) || 8;
  const totalData = Number(pagination.total_data) || 0;
  const totalPages = Math.max(
    1,
    Number(pagination.total_pages) || 1
  );
  const safePage = Math.min(
    Math.max(
      1,
      Number(pagination.page) || Number(query.page) || 1
    ),
    totalPages
  );
  const startItem =
    totalData > 0 ? (safePage - 1) * pageSize + 1 : 0;
  const endItem = Math.min(
    safePage * pageSize,
    totalData
  );

  const openRenewModal = (member) => {
    clearActionError();
    setRenewError('');

    const matchingPackage =
      monthlyPackages.find(
        (item) =>
          item.id_paket === member.idPaket ||
          item.nama_paket === member.paket
      ) || monthlyPackages[0];

    setRenewTarget(member);
    setRenewPackageId(
      matchingPackage ? String(matchingPackage.id_paket) : ''
    );
    setRenewStartDate(getTodayDate());
    setRenewPaymentMethod('Cash');
    setRenewPaymentStatus('Lunas');
  };

  // Membuka modal Renewal jika navigasi berasal dari Detail Member.
useEffect(() => {
  const memberToRenew = location.state?.renewMember;

  if (
    !memberToRenew ||
    packagesLoading ||
    monthlyPackages.length === 0
  ) {
    return;
  }

  openRenewModal(memberToRenew);

  // Hapus navigation state agar modal tidak terbuka ulang.
  navigate(location.pathname, {
    replace: true,
    state: null,
  });
}, [
  location.state,
  location.pathname,
  navigate,
  packagesLoading,
  monthlyPackages.length,
]);

  const closeRenewModal = () => {
    setRenewTarget(null);
    setRenewError('');
    clearActionError();
  };

  const handleRenewSubmit = async (event) => {
    event.preventDefault();

    if (!renewTarget || !selectedRenewPackage) {
      setRenewError('Pilih paket membership.');
      return;
    }

    if (!renewStartDate) {
      setRenewError('Tanggal mulai wajib diisi.');
      return;
    }

    setRenewError('');

    const success = await renewMembership({
      id_membership: Number(renewTarget.idMembership),
      id_paket: Number(selectedRenewPackage.id_paket),
      tanggal_mulai: renewStartDate,
      metode_pembayaran: renewPaymentMethod,
      status_pembayaran: renewPaymentStatus,
    });

    if (success) {
      closeRenewModal();
    }
  };

  const openAddPackageModal = () => {
    clearActionError();
    setEditingPackage(null);
    setPackageName('');
    setPackageDuration('1');
    setPackageUnit('Bulan');
    setPackagePrice('');
    setPackageError('');
    setPackageModalOpen(true);
  };

  const openEditPackageModal = (pkg) => {
    clearActionError();
    setEditingPackage(pkg);
    setPackageName(pkg.nama_paket || '');
    setPackageDuration(String(pkg.durasi || 1));
    setPackageUnit(pkg.satuan_durasi || 'Bulan');
    setPackagePrice(String(pkg.harga || ''));
    setPackageError('');
    setPackageModalOpen(true);
  };

  const closePackageModal = () => {
    setPackageModalOpen(false);
    setEditingPackage(null);
    setPackageError('');
    clearActionError();
  };

  const handlePackageSubmit = async (event) => {
    event.preventDefault();

    const duration = Number(packageDuration);
    const price = Number(packagePrice);

    if (!packageName.trim()) {
      setPackageError('Nama paket wajib diisi.');
      return;
    }

    if (!Number.isInteger(duration) || duration < 1) {
      setPackageError('Durasi minimal 1 dan harus bilangan bulat.');
      return;
    }

    if (!Number.isFinite(price) || price < 0) {
      setPackageError('Harga tidak valid.');
      return;
    }

    setPackageError('');

    const success = await savePackage({
      idPaket: editingPackage?.id_paket,
      nama_paket: packageName.trim(),
      durasi: duration,
      satuan_durasi: packageUnit,
      harga: price,
    });

    if (success) {
      closePackageModal();
    }
  };

  const handleDeletePackage = async (pkg) => {
    clearActionError();

    const confirmed = window.confirm(
      `Hapus paket ${pkg.nama_paket}?`
    );

    if (!confirmed) return;

    await removePackage(pkg.id_paket);
  };

  const resetSearch = () => {
    setSearchInput('');
    updateQuery({ nama: '' });
  };

  const statusTabCount = (status) => {
    if (status === 'perlu_perpanjangan') {
      return summary.perlu_perpanjangan;
    }

    if (status === 'aktif') return summary.aktif;
    return null;
  };

  return (
    <div className="space-y-5 min-w-0 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] lg:text-[26px] font-semibold text-slate-900 tracking-tight">
            Langganan &amp; Paket
          </h1>
          <p className="text-[13.5px] text-slate-500 mt-0.5">
            Kelola perpanjangan membership dan master paket gym.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-200/70 p-1 self-start">
          {[
            { id: 'membership', label: 'Membership' },
            { id: 'paket', label: 'Master Paket' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg text-[13px] font-semibold transition-colors ${
                activeTab === tab.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'membership' ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <SummaryCard
              label="Membership Aktif"
              count={summary.aktif}
              tone="teal"
              icon={<CheckCircle2 className="w-5 h-5" />}
            />
            <SummaryCard
              label="Segera Berakhir"
              count={summary.segera_berakhir}
              tone="amber"
              icon={<Clock className="w-5 h-5" />}
            />
            <SummaryCard
              label="Kadaluwarsa"
              count={summary.kadaluwarsa}
              tone="rose"
              icon={<AlertCircle className="w-5 h-5" />}
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-200/70 p-1 self-start">
              {STATUS_TABS.map((tab) => {
                const count = statusTabCount(tab.id);

                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() =>
                      updateQuery({ status: tab.id })
                    }
                    className={`px-3 py-1.5 rounded-lg text-[12.5px] font-medium transition-colors ${
                      query.status === tab.id
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                    {count !== null ? ` (${count})` : ''}
                  </button>
                );
              })}
            </div>

            <div className="relative sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchInput}
                onChange={(event) =>
                  setSearchInput(event.target.value)
                }
                placeholder="Cari nama member..."
                className="w-full pl-9 pr-9 py-2 text-[13px] rounded-lg border border-slate-200 bg-white text-slate-800 outline-none focus:border-zinc-900"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={resetSearch}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                  aria-label="Hapus pencarian"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            {subscriptionsLoading ? (
              <div className="p-12 text-center">
                <div className="mx-auto h-7 w-7 rounded-full border-2 border-slate-200 border-t-zinc-900 animate-spin" />
                <p className="mt-3 text-[13px] text-slate-500">
                  Memuat data langganan...
                </p>
              </div>
            ) : subscriptionsError ? (
              <div
                role="alert"
                className="p-10 text-center"
              >
                <AlertCircle className="mx-auto w-6 h-6 text-rose-500" />
                <p className="mt-2 text-[14px] font-semibold text-rose-700">
                  Gagal Memuat Langganan
                </p>
                <p className="mt-1 text-[13px] text-slate-500">
                  {subscriptionsError}
                </p>
              </div>
            ) : subscriptions.length === 0 ? (
              <div className="p-10 text-center">
                <p className="text-[14px] font-semibold text-slate-900">
                  Data langganan tidak ditemukan
                </p>
                <p className="mt-1 text-[13px] text-slate-500">
                  Coba ubah filter atau pencarian.
                </p>
              </div>
            ) : (
              <>
                <div className="xl:hidden divide-y divide-slate-100">
                  {subscriptions.map((member) => (
                    <div
                      key={member.idMembership}
                      className="p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <button
                            type="button"
                            onClick={() =>
                              navigate(
                                `/members/${encodeURIComponent(
                                  member.idMembership
                                )}`
                              )
                            }
                            className="font-semibold text-[13.5px] text-slate-900 text-left"
                          >
                            {member.nama}
                          </button>
                          <p className="text-[11.5px] text-slate-400">
                            {member.nomorKartu}
                          </p>
                        </div>
                        <MembershipBadge status={member.status} />
                      </div>
                      <PackageBadge paket={member.paket} />
                      <div className="grid grid-cols-2 gap-3 text-[12px]">
                        <div>
                          <p className="text-slate-400">Mulai</p>
                          <p className="mt-1 text-slate-700 font-medium">
                            {formatDateIndo(member.tanggalMulai)}
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-400">Berakhir</p>
                          <p className="mt-1 text-slate-700 font-medium">
                            {formatDateIndo(
                              member.tanggalBerakhir
                            )}
                          </p>
                        </div>
                      </div>
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() =>
                            openRenewModal(member)
                          }
                          className="px-3 py-2 rounded-lg bg-zinc-900 text-white text-[12.5px] font-medium inline-flex items-center gap-1.5"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          Perpanjang
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="hidden xl:block overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/60 text-[11.5px] font-semibold text-slate-500 uppercase tracking-wider">
                        <th className="py-3.5 px-5">Member</th>
                        <th className="py-3.5 px-4">Paket</th>
                        <th className="py-3.5 px-4">Periode Aktif</th>
                        <th className="py-3.5 px-4">Status</th>
                        <th className="py-3.5 px-5 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-[13.5px]">
                      {subscriptions.map((member) => (
                        <tr
                          key={member.idMembership}
                          className="hover:bg-slate-50/80"
                        >
                          <td className="py-3.5 px-5">
                            <button
                              type="button"
                              onClick={() =>
                                navigate(
                                  `/members/${encodeURIComponent(
                                    member.idMembership
                                  )}`
                                )
                              }
                              className="font-medium text-slate-900 hover:underline"
                            >
                              {member.nama}
                            </button>
                            <p className="text-[11.5px] text-slate-400">
                              {member.nomorKartu}
                            </p>
                          </td>
                          <td className="py-3.5 px-4">
                            <PackageBadge paket={member.paket} />
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-medium text-slate-800">
                              Berakhir{' '}
                              {formatDateIndo(
                                member.tanggalBerakhir
                              )}
                            </p>
                            <p className="text-[11.5px] text-slate-400">
                              Mulai{' '}
                              {formatDateIndo(member.tanggalMulai)}
                            </p>
                          </td>
                          <td className="py-3.5 px-4">
                            <MembershipBadge status={member.status} />
                          </td>
                          <td className="py-3.5 px-5 text-right">
                            <button
                              type="button"
                              onClick={() =>
                                openRenewModal(member)
                              }
                              className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-[12.5px] font-medium inline-flex items-center gap-1.5"
                            >
                              <RefreshCw className="w-3.5 h-3.5" />
                              Perpanjang
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="px-4 sm:px-5 py-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-[12.5px] text-slate-500">
                  <span>
                    {totalData > 0
                      ? `${startItem}–${endItem} dari ${totalData} member`
                      : '0 member'}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={
                        safePage <= 1 || subscriptionsLoading
                      }
                      onClick={() =>
                        updateQuery({
                          page: safePage - 1,
                        })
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
                      disabled={
                        safePage >= totalPages ||
                        subscriptionsLoading
                      }
                      onClick={() =>
                        updateQuery({
                          page: safePage + 1,
                        })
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
        </>
      ) : (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-200/70 p-1 self-start">
              {['Semua', 'Bulan', 'Hari'].map((unit) => (
                <button
                  key={unit}
                  type="button"
                  onClick={() => setPackageUnitFilter(unit)}
                  className={`px-3 py-1.5 rounded-lg text-[12.5px] font-medium ${
                    packageUnitFilter === unit
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600'
                  }`}
                >
                  {unit === 'Semua'
                    ? `Semua (${packages.length})`
                    : `${unit} (${packages.filter(
                        (item) =>
                          item.satuan_durasi === unit
                      ).length})`}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={openAddPackageModal}
              className="px-3.5 py-2 rounded-lg bg-zinc-900 text-white text-[13px] font-medium inline-flex items-center gap-1.5 self-start"
            >
              <Plus className="w-4 h-4" />
              Tambah Paket
            </button>
          </div>

          {packagesLoading ? (
            <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
              <div className="mx-auto h-7 w-7 rounded-full border-2 border-slate-200 border-t-zinc-900 animate-spin" />
              <p className="mt-3 text-[13px] text-slate-500">
                Memuat daftar paket...
              </p>
            </div>
          ) : packagesError ? (
            <div
              role="alert"
              className="rounded-xl border border-slate-200 bg-white p-10 text-center"
            >
              <p className="text-[14px] font-semibold text-rose-700">
                Gagal Memuat Paket
              </p>
              <p className="mt-1 text-[13px] text-slate-500">
                {packagesError}
              </p>
            </div>
          ) : filteredPackages.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
              <p className="text-[14px] font-semibold text-slate-900">
                Paket tidak ditemukan
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredPackages.map((pkg) => (
                <div
                  key={pkg.id_paket}
                  className="rounded-xl border border-slate-200 bg-white p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-zinc-900 text-[#FDD103] flex items-center justify-center">
                        <Dumbbell className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-[16px] font-semibold text-slate-900">
                          {pkg.nama_paket}
                        </h3>
                        <p className="text-[11.5px] text-slate-400">
                          id_paket #{pkg.id_paket}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          openEditPackageModal(pkg)
                        }
                        className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                        aria-label={`Edit ${pkg.nama_paket}`}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleDeletePackage(pkg)
                        }
                        className="p-2 rounded-lg border border-slate-200 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        aria-label={`Hapus ${pkg.nama_paket}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-end justify-between gap-3">
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-slate-400">
                        Durasi
                      </p>
                      <p className="mt-1 text-[14px] font-medium text-slate-800">
                        {pkg.durasi} {pkg.satuan_durasi}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] uppercase tracking-wider text-slate-400">
                        Harga
                      </p>
                      <p className="mt-1 text-[20px] font-semibold text-slate-900">
                        {formatCurrency(pkg.harga)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {actionError && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-[13px] text-rose-700"
            >
              {actionError}
            </div>
          )}
        </div>
      )}

      <Modal
        isOpen={Boolean(renewTarget)}
        onClose={closeRenewModal}
        title="Perpanjang Membership"
        subtitle="Pilih paket dan tanggal mulai perpanjangan."
      >
        {renewTarget && (
          <form
            onSubmit={handleRenewSubmit}
            className="space-y-4"
          >
            {(renewError || actionError) && (
              <div
                role="alert"
                className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-[13px] text-rose-700"
              >
                {renewError || actionError}
              </div>
            )}

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <p className="text-[12px] text-slate-500">Member</p>
              <p className="mt-1 text-[13.5px] font-semibold text-slate-900">
                {renewTarget.nama} ({renewTarget.nomorKartu})
              </p>
              <p className="mt-1 text-[12px] text-slate-500">
                Paket saat ini: {renewTarget.paket}
              </p>
            </div>

            <div>
              <label className="block text-[13px] font-medium text-slate-700 mb-1.5">
                Paket Membership
              </label>
              <select
                value={renewPackageId}
                onChange={(event) =>
                  setRenewPackageId(event.target.value)
                }
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-[13.5px] text-slate-900"
              >
                {monthlyPackages.map((pkg) => (
                  <option
                    key={pkg.id_paket}
                    value={pkg.id_paket}
                  >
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
                  value={renewStartDate}
                  onChange={(event) =>
                    setRenewStartDate(event.target.value)
                  }
                  className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-[13.5px]"
                />
              </div>
              <div>
                <label className="block text-[13px] font-medium text-slate-700 mb-1.5">
                  Tanggal Berakhir
                </label>
                <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[13.5px] text-slate-700">
                  {formatDateIndo(renewEndDate)}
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
                    value={renewPaymentMethod}
                    onChange={(event) =>
                      setRenewPaymentMethod(event.target.value)
                    }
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
                    value={renewPaymentStatus}
                    onChange={(event) =>
                      setRenewPaymentStatus(event.target.value)
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px]"
                  >
                    {PAYMENT_STATUS_OPTIONS.map((option) => (
                      <option
                        key={option.value}
                        value={option.value}
                      >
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
                onClick={closeRenewModal}
                className="px-4 py-2 rounded-lg border border-slate-200 text-[13.5px] font-medium text-slate-700"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="px-4 py-2 rounded-lg bg-zinc-900 text-white text-[13.5px] font-medium disabled:opacity-50"
              >
                {isSaving
                  ? 'Menyimpan...'
                  : 'Simpan Perpanjangan'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      <Modal
        isOpen={packageModalOpen}
        onClose={closePackageModal}
        title={
          editingPackage
            ? `Edit Paket #${editingPackage.id_paket}`
            : 'Tambah Paket'
        }
        subtitle="Atur nama, durasi, satuan durasi, dan harga."
      >
        <form
          onSubmit={handlePackageSubmit}
          className="space-y-4"
        >
          {(packageError || actionError) && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-[13px] text-rose-700"
            >
              {packageError || actionError}
            </div>
          )}

          <div>
            <label className="block text-[13px] font-medium text-slate-700 mb-1.5">
              Nama Paket
            </label>
            <input
              type="text"
              value={packageName}
              onChange={(event) =>
                setPackageName(event.target.value)
              }
              placeholder="Contoh: Gym + Treadmill"
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-[13.5px]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] font-medium text-slate-700 mb-1.5">
                Durasi
              </label>
              <input
                type="number"
                min="1"
                step="1"
                value={packageDuration}
                onChange={(event) =>
                  setPackageDuration(event.target.value)
                }
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-[13.5px]"
              />
            </div>
            <div>
              <label className="block text-[13px] font-medium text-slate-700 mb-1.5">
                Satuan
              </label>
              <select
                value={packageUnit}
                onChange={(event) =>
                  setPackageUnit(event.target.value)
                }
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-[13.5px]"
              >
                <option value="Bulan">Bulan</option>
                <option value="Hari">Hari</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[13px] font-medium text-slate-700 mb-1.5">
              Harga
            </label>
            <input
              type="number"
              min="0"
              step="1"
              value={packagePrice}
              onChange={(event) =>
                setPackagePrice(event.target.value)
              }
              placeholder="225000"
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-[13.5px]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={closePackageModal}
              className="px-4 py-2 rounded-lg border border-slate-200 text-[13.5px] font-medium text-slate-700"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-4 py-2 rounded-lg bg-zinc-900 text-white text-[13.5px] font-medium disabled:opacity-50"
            >
              {isSaving ? 'Menyimpan...' : 'Simpan Paket'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default SubscriptionPage;
