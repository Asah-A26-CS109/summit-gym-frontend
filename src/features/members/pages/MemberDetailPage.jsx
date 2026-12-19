
import { useState } from 'react';
import UpgradeMembershipModal from '../components/UpgradeMembershipModal';
import RenewMembershipModal from '../components/RenewMembershipModal';
import {
  ArrowLeft,
  Edit3,
  Phone,
  MapPin,
  Sparkles,
  Copy,
  Check,
  CreditCard,
  CheckCircle2,
  Clock,
  AlertCircle,
  Dumbbell,
  ArrowUpRight,
} from 'lucide-react';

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

function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
}

function MembershipBadge({ status }) {
  const styles = {
    Aktif: 'bg-teal-50 text-teal-700 border-teal-200',
    'Segera Berakhir': 'bg-amber-50 text-amber-800 border-amber-200',
    Kadaluwarsa: 'bg-rose-50 text-rose-700 border-rose-200',
    Selesai: 'bg-slate-100 text-slate-600 border-slate-200',
  };

  const icons = {
    Aktif: <CheckCircle2 className="w-3.5 h-3.5" />,
    'Segera Berakhir': <Clock className="w-3.5 h-3.5" />,
    Kadaluwarsa: <AlertCircle className="w-3.5 h-3.5" />,
    Selesai: null,
  };

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[11.5px] font-medium whitespace-nowrap ${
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
      className={`inline-flex items-center gap-1 px-2 py-1 rounded-md border text-[11.5px] font-medium ${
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
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[12px] font-medium whitespace-nowrap ${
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
      {paket}
    </span>
  );
}

function HistoryPagination({
  page = 1,
  pagination = {},
  onPageChange = () => {},
}) {
  const totalData = Number(pagination.total_data ?? 0);
  const limit = Number(pagination.limit ?? 8);
  const totalPages = Math.max(
    1,
    Number(pagination.total_pages ?? 1)
  );

  if (totalData === 0) return null;

  const start = (page - 1) * limit + 1;
  const end = Math.min(page * limit, totalData);

  return (
    <div className="px-5 py-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
      <p className="text-[12px] text-slate-500">
        Menampilkan {start}–{end} dari {totalData} data
      </p>

      {totalPages > 1 && (
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            className="px-3 py-1.5 text-[12px] rounded-lg border border-slate-200 disabled:opacity-40"
          >
            Sebelumnya
          </button>

          <span className="text-[12px] text-slate-600">
            {page} / {totalPages}
          </span>

          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            className="px-3 py-1.5 text-[12px] rounded-lg border border-slate-200 disabled:opacity-40"
          >
            Berikutnya
          </button>
        </div>
      )}
    </div>
  );
}

function MemberDetailPage({
  member,

  // Riwayat Kunjungan.
  memberVisits = [],
  memberVisitsLoading = false,
  memberVisitsError = '',
  memberVisitsPagination = {},
  memberVisitsPage = 1,
  onMemberVisitsPageChange = () => {},

  // Riwayat Membership.
  memberSubscriptions = [],
  memberSubscriptionsLoading = false,
  memberSubscriptionsError = '',
  memberSubscriptionsPagination = {},
  memberSubscriptionsPage = 1,
  onMemberSubscriptionsPageChange = () => {},

  onBack = () => {},
  onEdit = () => {},
  onUpgradeMembership = async () => {},
  onRenewMembership = async () => {},
  packages = [],
  onOpenRenewModal = () => {},
  onCopyReminderSuccess = () => {},
}) {
  const [historyTab, setHistoryTab] = useState('kunjungan');
  const [reminderModalOpen, setReminderModalOpen] = useState(false);
  const [draftText, setDraftText] = useState('');
  const [copied, setCopied] = useState(false);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [renewModalOpen, setRenewModalOpen] = useState(false);

  if (!member) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-8 text-center">
        <h2 className="text-lg font-semibold text-slate-900">
          Member Tidak Ditemukan
        </h2>

        <p className="text-sm text-slate-500 mt-2">
          Data member tidak tersedia atau belum dipilih.
        </p>

        <button
          type="button"
          onClick={onBack}
          className="mt-5 px-4 py-2 rounded-lg bg-zinc-900 text-white text-sm"
        >
          Kembali ke Data Member
        </button>
      </div>
    );
  }

  // Mengambil informasi membership dari riwayat jika data profil kosong.
const currentSubscription = memberSubscriptions[0] ?? null;

const currentPackage =
  member.paket && member.paket !== '-'
    ? member.paket
    : currentSubscription?.paket || '-';

const currentStatus =
  member.status &&
  member.status !== '-' &&
  member.status !== 'Belum tersedia'
    ? member.status
    : currentSubscription?.status || 'Belum tersedia';

const currentStartDate =
  member.tanggalMulai && member.tanggalMulai !== '-'
    ? member.tanggalMulai
    : currentSubscription?.tanggalMulai || '';

const currentEndDate =
  member.tanggalBerakhir && member.tanggalBerakhir !== '-'
    ? member.tanggalBerakhir
    : currentSubscription?.tanggalBerakhir || '';

// Upgrade hanya tersedia untuk paket Gym yang masih berlaku.
const normalizedCurrentPackage = String(currentPackage)
  .replace(/\s+/g, '')
  .toLowerCase();

const canUpgradeMembership =
  normalizedCurrentPackage === 'gym' &&
  ['Aktif', 'Segera Berakhir'].includes(currentStatus);    


  // Total data dari pagination backend.
  const visitTotal =
  memberVisitsPagination.total_data ?? memberVisits.length;

  const subscriptionTotal =
  memberSubscriptionsPagination.total_data ??
  memberSubscriptions.length;

  const buildReminderText = () => {
  return `Halo, Kak ${member.nama}! Kami dari Summit Gym ingin mengingatkan bahwa masa membership paket ${currentPackage} Anda akan berakhir pada ${formatDateIndo(
    currentEndDate
  )}. Apabila ingin melanjutkan membership, silakan hubungi admin kami. Terima kasih!`;
  };

  const handleGenerateReminder = () => {
    setCopied(false);
    setDraftText(buildReminderText());
    setReminderModalOpen(true);
  };

  const handleCopyText = async () => {
    if (!draftText.trim()) return;

    try {
      await navigator.clipboard.writeText(draftText);
      setCopied(true);
      onCopyReminderSuccess();
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition-colors"
            aria-label="Kembali"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div>
            <h1 className="text-[22px] lg:text-[24px] font-semibold text-slate-900 tracking-tight">
              {member.nama}
            </h1>

            <p className="text-[13px] text-slate-500">
              {member.gender
                ? `${member.id} · ${member.gender} · Anggota Bulanan`
                : `${member.id} · Anggota Bulanan`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onEdit(member)}
            className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium text-[13.5px] flex items-center gap-1.5"
          >
            <Edit3 className="w-4 h-4" />
            Edit
          </button>

          <button
            type="button"
            onClick={() => setRenewModalOpen(true)}
            className="px-4 py-2 rounded-lg bg-[#18181B] hover:bg-zinc-800 text-white font-medium text-[13.5px] flex items-center gap-1.5"
          >
            <CreditCard className="w-4 h-4" />
            Perpanjang Membership
          </button>

{canUpgradeMembership && (
  <button
    type="button"
    onClick={() => setUpgradeModalOpen(true)}
    className="inline-flex items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-3.5 py-2 text-[13.5px] font-medium text-teal-800 transition hover:bg-teal-100"
  >
    <ArrowUpRight className="h-4 w-4" />
    Upgrade Paket
  </button>
)}
          
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-4 space-y-5">
          {/* Member Profile */}
          <div className="bg-white rounded-xl border border-slate-200/80 p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#18181B] text-[#FDD103] font-semibold text-[15px] flex items-center justify-center">
                  {getInitials(member.nama)}
                </div>

                <div>
                  <div className="text-[12px] text-slate-400">
                    Status Membership
                  </div>

                  <div className="mt-0.5">
                    <MembershipBadge status={currentStatus} />
                  </div>
                </div>
              </div>

              <PackageBadge paket={currentPackage} />
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-3 text-[13px]">
              <div className="flex justify-between gap-3">
                <span className="text-slate-500">Mulai Aktif</span>
                <span className="font-medium text-slate-800 text-right">
                  {formatDateIndo(currentStartDate)}
                </span>
              </div>

              <div className="flex justify-between gap-3">
                <span className="text-slate-500">Berakhir Pada</span>
                <span className="font-semibold text-slate-900 text-right">
                  {formatDateIndo(currentEndDate)}
                </span>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-slate-100 text-slate-600">
                <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="font-mono">
                  {member.telepon || '-'}
                </span>
              </div>

              <div className="flex items-start gap-2 text-slate-600">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                <span>
                  {member.alamat || 'Alamat belum dicantumkan'}
                </span>
              </div>

              <div className="pt-2 border-t border-slate-100 flex justify-between gap-3">
                <span className="text-slate-500">Nomor Kartu</span>
                <span className="font-medium text-slate-800">
                  {member.nomorKartu || member.id || '-'}
                </span>
              </div>
            </div>
          </div>

          {/* AI Insight */}
          <div className="bg-white rounded-xl border border-slate-200/80 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-zinc-800" />

                <h3 className="text-[14.5px] font-semibold text-slate-900">
                  Prediksi Perpanjangan AI
                </h3>
              </div>

              <RiskBadge risk={member.risikoAI} />
            </div>

            <p className="text-[12.5px] text-slate-500 leading-relaxed">
              Berdasarkan frekuensi kunjungan (
              {member.kunjungan30Hari != null
                ? `${member.kunjungan30Hari} kali`
                : 'data belum tersedia '}
              dalam 30 hari terakhir) dan riwayat perpanjangan.
            </p>

            <button
              type="button"
              onClick={handleGenerateReminder}
              className="w-full py-2 px-3.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-medium text-[13px] flex items-center justify-center gap-2"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#FDD103]" />
              Buat Draf Pengingat
            </button>
          </div>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200/80 overflow-hidden flex flex-col">
          <div className="px-5 py-3.5 border-b border-slate-200/80">
            <div className="inline-flex p-1 rounded-lg bg-slate-100 max-w-full overflow-x-auto">
              <button
                type="button"
                onClick={() => setHistoryTab('kunjungan')}
                className={`px-3 py-1.5 rounded-md text-[13px] font-medium whitespace-nowrap ${
                  historyTab === 'kunjungan'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Riwayat Kunjungan ({visitTotal})
              </button>

              <button
                type="button"
                onClick={() => setHistoryTab('membership')}
                className={`px-3 py-1.5 rounded-md text-[13px] font-medium whitespace-nowrap ${
                  historyTab === 'membership'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Riwayat Membership ({subscriptionTotal})
              </button>
            </div>
          </div>

          {/* Attendance History */}
{historyTab === 'kunjungan' && (
  <div>
    {memberVisitsLoading ? (
      <div className="p-10 text-center text-[13px] text-slate-500">
        Memuat riwayat kunjungan...
      </div>
    ) : memberVisitsError ? (
      <div
        role="alert"
        className="p-10 text-center text-[13px] text-rose-600"
      >
        {memberVisitsError}
      </div>
    ) : memberVisits.length === 0 ? (
      <div className="p-10 text-center text-[13px] text-slate-500">
        Belum ada riwayat kunjungan untuk member ini.
      </div>
    ) : (
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/50 text-[11.5px] font-semibold text-slate-500 uppercase tracking-wider">
              <th className="py-3 px-5">Tanggal</th>
              <th className="py-3 px-4">Waktu Check-in</th>
              <th className="py-3 px-4">Waktu Check-out</th>
              <th className="py-3 px-5 text-right">Loker</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-[13.5px]">
            {memberVisits.map((visit) => (
              <tr
                key={visit.idKunjungan}
                className="hover:bg-slate-50/60"
              >
                <td className="py-3 px-5 font-medium text-slate-800">
                  {formatDateIndo(visit.tanggalKunjungan)}
                </td>

                <td className="py-3 px-4 text-slate-600">
                  {visit.waktuCheckIn
                    ? `${visit.waktuCheckIn} WIB`
                    : '-'}
                </td>

                <td className="py-3 px-4 text-slate-600">
                  {visit.waktuCheckOut
                    ? `${visit.waktuCheckOut} WIB`
                    : 'Sedang Berkunjung'}
                </td>

                <td className="py-3 px-5 text-right font-mono font-medium text-slate-700">
                  {visit.nomorLoker || '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}

    {!memberVisitsLoading &&
      !memberVisitsError &&
      memberVisits.length > 0 && (
        <HistoryPagination
          page={memberVisitsPage}
          pagination={memberVisitsPagination}
          onPageChange={onMemberVisitsPageChange}
        />
      )}
  </div>
)}

          {/* Membership History */}
{historyTab === 'membership' && (
  <div>
    {memberSubscriptionsLoading ? (
      <div className="p-10 text-center text-[13px] text-slate-500">
        Memuat riwayat membership...
      </div>
    ) : memberSubscriptionsError ? (
      <div
        role="alert"
        className="p-10 text-center text-[13px] text-rose-600"
      >
        {memberSubscriptionsError}
      </div>
    ) : memberSubscriptions.length === 0 ? (
      <div className="p-10 text-center text-[13px] text-slate-500">
        Belum ada riwayat membership untuk member ini.
      </div>
    ) : (
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/50 text-[11.5px] font-semibold text-slate-500 uppercase tracking-wider">
              <th className="py-3 px-5">Paket</th>
              <th className="py-3 px-4">Periode Aktif</th>
              <th className="py-3 px-5 text-right">Status</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-[13.5px]">
            {memberSubscriptions.map((history) => (
              <tr
                key={history.idRiwayat}
                className="hover:bg-slate-50/60"
              >
                <td className="py-3.5 px-5">
                  <div className="font-medium text-slate-900">
                    {history.paket}
                  </div>

                  <div className="text-[11.5px] text-slate-400 font-mono">
                    {history.idRiwayat}
                  </div>
                </td>

                <td className="py-3.5 px-4 text-slate-600">
                  {formatDateIndo(history.tanggalMulai)} –{' '}
                  {formatDateIndo(history.tanggalBerakhir)}
                </td>

                <td className="py-3.5 px-5 text-right">
                  <MembershipBadge status={history.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}

    {!memberSubscriptionsLoading &&
      !memberSubscriptionsError &&
      memberSubscriptions.length > 0 && (
        <HistoryPagination
          page={memberSubscriptionsPage}
          pagination={memberSubscriptionsPagination}
          onPageChange={onMemberSubscriptionsPageChange}
        />
      )}
    </div>
)}

        </div> {/* End Right Column */}
      </div> {/* End Main Content */}

      {/* UPGRADE MEMBERSHIP MODAL */}
{upgradeModalOpen && (
  <UpgradeMembershipModal
    member={member}
    currentPackage={currentPackage}
    onClose={() => setUpgradeModalOpen(false)}
    onSubmit={onUpgradeMembership}
  />
)}

      {/* RENEW MEMBERSHIP MODAL */}
{renewModalOpen && (
  <RenewMembershipModal
    member={member}
    currentPackage={currentPackage}
    packages={packages}
    onClose={() => setRenewModalOpen(false)}
    onSubmit={onRenewMembership}
  />
)}

      {/* Reminder Modal */}
      {reminderModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-[2px]">
          <div className="w-full max-w-lg bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/50">
              <h2 className="text-[17px] font-semibold text-slate-900">
                Draf Pengingat Perpanjangan
              </h2>

              <p className="text-[13px] text-slate-500 mt-0.5">
                Pesan pengingat untuk {member.nama} ({currentPackage})
              </p>
            </div>

            <div className="px-6 py-5 space-y-3">
              <textarea
                rows={5}
                value={draftText}
                onChange={(event) => setDraftText(event.target.value)}
                className="w-full p-3.5 text-[13.5px] leading-relaxed rounded-xl border border-zinc-200 bg-zinc-50/50 focus:bg-white text-zinc-800 focus:outline-none focus:border-zinc-900"
              />

              <p className="text-[12px] text-slate-400">
                Draf ini masih berupa template simulasi dan dapat disunting
                sebelum disalin.
              </p>
            </div>

            <div className="px-6 py-4 border-t border-slate-200 bg-slate-50/70 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setReminderModalOpen(false)}
                className="px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[13.5px] font-medium"
              >
                Tutup
              </button>

              <button
                type="button"
                onClick={handleCopyText}
                className={`px-4 py-2 rounded-lg text-[13.5px] font-medium flex items-center gap-2 ${
                  copied
                    ? 'bg-teal-600 text-white'
                    : 'bg-[#18181B] hover:bg-zinc-800 text-white'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" />
                    Tersalin
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Salin Pesan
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

export default MemberDetailPage;
