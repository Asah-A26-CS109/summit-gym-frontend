
import { useState } from 'react';
import {
  ArrowLeft,
  UserRound,
  CreditCard,
  ReceiptText,
  AlertCircle,
  Info,
} from 'lucide-react';

const GENDER_OPTIONS = [
  { value: 'Laki-Laki', label: 'Laki-laki' },
  { value: 'Wanita', label: 'Perempuan' },
];

const PACKAGE_OPTIONS = [
  { value: 'Gym', label: 'Gym' },
  { value: 'Gym+Treadmill', label: 'Gym + Treadmill' },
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
    paket:
      member?.paket === 'Gym + Treadmill'
        ? 'Gym+Treadmill'
        : member?.paket || 'Gym',
    tanggalMulai: member?.tanggalMulai || getTodayDate(),
    tanggalBerakhir: member?.tanggalBerakhir || '',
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
  onSave,
  onCancel,
}) {
  const isEditing = Boolean(member);

  const [form, setForm] = useState(() =>
    getInitialForm(member)
  );

  const [errors, setErrors] = useState({});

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

    if (!form.tanggalMulai || !form.tanggalBerakhir) {
      nextErrors.tanggal =
        'Tanggal mulai dan berakhir wajib diisi.';
    } else if (form.tanggalBerakhir <= form.tanggalMulai) {
      nextErrors.tanggal =
        'Tanggal berakhir harus setelah tanggal mulai.';
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!validateForm()) return;

    const payload = {
      id: member?.id,
      nama: form.nama.trim(),
      telepon: form.telepon.trim(),
      alamat: form.alamat.trim(),
      gender: form.gender,
      paket: form.paket,
      tanggalMulai: form.tanggalMulai,
      tanggalBerakhir: form.tanggalBerakhir,
      payment: !isEditing
        ? {
            metodePembayaran: form.metodePembayaran,
            statusPembayaran: form.statusPembayaran,
          }
        : undefined,
    };

    onSave(payload);
  };

  return (
    <div className="space-y-5 max-w-[1000px] mx-auto">
      {/* Page Header */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition-colors"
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
              />
            </FormField>

            <FormField label="Jenis Kelamin">
              <select
                value={form.gender}
                onChange={(event) =>
                  handleChange('gender', event.target.value)
                }
                className={INPUT_CLASS}
              >
                {GENDER_OPTIONS.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </option>
                ))}
              </select>
            </FormField>

            <div className="sm:col-span-2">
              <FormField label="Alamat">
                <textarea
                  rows={3}
                  value={form.alamat}
                  onChange={(event) =>
                    handleChange('alamat', event.target.value)
                  }
                  placeholder="Masukkan alamat domisili"
                  className={`${INPUT_CLASS} resize-y`}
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
              <FormField label="Paket Membership">
                <select
                  value={form.paket}
                  onChange={(event) =>
                    handleChange('paket', event.target.value)
                  }
                  className={INPUT_CLASS}
                >
                  {PACKAGE_OPTIONS.map((option) => (
                    <option
                      key={option.value}
                      value={option.value}
                    >
                      {option.label}
                    </option>
                  ))}
                </select>
              </FormField>

              <p className="text-[11.5px] text-slate-400 mt-1.5">
                Pilihan paket akan disesuaikan dengan data pada tabel Paket.
              </p>
            </div>

            <FormField label="Tanggal Mulai" required>
              <input
                type="date"
                value={form.tanggalMulai}
                onChange={(event) =>
                  handleChange('tanggalMulai', event.target.value)
                }
                className={INPUT_CLASS}
              />
            </FormField>

            <FormField label="Tanggal Berakhir" required>
              <input
                type="date"
                min={
                  form.tanggalMulai
                    ? form.tanggalMulai
                    : undefined
                }
                value={form.tanggalBerakhir}
                onChange={(event) =>
                  handleChange('tanggalBerakhir', event.target.value)
                }
                className={INPUT_CLASS}
              />
            </FormField>

            {errors.tanggal && (
              <div className="sm:col-span-2 text-[12px] text-rose-600 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.tanggal}
              </div>
            )}

            <div className="sm:col-span-2 p-3.5 rounded-lg bg-blue-50 border border-blue-100 flex items-start gap-2.5">
              <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />

              <p className="text-[12px] text-blue-800 leading-relaxed">
                Status membership ditentukan berdasarkan periode
                keanggotaan. Status tidak diinput secara manual pada
                form ini.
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
                  Harga paket akan mengikuti data pada tabel Paket.
                  Pencatatan transaksi otomatis akan dihubungkan
                  dengan backend pada tahap integrasi.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Metode Pembayaran">
                  <select
                    value={form.metodePembayaran}
                    onChange={(event) =>
                      handleChange(
                        'metodePembayaran',
                        event.target.value
                      )
                    }
                    className={INPUT_CLASS}
                  >
                    {PAYMENT_METHOD_OPTIONS.map((method) => (
                      <option key={method} value={method}>
                        {method}
                      </option>
                    ))}
                  </select>
                </FormField>

                <FormField label="Status Pembayaran">
                  <select
                    value={form.statusPembayaran}
                    onChange={(event) =>
                      handleChange(
                        'statusPembayaran',
                        event.target.value
                      )
                    }
                    className={INPUT_CLASS}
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

        {/* Form Actions */}
        <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5 pb-2">
          <button
            type="button"
            onClick={onCancel}
            className="w-full sm:w-auto px-5 py-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[13.5px] font-medium transition-colors"
          >
            Batal
          </button>

          <button
            type="submit"
            className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-[#18181B] hover:bg-zinc-800 text-white text-[13.5px] font-medium transition-colors"
          >
            {isEditing ? 'Simpan Perubahan' : 'Simpan Member'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default MemberFormPage;
