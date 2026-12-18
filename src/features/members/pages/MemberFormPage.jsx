
import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  UserRound,
  CreditCard,
  ReceiptText,
  AlertCircle,
  Info,
  X,
  Search,
} from 'lucide-react';

import { findPackageIdByName } from '../utils/memberMapper';
import { getNonMemberVisitors } from '../../attendance/api/attendanceApi';
import { useAuth } from '../../authentication/hooks/useAuth';

const GENDER_OPTIONS = [
  { value: 'Laki-Laki', label: 'Laki-laki' },
  { value: 'Wanita', label: 'Perempuan' },
];

const PAYMENT_METHOD_OPTIONS = [
  'Cash',
  'Transfer',
  'QRIS',
];

const PAYMENT_STATUS_OPTIONS = [
  { value: 'Lunas', label: 'Lunas' },
  { value: 'Belum_Bayar', label: 'Belum Bayar' },
];

function getTodayDate() {
  const today = new Date();
  const offset = today.getTimezoneOffset() * 60000;

  return new Date(today.getTime() - offset)
    .toISOString()
    .slice(0, 10);
}

function calculateEndDate(startDate, duration = 1) {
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

function formatDateIndo(dateString) {
  if (!dateString) return '-';

  const date = new Date(`${dateString}T00:00:00`);

  if (Number.isNaN(date.getTime())) return '-';

  return date.toLocaleDateString('id-ID', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  });
}

function formatDateShort(dateString) {
  if (!dateString) return '';

  const [year, month, day] = dateString.split('-');
  return `${day}/${month}/${year}`;
}

function formatCurrency(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

function getInitialForm(member) {
  return {
    nama: member?.nama || '',
    telepon: member?.telepon || '',
    alamat: member?.alamat || '',
    gender:
      member?.gender === 'Perempuan'
        ? 'Wanita'
        : member?.gender === 'Laki-laki'
          ? 'Laki-Laki'
          : member?.gender || 'Laki-Laki',

    paket: member?.paket || '',
    idPaket: member?.idPaket
      ? String(member.idPaket)
      : '',

    tanggalMulai: member?.tanggalMulai || getTodayDate(),

    metodePembayaran: 'Cash',
    statusPembayaran: 'Lunas',
  };
}

function FormField({
  label,
  required = false,
  error,
  children,
}) {
  return (
    <div>
      <label className="block text-[13px] font-medium text-slate-700 mb-1.5">
        {label}
        {required && (
          <span className="text-rose-500 ml-1">*</span>
        )}
      </label>

      {children}

      {error && (
        <p className="mt-1.5 text-[12px] text-rose-600 flex items-center gap-1">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

const INPUT_CLASS =
  'w-full px-3.5 py-2.5 text-[13.5px] rounded-lg border border-slate-200 bg-white text-slate-900 focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900/10 transition-colors';

function MemberFormPage({
  member = null,
  packages = [],
  packagesLoading = false,
  packagesError = '',
  isSaving = false,
  saveError = '',
  isModal = false,
  onSave = () => {},
  onCancel = () => {},
}) {
  const isEditing = Boolean(member);

  useEffect(() => {
  if (!isModal) return;

  const previousOverflow = document.body.style.overflow;

  const handleEscape = (event) => {
    if (event.key === 'Escape' && !isSaving) {
      onCancel();
    }
  };

  document.body.style.overflow = 'hidden';
  window.addEventListener('keydown', handleEscape);

  return () => {
    document.body.style.overflow = previousOverflow;
    window.removeEventListener('keydown', handleEscape);
  };
}, [isModal, isSaving, onCancel]);

  const [form, setForm] = useState(() => getInitialForm(member));
  const [errors, setErrors] = useState({});

  const { accessToken } = useAuth();

// Mode pendaftaran Member.
const [registrationMode, setRegistrationMode] = useState('baru');

// Pencarian pengunjung existing.
const [visitorSearch, setVisitorSearch] = useState('');
const [visitorResults, setVisitorResults] = useState([]);
const [selectedVisitor, setSelectedVisitor] = useState(null);
const [visitorSearchLoading, setVisitorSearchLoading] = useState(false);
const [visitorSearchError, setVisitorSearchError] = useState('');

// Mencari pengunjung yang belum memiliki membership.
useEffect(() => {
  if (
    isEditing ||
    registrationMode !== 'existing' ||
    selectedVisitor
  ) {
    setVisitorResults([]);
    setVisitorSearchLoading(false);
    return;
  }

  const keyword = visitorSearch.trim();

  if (keyword.length < 2) {
    setVisitorResults([]);
    setVisitorSearchLoading(false);
    setVisitorSearchError('');
    return;
  }

  if (!accessToken) {
    setVisitorSearchLoading(false);
    setVisitorSearchError('Sesi login tidak tersedia. Silakan login kembali.');
    return;
  }

  let isActive = true;

  setVisitorSearchLoading(true);
  setVisitorSearchError('');

  const timer = setTimeout(async () => {
    try {
      const results = await getNonMemberVisitors(
        accessToken,
        keyword
      );

      if (isActive) {
        setVisitorResults(
          Array.isArray(results) ? results : []
        );
      }
    } catch (error) {
      if (isActive) {
        setVisitorResults([]);
        setVisitorSearchError(
          error.message || 'Gagal mencari pengunjung.'
        );
      }
    } finally {
      if (isActive) {
        setVisitorSearchLoading(false);
      }
    }
  }, 300);

  return () => {
    isActive = false;
    clearTimeout(timer);
  };
}, [
  accessToken,
  isEditing,
  registrationMode,
  selectedVisitor,
  visitorSearch,
]);

const handleRegistrationModeChange = (mode) => {
  setRegistrationMode(mode);
  setSelectedVisitor(null);
  setVisitorSearch('');
  setVisitorResults([]);
  setVisitorSearchError('');
  setErrors({});
};

const handleSelectVisitor = (visitor) => {
  setSelectedVisitor(visitor);
  setVisitorSearch(visitor.nama_pengunjung || '');
  setVisitorResults([]);
  setVisitorSearchError('');

  setErrors((current) => ({
    ...current,
    existingVisitor: undefined,
  }));
};

const handleClearSelectedVisitor = () => {
  setSelectedVisitor(null);
  setVisitorSearch('');
  setVisitorResults([]);
  setVisitorSearchError('');
};

  // Mendapatkan ID paket awal ketika membuka form edit.
  const matchedPackageId = findPackageIdByName(
    form.paket,
    packages
  );

  const selectedPackageId =
    form.idPaket || (
      matchedPackageId ? String(matchedPackageId) : ''
    );

  const selectedPackage = packages.find(
    (item) => String(item.id_paket) === selectedPackageId
  );

  const tanggalBerakhir = calculateEndDate(
  form.tanggalMulai,
  selectedPackage?.durasi ?? 1
  );

  const handleChange = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setErrors((current) => ({
      ...current,
      [field]: undefined,
      tanggal: undefined,
    }));
  };

  const handlePackageChange = (value) => {
    const selected = packages.find(
      (item) => String(item.id_paket) === value
    );

    setForm((current) => ({
      ...current,
      idPaket: value,
      paket: selected?.nama_paket || '',
    }));

    setErrors((current) => ({
      ...current,
      idPaket: undefined,
    }));
  };

  const validateForm = () => {
  const nextErrors = {};

  // Validasi biodata hanya untuk pengunjung baru dan edit Member.
  if (isEditing || registrationMode === 'baru') {
    if (!form.nama.trim()) {
      nextErrors.nama = 'Nama lengkap wajib diisi.';
    }

    const cleanedPhone = form.telepon.trim();

    if (!cleanedPhone) {
      nextErrors.telepon = 'Nomor telepon wajib diisi.';
    } else if (!/^(08|\+628)[0-9]{7,12}$/.test(cleanedPhone)) {
      nextErrors.telepon =
        'Gunakan format 08... atau +628...';
    }

    if (!form.alamat.trim()) {
      nextErrors.alamat = 'Alamat wajib diisi.';
    }

    if (!form.gender) {
      nextErrors.gender = 'Jenis kelamin wajib dipilih.';
    }
  }

  // Validasi pengunjung existing.
  if (
    !isEditing &&
    registrationMode === 'existing' &&
    !selectedVisitor
  ) {
    nextErrors.existingVisitor =
      'Cari dan pilih pengunjung terlebih dahulu.';
  }

  // Validasi paket untuk pendaftaran baru.
  if (!isEditing && (!selectedPackageId || !selectedPackage)) {
    nextErrors.idPaket = 'Pilih paket membership.';
  }

  // Validasi tanggal berlaku untuk Add dan Edit Member.
  if (!form.tanggalMulai) {
    nextErrors.tanggal = 'Tanggal mulai wajib diisi.';
  } else if (!tanggalBerakhir) {
    nextErrors.tanggal =
      'Tanggal akhir membership tidak dapat dihitung.';
  }

  // Validasi pembayaran hanya untuk pendaftaran Member.
  if (!isEditing) {
    if (!PAYMENT_METHOD_OPTIONS.includes(form.metodePembayaran)) {
      nextErrors.metodePembayaran = 'Pilih metode pembayaran.';
    }

    if (
      !PAYMENT_STATUS_OPTIONS.some(
        (option) => option.value === form.statusPembayaran
      )
    ) {
      nextErrors.statusPembayaran = 'Pilih status pembayaran.';
    }
  }

  setErrors(nextErrors);

  return Object.keys(nextErrors).length === 0;
};

  const handleSubmit = (event) => {
  event.preventDefault();

  if (isSaving || !validateForm()) return;

  const payload = {
    id: member?.id,
    idMembership: member?.idMembership,
    idRiwayatMembership: member?.idRiwayatMembership,

    nama: form.nama.trim(),
    telepon: form.telepon.trim(),
    alamat: form.alamat.trim(),
    gender: form.gender,
  };

  if (!isEditing) {
    payload.idPaket = Number(selectedPackageId);
    payload.paket = selectedPackage?.nama_paket || '';
    payload.tanggalMulai = form.tanggalMulai;
    payload.tanggalBerakhir = tanggalBerakhir;

    payload.payment = {
      metodePembayaran: form.metodePembayaran,
      statusPembayaran: form.statusPembayaran,
    };

    // Existing visitor menggunakan identitas yang sudah tersimpan.
    if (registrationMode === 'existing') {
      payload.idPengunjung = Number(selectedVisitor.id_pengunjung);
    }
  } else {
    payload.tanggalMulai = form.tanggalMulai;
  }

  onSave(payload);
};

  const submitDisabled =
  isSaving ||
  (!isEditing && (packagesLoading || packages.length === 0));

  return (
  <div
    className={
      isModal
        ? 'fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 sm:p-6'
        : 'w-full'
    }
    onMouseDown={(event) => {
      if (
        isModal &&
        event.target === event.currentTarget &&
        !isSaving
      ) {
        onCancel();
      }
    }}
  >
    <div
      role={isModal ? 'dialog' : undefined}
      aria-modal={isModal ? true : undefined}
      aria-labelledby={isModal ? 'member-form-title' : undefined}
      onMouseDown={(event) => event.stopPropagation()}
      className={
        isModal
          ? 'w-full max-w-[600px] max-h-[calc(100dvh-2rem)] bg-white rounded-xl shadow-2xl flex flex-col overflow-hidden'
          : 'space-y-5 max-w-[1000px] mx-auto'
      }
    >
      {isModal ? (
  <div className="shrink-0 px-5 py-4 border-b border-slate-200 flex items-start justify-between gap-4">
    <div>
      <h2
        id="member-form-title"
        className="text-lg font-semibold text-slate-900"
      >
        {isEditing ? 'Edit Informasi Member' : 'Tambah Member Baru'}
      </h2>

      <p className="text-[13px] text-slate-500 mt-1">
        {isEditing
          ? 'Perbarui informasi anggota Summit Gym'
          : 'Pendaftaran anggota Summit Gym'}
      </p>
    </div>

    <button
      type="button"
      onClick={onCancel}
      disabled={isSaving}
      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-50"
      aria-label="Tutup modal"
    >
      <X className="w-5 h-5" />
    </button>
  </div>
) : (
  <div className="flex items-center gap-3">
    <button
      type="button"
      onClick={onCancel}
      disabled={isSaving}
      className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition-colors disabled:opacity-50"
      aria-label="Kembali ke Data Member"
    >
      <ArrowLeft className="w-4 h-4" />
    </button>

    <div>
      <h1 className="text-[23px] lg:text-[25px] font-semibold text-slate-900 tracking-tight">
        Edit Informasi Member
      </h1>
      <p className="text-[13px] text-slate-500 mt-0.5">
        {member?.id} · Perbarui informasi keanggotaan
      </p>
    </div>
  </div>
)}

      <form
  onSubmit={handleSubmit}
  noValidate
  className={
    isModal
      ? 'min-h-0 flex-1 overflow-y-auto p-5 space-y-4'
      : 'space-y-5'
  }
>
        {/* Personal Information */}
<section className="bg-white rounded-xl border border-slate-200/80 overflow-hidden">
  <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2.5">
    <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
      <UserRound className="w-4 h-4 text-slate-700" />
    </div>

    <div>
      <h2 className="text-[15px] font-semibold text-slate-900">
        Informasi Pengunjung
      </h2>

      <p className="text-[12px] text-slate-400">
        {!isEditing && registrationMode === 'existing'
          ? 'Pilih pengunjung yang sudah pernah terdaftar'
          : 'Identitas dan informasi kontak anggota'}
      </p>
    </div>
  </div>

  {/* PILIHAN JENIS PENDAFTARAN */}
  {!isEditing && (
    <div className="border-b border-slate-100 p-5">
      <p className="mb-2 text-[13px] font-medium text-slate-700">
        Jenis Pendaftaran
      </p>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => handleRegistrationModeChange('baru')}
          disabled={isSaving}
          className={`rounded-lg border px-3 py-3 text-left transition ${
            registrationMode === 'baru'
              ? 'border-zinc-900 bg-zinc-900 text-white'
              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
          }`}
        >
          <span className="block text-[13px] font-semibold">
            Pengunjung Baru
          </span>

          <span className={`mt-1 block text-[11px] ${
            registrationMode === 'baru'
              ? 'text-slate-300'
              : 'text-slate-400'
          }`}>
            Input biodata baru
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleRegistrationModeChange('existing')}
          disabled={isSaving}
          className={`rounded-lg border px-3 py-3 text-left transition ${
            registrationMode === 'existing'
              ? 'border-zinc-900 bg-zinc-900 text-white'
              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
          }`}
        >
          <span className="block text-[13px] font-semibold">
            Pengunjung Existing
          </span>

          <span className={`mt-1 block text-[11px] ${
            registrationMode === 'existing'
              ? 'text-slate-300'
              : 'text-slate-400'
          }`}>
            Pilih data terdaftar
          </span>
        </button>
      </div>
    </div>
  )}

  {/* EXISTING VISITOR */}
  {!isEditing && registrationMode === 'existing' ? (
    <div className="space-y-4 p-5">
      {selectedVisitor ? (
        <div className="rounded-xl border border-teal-200 bg-teal-50/60 p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-teal-700">
                Pengunjung dipilih
              </p>

              <p className="mt-1 break-words text-sm font-semibold text-slate-900">
                {selectedVisitor.nama_pengunjung}
              </p>

              <p className="mt-1 text-xs text-slate-600">
                {selectedVisitor.no_telp || '-'}
              </p>

              <p className="mt-1 text-[11px] text-slate-500">
                ID Pengunjung: {selectedVisitor.id_pengunjung}
              </p>
            </div>

            <span className="shrink-0 rounded-full bg-white px-2.5 py-1 text-[10px] font-medium text-teal-700">
              Terpilih
            </span>
          </div>

          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 border-t border-teal-200/70 pt-3 text-[11px] text-slate-600">
            <span>
              {Number(selectedVisitor.total_kunjungan) || 0} kali kunjungan
            </span>

            <span>
              Terakhir:{' '}
              {formatDateIndo(
                selectedVisitor.tanggal_kunjungan_terakhir
              )}
            </span>
          </div>

          <button
            type="button"
            onClick={handleClearSelectedVisitor}
            disabled={isSaving}
            className="mt-3 text-xs font-semibold text-teal-800 underline underline-offset-4 hover:text-teal-950"
          >
            Ganti pengunjung
          </button>
        </div>
      ) : (
        <>
          <FormField
            label="Cari Pengunjung Existing"
            required
            error={errors.existingVisitor}
          >
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

              <input
                type="search"
                value={visitorSearch}
                onChange={(event) => {
                  setVisitorSearch(event.target.value);
                  setVisitorSearchError('');

                  setErrors((current) => ({
                    ...current,
                    existingVisitor: undefined,
                  }));
                }}
                placeholder="Ketik nama atau nomor telepon..."
                className={`${INPUT_CLASS} pl-10`}
                disabled={isSaving}
              />
            </div>
          </FormField>

          {visitorSearchLoading && (
            <p className="text-xs text-slate-500">
              Mencari pengunjung...
            </p>
          )}

          {visitorSearchError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
              {visitorSearchError}
            </div>
          )}

          {!visitorSearchLoading &&
            !visitorSearchError &&
            visitorSearch.trim().length >= 2 &&
            visitorResults.length === 0 && (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-center">
                <p className="text-xs text-slate-500">
                  Pengunjung tidak ditemukan.
                </p>
              </div>
            )}

          {visitorResults.length > 0 && (
            <div className="max-h-56 overflow-y-auto rounded-lg border border-slate-200 bg-white">
              {visitorResults.map((visitor) => (
                <button
                  key={visitor.id_pengunjung}
                  type="button"
                  onClick={() => handleSelectVisitor(visitor)}
                  disabled={isSaving}
                  className="flex w-full items-center justify-between gap-3 border-b border-slate-100 px-3.5 py-3 text-left transition last:border-0 hover:bg-slate-50 disabled:opacity-50"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] font-medium text-slate-900">
                      {visitor.nama_pengunjung}
                    </span>

                    <span className="mt-0.5 block text-[11px] text-slate-500">
                      {visitor.no_telp || 'Tanpa nomor telepon'}
                    </span>

                    <span className="mt-0.5 block text-[10px] text-slate-400">
                      ID {visitor.id_pengunjung}
                      {' · '}
                      {Number(visitor.total_kunjungan) || 0} kunjungan
                    </span>
                  </span>

                  <span className="shrink-0 text-xs font-medium text-zinc-700">
                    Pilih
                  </span>
                </button>
              ))}
            </div>
          )}

          <p className="text-[11px] leading-relaxed text-slate-400">
            Hanya pengunjung non-member yang tersedia untuk dipilih.
            Data biodata akan menggunakan informasi yang sudah tersimpan.
          </p>
        </>
      )}
    </div>
  ) : (
    /* NEW VISITOR OR EDIT MEMBER */
    <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <FormField
          label="Nama Lengkap"
          required
          error={errors.nama}
        >
          <input
            type="text"
            value={form.nama}
            onChange={(event) =>
              handleChange('nama', event.target.value)
            }
            placeholder="Masukkan nama lengkap"
            className={INPUT_CLASS}
            autoComplete="name"
            disabled={isSaving}
          />
        </FormField>
      </div>

      <FormField
        label="Nomor Telepon"
        required
        error={errors.telepon}
      >
        <input
          type="tel"
          value={form.telepon}
          onChange={(event) =>
            handleChange('telepon', event.target.value)
          }
          placeholder="081234567890"
          className={INPUT_CLASS}
          autoComplete="tel"
          disabled={isSaving}
        />
      </FormField>

      <FormField
        label="Jenis Kelamin"
        required
        error={errors.gender}
      >
        <select
          value={form.gender}
          onChange={(event) =>
            handleChange('gender', event.target.value)
          }
          className={INPUT_CLASS}
          disabled={isSaving}
        >
          {GENDER_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </FormField>

      <div className="sm:col-span-2">
        <FormField
          label="Alamat"
          required
          error={errors.alamat}
        >
          <textarea
            rows={3}
            value={form.alamat}
            onChange={(event) =>
              handleChange('alamat', event.target.value)
            }
            placeholder="Masukkan alamat domisili"
            className={`${INPUT_CLASS} resize-y`}
            disabled={isSaving}
          />
        </FormField>
      </div>
    </div>
  )}
</section>

        {/* Membership Information */}
        <section className="bg-white rounded-xl border border-slate-200/80 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
              <CreditCard className="w-4 h-4 text-slate-700" />
            </div>

            <div>
              <h2 className="text-[15px] font-semibold text-slate-900">
                Informasi Membership
              </h2>

              <p className="text-[12px] text-slate-400">
                Paket dan periode keanggotaan
              </p>
            </div>
          </div>

          <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
  {isEditing ? (
    <div className="sm:col-span-2">
      <FormField label="Tipe Membership">
        <input
          type="text"
          value={form.paket || '-'}
          readOnly
          className={`${INPUT_CLASS} bg-slate-50 text-slate-600`}
        />
      </FormField>

      <p className="text-[12px] text-slate-500 mt-2">
        Tipe membership tidak dapat diubah melalui halaman edit.
        Gunakan fitur Upgrade Membership untuk perubahan tipe.
      </p>

      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
  <FormField
    label="Tanggal Mulai"
    required
    error={errors.tanggal}
  >
    <div className="relative">
      <input
        type="text"
        value={formatDateShort(form.tanggalMulai)}
        placeholder="DD/MM/YYYY"
        readOnly
        className={`${INPUT_CLASS} pointer-events-none pr-10`}
      />

      <span className="pointer-events-none absolute right-3 top-1/2 z-10 -translate-y-1/2 text-slate-500">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M16 3v4M8 3v4M3 11h18" />
        </svg>
      </span>

      <input
        type="date"
        value={form.tanggalMulai}
        onChange={(event) =>
          handleChange('tanggalMulai', event.target.value)
        }
        aria-label="Pilih tanggal mulai"
        className="absolute inset-0 z-20 h-full w-full cursor-pointer opacity-0"
        disabled={isSaving}
      />
    </div>
  </FormField>

  <FormField label="Tanggal Berakhir">
    <input
      type="text"
      value={
        tanggalBerakhir
          ? formatDateIndo(tanggalBerakhir)
          : '-'
      }
      readOnly
      className={`${INPUT_CLASS} bg-slate-50 text-slate-600`}
    />
  </FormField>
</div>
    </div>
  ) : (
    <>
      <div className="sm:col-span-2">
        <FormField
          label="Tipe Membership"
          required
          error={errors.idPaket}
        >
          <select
            value={selectedPackageId}
            onChange={(event) =>
              handlePackageChange(event.target.value)
            }
            disabled={
              packagesLoading ||
              packages.length === 0 ||
              isSaving
            }
            className={`${INPUT_CLASS} disabled:bg-slate-100 disabled:text-slate-400`}
          >
            <option value="">
              {packagesLoading
                ? 'Memuat daftar paket...'
                : packages.length === 0
                  ? 'Paket belum tersedia'
                  : 'Pilih tipe membership'}
            </option>

            {packages.map((item) => (
              <option
                key={item.id_paket}
                value={String(item.id_paket)}
              >
                {item.nama_paket} — {formatCurrency(item.harga)}
              </option>
            ))}
          </select>
        </FormField>

        {packagesError && (
          <p className="text-[11.5px] text-rose-600 mt-1.5">
            {packagesError}
          </p>
        )}
      </div>

      <FormField
  label="Tanggal Mulai"
  required
  error={errors.tanggal}
>
  <div className="relative">
    {/* Tampilan tanggal */}
    <input
      type="text"
      value={formatDateShort(form.tanggalMulai)}
      placeholder="DD/MM/YYYY"
      readOnly
      className={`${INPUT_CLASS} pointer-events-none pr-10`}
    />

    {/* Ikon kalender */}
    <span className="pointer-events-none absolute right-3 top-1/2 z-10 -translate-y-1/2 text-slate-500">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 11h18" />
      </svg>
    </span>

    {/* Input kalender asli */}
    <input
      type="date"
      value={form.tanggalMulai}
      onChange={(event) =>
        handleChange('tanggalMulai', event.target.value)
      }
      aria-label="Pilih tanggal mulai"
      className="absolute inset-0 z-20 h-full w-full cursor-pointer opacity-0"
      disabled={isSaving}
    />
  </div>
</FormField>

      <FormField label="Tanggal Berakhir">
        <input
          type="text"
          value={
            tanggalBerakhir
              ? formatDateIndo(tanggalBerakhir)
              : '-'
          }
          readOnly
          className={`${INPUT_CLASS} bg-slate-50 text-slate-600`}
        />
      </FormField>

      {selectedPackage && (
        <div className="sm:col-span-2 text-[12px] text-slate-500">
          Harga membership:{' '}
          <strong className="text-slate-800">
            {formatCurrency(selectedPackage.harga)}
          </strong>
        </div>
      )}

      <div className="sm:col-span-2 p-3.5 rounded-lg bg-blue-50 border border-blue-100 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />

        <p className="text-[12px] text-blue-800 leading-relaxed">
          Periode membership direncanakan selama 30 hari
          sejak tanggal mulai. Tanggal berakhir ditampilkan
          secara otomatis.
        </p>
      </div>
    </>
  )}
</div>

        </section>

        {/* Registration Payment */}
        {!isEditing && (
          <section className="bg-white rounded-xl border border-slate-200/80 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
                <ReceiptText className="w-4 h-4 text-slate-700" />
              </div>

              <div>
                <h2 className="text-[15px] font-semibold text-slate-900">
                  Rincian Pembayaran Pendaftaran
                </h2>

                <p className="text-[12px] text-slate-400">
                  Informasi transaksi awal membership
                </p>
              </div>
            </div>

            <div className="p-5 space-y-4">
              <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-100">
                <p className="text-[12px] text-amber-800 leading-relaxed">
                  Harga paket dan pencatatan transaksi akan mengikuti
                  data yang diproses backend.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  label="Metode Pembayaran"
                  required
                  error={errors.metodePembayaran}
                >
                  <select
                    value={form.metodePembayaran}
                    onChange={(event) =>
                      handleChange(
                        'metodePembayaran',
                        event.target.value
                      )
                    }
                    className={INPUT_CLASS}
                    disabled={isSaving}
                  >
                    {PAYMENT_METHOD_OPTIONS.map((method) => (
                      <option key={method} value={method}>
                        {method}
                      </option>
                    ))}
                  </select>
                </FormField>

                <FormField
                  label="Status Pembayaran"
                  required
                  error={errors.statusPembayaran}
                >
                  <select
                    value={form.statusPembayaran}
                    onChange={(event) =>
                      handleChange(
                        'statusPembayaran',
                        event.target.value
                      )
                    }
                    className={INPUT_CLASS}
                    disabled={isSaving}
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
                </FormField>
              </div>
            </div>
          </section>
        )}

        {/* Save Error */}
        {saveError && (
          <div
            role="alert"
            className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-[13px]"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <p>{saveError}</p>
            </div>
          </div>
        )}

        {/* Form Actions */}
        <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5 pb-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSaving}
            className="w-full sm:w-auto px-5 py-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[13.5px] font-medium transition-colors disabled:opacity-50"
          >
            Batal
          </button>

          <button
            type="submit"
            disabled={submitDisabled}
            className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-[#18181B] hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed text-white text-[13.5px] font-medium transition-colors"
          >
            {isSaving
              ? 'Menyimpan...'
              : isEditing
                ? 'Simpan Perubahan'
                : 'Simpan Member'}
          </button>
        </div>
      </form>
    </div>
  </div>
);
}

export default MemberFormPage;
