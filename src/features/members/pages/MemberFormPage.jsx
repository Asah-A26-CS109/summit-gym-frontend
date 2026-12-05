
import { useState } from 'react';
import {
  ArrowLeft,
  UserRound,
  CreditCard,
  ReceiptText,
  AlertCircle,
  Info,
} from 'lucide-react';

import { findPackageIdByName } from '../utils/memberMapper';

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

function calculateEndDate(startDate, selectedPackage) {
  if (!startDate || !selectedPackage) return '';

  const duration = Number(selectedPackage.durasi);

  if (!Number.isFinite(duration) || duration <= 0) return '';

  // Mengikuti controller Member backend saat ini.
  const endDate = new Date(`${startDate}T00:00:00`);

  endDate.setDate(endDate.getDate() + duration * 30);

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
    month: 'long',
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
  onSave = () => {},
  onCancel = () => {},
}) {
  const isEditing = Boolean(member);

  const [form, setForm] = useState(() => getInitialForm(member));
  const [errors, setErrors] = useState({});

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
    selectedPackage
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

    if (!selectedPackageId || !selectedPackage) {
      nextErrors.idPaket = 'Pilih paket membership.';
    }

    if (!form.tanggalMulai) {
      nextErrors.tanggal = 'Tanggal mulai wajib diisi.';
    } else if (selectedPackage && !tanggalBerakhir) {
      nextErrors.tanggal =
        'Tanggal akhir membership tidak dapat dihitung.';
    }

    if (!isEditing) {
      if (!PAYMENT_METHOD_OPTIONS.includes(form.metodePembayaran)) {
        nextErrors.metodePembayaran =
          'Pilih metode pembayaran.';
      }

      if (
        !PAYMENT_STATUS_OPTIONS.some(
          (option) => option.value === form.statusPembayaran
        )
      ) {
        nextErrors.statusPembayaran =
          'Pilih status pembayaran.';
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

      idPaket: Number(selectedPackageId),

      nama: form.nama.trim(),
      telepon: form.telepon.trim(),
      alamat: form.alamat.trim(),
      gender: form.gender,

      paket: selectedPackage.nama_paket,
      tanggalMulai: form.tanggalMulai,
      tanggalBerakhir: tanggalBerakhir,

      payment: !isEditing
        ? {
            metodePembayaran: form.metodePembayaran,
            statusPembayaran: form.statusPembayaran,
          }
        : undefined,
    };

    onSave(payload);
  };

  const submitDisabled =
    isSaving ||
    packagesLoading ||
    packages.length === 0;

  return (
    <div className="space-y-5 max-w-[1000px] mx-auto">
      {/* Page Header */}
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
            {isEditing
              ? 'Edit Informasi Member'
              : 'Tambah Member Baru'}
          </h1>

          <p className="text-[13px] text-slate-500 mt-0.5">
            {isEditing
              ? `${member.id} · Perbarui informasi keanggotaan`
              : 'Pendaftaran anggota baru Summit Gym'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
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
                Identitas dan informasi kontak anggota
              </p>
            </div>
          </div>

          <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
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
            <div className="sm:col-span-2">
              <FormField
                label="Paket Membership"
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
                        : 'Pilih paket membership'}
                  </option>

                  {packages.map((item) => (
                    <option
                      key={item.id_paket}
                      value={String(item.id_paket)}
                    >
                      {item.nama_paket} — {item.durasi}{' '}
                      {item.satuan_durasi} — {formatCurrency(item.harga)}
                    </option>
                  ))}
                </select>
              </FormField>

              {packagesError && (
                <p className="text-[11.5px] text-rose-600 mt-1.5">
                  {packagesError}
                </p>
              )}

              {!packagesLoading &&
                packages.length === 0 &&
                !packagesError && (
                  <p className="text-[11.5px] text-slate-400 mt-1.5">
                    Daftar paket belum tersedia.
                  </p>
                )}
            </div>

            <FormField
              label="Tanggal Mulai"
              required
              error={errors.tanggal}
            >
              <input
                type="date"
                value={form.tanggalMulai}
                onChange={(event) =>
                  handleChange('tanggalMulai', event.target.value)
                }
                className={INPUT_CLASS}
                disabled={isSaving}
              />
            </FormField>

            <FormField label="Perkiraan Tanggal Berakhir">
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
                Harga paket:{' '}
                <strong className="text-slate-800">
                  {formatCurrency(selectedPackage.harga)}
                </strong>
              </div>
            )}

            <div className="sm:col-span-2 p-3.5 rounded-lg bg-blue-50 border border-blue-100 flex items-start gap-2.5">
              <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />

              <p className="text-[12px] text-blue-800 leading-relaxed">
                Tanggal berakhir dihitung otomatis oleh backend.
                Perkiraan di atas mengikuti perhitungan durasi paket
                yang saat ini diterapkan backend.
              </p>
            </div>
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
  );
}

export default MemberFormPage;
