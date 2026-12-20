
import { useEffect, useState } from 'react';
import {
  Search,
  UserRound,
  UserPlus,
  X,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  ReceiptText,
  LockKeyhole,
} from 'lucide-react';

import { getPackages } from '../../members/api/packageApi';
import {
  getNonMemberVisitors,
  checkInNonMember,
} from '../api/attendanceApi';

const formatCurrency = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const formatDate = (value) => {
  if (!value) return '-';

  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) return '-';

  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export default function CheckInNonMemberModal({
  accessToken,
  onClose,
  onSuccess,
  onSwitchToMember,
}) {
  // Jenis pengunjung.
  const [visitorMode, setVisitorMode] = useState('baru');

  // Pengunjung lama.
  const [searchInput, setSearchInput] = useState('');
  const [visitors, setVisitors] = useState([]);
  const [selectedVisitor, setSelectedVisitor] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  // Identitas pengunjung baru.
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState('Laki-Laki');
  const [address, setAddress] = useState('');

  // Paket harian.
  const [packages, setPackages] = useState([]);
  const [selectedPackageId, setSelectedPackageId] = useState('');
  const [isLoadingPackages, setIsLoadingPackages] = useState(true);
  const [packageError, setPackageError] = useState('');

  // Data kunjungan dan pembayaran.
  const [locker, setLocker] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [paymentStatus, setPaymentStatus] = useState('Lunas');

  // Request state.
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [success, setSuccess] = useState(false);

  // Pengunjung yang berhasil check-in.
  const [successVisitorName, setSuccessVisitorName] = useState('');

  // ==========================================
  // LOAD DAILY PACKAGES
  // ==========================================

  useEffect(() => {
    let isActive = true;

    const loadPackages = async () => {
      setIsLoadingPackages(true);
      setPackageError('');

      try {
        const result = await getPackages(accessToken, {
          satuan_durasi: 'Hari',
        });

        if (!isActive) return;

        setPackages(result);
      } catch (err) {
        if (!isActive) return;

        setPackageError(
          err.message || 'Gagal mengambil paket harian.'
        );
      } finally {
        if (isActive) {
          setIsLoadingPackages(false);
        }
      }
    };

    if (accessToken) {
      loadPackages();
    }

    return () => {
      isActive = false;
    };
  }, [accessToken]);

  const selectedPackage = packages.find(
    (item) =>
      Number(item.id_paket) === Number(selectedPackageId)
  );

  // ==========================================
  // SEARCH RETURNING VISITOR
  // ==========================================

  const handleSearchVisitor = async () => {

    if (!searchInput.trim()) {
      setSubmitError('Masukkan nama atau nomor telepon pengunjung.');
      return;
    }

    setIsSearching(true);
    setSubmitError('');
    setSelectedVisitor(null);
    setHasSearched(false);

    try {
      const result = await getNonMemberVisitors(
        accessToken,
        searchInput
      );

      setVisitors(result);
      setHasSearched(true);
    } catch (err) {
      setVisitors([]);
      setSubmitError(
        err.message || 'Gagal mencari pengunjung.'
      );
    } finally {
      setIsSearching(false);
    }
  };

  // ==========================================
  // CHANGE VISITOR MODE
  // ==========================================

  const handleModeChange = (mode) => {
    setVisitorMode(mode);
    setSelectedVisitor(null);
    setSearchInput('');
    setVisitors([]);
    setHasSearched(false);
    setSubmitError('');
  };

  // ==========================================
  // SUBMIT CHECK-IN
  // ==========================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    setSubmitError('');

    if (!selectedPackage) {
      setSubmitError('Silakan pilih paket harian.');
      return;
    }

    if (visitorMode === 'terdaftar' && !selectedVisitor) {
      setSubmitError('Silakan pilih pengunjung terlebih dahulu.');
      return;
    }

    if (visitorMode === 'baru') {
      if (!name.trim()) {
        setSubmitError('Nama pengunjung wajib diisi.');
        return;
      }

      if (!phone.trim()) {
        setSubmitError('Nomor telepon wajib diisi.');
        return;
      }

      if (!gender) {
        setSubmitError('Gender wajib dipilih.');
        return;
      }

      if (!address.trim()) {
        setSubmitError('Alamat pengunjung wajib diisi.');
        return;
      }
    }

    const sharedPayload = {
      id_paket: Number(selectedPackage.id_paket),
      nomor_loker: locker.trim() || null,
      metode_pembayaran: paymentMethod,
      status_pembayaran: paymentStatus,
    };

    const payload =
      visitorMode === 'terdaftar'
        ? {
            id_pengunjung: Number(
              selectedVisitor.id_pengunjung
            ),
            ...sharedPayload,
          }
        : {
            nama_pengunjung: name.trim(),
            no_telp: phone.trim(),
            jenis_kelamin: gender,
            alamat_pengunjung: address.trim(),
            ...sharedPayload,
          };

    setIsSubmitting(true);

    try {
      await checkInNonMember(accessToken, payload);

      setSuccessVisitorName(
        visitorMode === 'terdaftar'
          ? selectedVisitor.nama_pengunjung
          : name.trim()
      );

      setSuccess(true);

      // Refresh halaman Attendance.
      onSuccess?.();
    } catch (err) {
      setSubmitError(
        err.message || 'Check-in Non-member gagal diproses.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-3 sm:p-5"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !isSubmitting
        ) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkin-nonmember-title"
        className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        {/* HEADER */}
        <div className="flex items-start justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
          <div>
            <h2
              id="checkin-nonmember-title"
              className="text-lg font-semibold text-slate-900"
            >
              Check-in Non-member
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Catat kunjungan pengunjung harian.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 disabled:opacity-40"
            aria-label="Tutup modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {!success && (
          <>
            {/* VISITOR CATEGORY */}
            <div className="grid grid-cols-2 gap-1 border-b border-slate-100 bg-slate-50 p-3">
              <button
                type="button"
                onClick={onSwitchToMember}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-white"
              >
                Member
              </button>

              <button
                type="button"
                className="rounded-lg bg-white px-3 py-2.5 text-sm font-semibold text-slate-900 shadow-sm ring-1 ring-slate-200"
              >
                Non-member
              </button>
            </div>
          </>
        )}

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
              Kunjungan Non-member {successVisitorName} berhasil dicatat.
            </p>

            <p className="mt-2 text-xs text-teal-700">
              Transaksi Kunjungan Harian telah dibuat otomatis.
            </p>

            <button
              type="button"
              onClick={onClose}
              className="mt-6 w-full rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-800"
            >
              Selesai
            </button>
          </div>
        ) : (
          <>
            <form
              id="non-member-checkin-form"
              onSubmit={handleSubmit}
              className="flex min-h-0 flex-1 flex-col"
            >
              <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5 sm:px-6">

                {/* VISITOR MODE */}
                <fieldset>
                  <legend className="mb-2 block text-xs font-semibold text-slate-700">
                    Jenis Pengunjung
                  </legend>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleModeChange('baru')}
                      className={`rounded-lg border px-3 py-2.5 text-xs font-medium transition ${
                        visitorMode === 'baru'
                          ? 'border-teal-600 bg-teal-50 text-teal-800'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      Pengunjung Baru
                    </button>

                    <button
                      type="button"
                      onClick={() => handleModeChange('terdaftar')}
                      className={`rounded-lg border px-3 py-2.5 text-xs font-medium transition ${
                        visitorMode === 'terdaftar'
                          ? 'border-teal-600 bg-teal-50 text-teal-800'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      Pernah Berkunjung
                    </button>
                  </div>
                </fieldset>

                {/* RETURNING VISITOR */}
                {visitorMode === 'terdaftar' ? (
                  <div className="space-y-3">
                    <div>
                      <label
                        htmlFor="returning-visitor-search"
                        className="mb-2 block text-xs font-medium text-slate-700"
                      >
                        Cari Pengunjung
                      </label>

                      <div className="flex gap-2">
                        <div className="relative min-w-0 flex-1">
                          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                          <input
                            id="returning-visitor-search"
                            type="text"
                            value={searchInput}
                            onChange={(event) =>
                              setSearchInput(event.target.value)
                            }
                            placeholder="Nama atau nomor telepon..."
                            className="h-10 w-full rounded-lg border border-slate-200 pl-9 pr-3 text-xs outline-none focus:border-zinc-400 focus:ring-2 focus:ring-zinc-100"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={handleSearchVisitor}
                          disabled={isSearching}
                          className="rounded-lg bg-zinc-900 px-4 text-xs font-medium text-white hover:bg-zinc-800 disabled:opacity-50"
                        >
                          {isSearching ? (
                            <LoaderCircle className="h-4 w-4 animate-spin" />
                          ) : (
                            'Cari'
                          )}
                        </button>
                      </div>
                    </div>

                    {isSearching ? (
                      <div className="py-6 text-center">
                        <LoaderCircle className="mx-auto h-6 w-6 animate-spin text-slate-400" />
                        <p className="mt-2 text-xs text-slate-500">
                          Mencari pengunjung...
                        </p>
                      </div>
                    ) : visitors.length > 0 ? (
                      <div className="overflow-hidden rounded-xl border border-slate-200">
                        <div className="flex items-center justify-between bg-slate-50 px-3 py-2">
                          <p className="text-[11px] font-semibold text-slate-700">
                            Hasil pencarian
                          </p>
                          <span className="text-[10px] text-slate-400">
                            {visitors.length} hasil
                          </span>
                        </div>

                        <div className="divide-y divide-slate-100">
                          {visitors.map((visitor) => {
                            const isSelected =
                              Number(selectedVisitor?.id_pengunjung) ===
                              Number(visitor.id_pengunjung);

                            return (
                              <button
                                key={visitor.id_pengunjung}
                                type="button"
                                onClick={() => {
                                  setSelectedVisitor(visitor);
                                  setSubmitError('');
                                }}
                                className={`flex w-full items-center justify-between gap-3 px-3 py-3 text-left transition ${
                                  isSelected
                                    ? 'bg-teal-50'
                                    : 'bg-white hover:bg-slate-50'
                                }`}
                              >
                                <div className="flex min-w-0 items-center gap-2.5">
                                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100">
                                    <UserRound className="h-4 w-4 text-slate-500" />
                                  </div>

                                  <div className="min-w-0">
                                    <p className="truncate text-xs font-semibold text-slate-800">
                                      {visitor.nama_pengunjung}
                                    </p>

                                    <p className="mt-0.5 text-[10px] text-slate-400">
                                      ID: {visitor.id_pengunjung}
                                      {' · '}
                                      {visitor.no_telp}
                                    </p>

                                    <p className="mt-1 text-[10px] text-slate-500">
                                      Terakhir berkunjung:{' '}
                                      {formatDate(
                                        visitor.tanggal_kunjungan_terakhir
                                      )}
                                    </p>
                                  </div>
                                </div>

                                {isSelected ? (
                                  <CheckCircle2 className="h-5 w-5 shrink-0 text-teal-600" />
                                ) : (
                                  <span className="h-4 w-4 shrink-0 rounded-full border border-slate-300" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-xl border border-dashed border-slate-200 px-4 py-7 text-center">
                        <UserRound className="mx-auto h-7 w-7 text-slate-300" />

                        <p className="mt-2 text-xs font-medium text-slate-600">
                          {hasSearched
                            ? 'Pengunjung tidak ditemukan.'
                            : 'Cari pengunjung yang pernah berkunjung.'}
                        </p>

                        <p className="mt-1 text-[10px] text-slate-400">
                          Gunakan nama atau nomor telepon yang terdaftar.
                        </p>
                      </div>
                    )}

                    {selectedVisitor && (
                      <div className="rounded-lg border border-teal-200 bg-teal-50 p-3">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-teal-600" />
                          <p className="text-xs font-semibold text-teal-800">
                            Pengunjung dipilih
                          </p>
                        </div>

                        <p className="mt-1 text-sm font-semibold text-slate-800">
                          {selectedVisitor.nama_pengunjung}
                        </p>

                        <p className="mt-0.5 text-[11px] text-slate-500">
                          ID Pengunjung: {selectedVisitor.id_pengunjung}
                        </p>

                        <p className="mt-1 text-[10px] text-teal-800">
                          Profil lama akan digunakan. Tidak membuat identitas baru.
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  /* NEW VISITOR FORM */
                  <div className="space-y-3">
                    <div>
                      <label
                        htmlFor="new-visitor-name"
                        className="mb-1.5 block text-xs font-medium text-slate-700"
                      >
                        Nama Pengunjung *
                      </label>

                      <input
                        id="new-visitor-name"
                        type="text"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        placeholder="Masukkan nama lengkap"
                        required
                        className="h-10 w-full rounded-lg border border-slate-200 px-3 text-xs outline-none focus:border-zinc-400"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="new-visitor-phone"
                          className="mb-1.5 block text-xs font-medium text-slate-700"
                        >
                          Nomor Telepon *
                        </label>

                        <input
                          id="new-visitor-phone"
                          type="tel"
                          value={phone}
                          onChange={(event) =>
                            setPhone(event.target.value)
                          }
                          placeholder="08xxxxxxxxxx"
                          required
                          className="h-10 w-full rounded-lg border border-slate-200 px-3 text-xs outline-none focus:border-zinc-400"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="new-visitor-gender"
                          className="mb-1.5 block text-xs font-medium text-slate-700"
                        >
                          Gender *
                        </label>

                        <select
                          id="new-visitor-gender"
                          value={gender}
                          onChange={(event) =>
                            setGender(event.target.value)
                          }
                          required
                          className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs outline-none focus:border-zinc-400"
                        >
                          <option value="Laki-Laki">Laki-Laki</option>
                          <option value="Wanita">Wanita</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="new-visitor-address"
                        className="mb-1.5 block text-xs font-medium text-slate-700"
                      >
                        Alamat *
                      </label>

                      <textarea
                        id="new-visitor-address"
                        value={address}
                        onChange={(event) =>
                          setAddress(event.target.value)
                        }
                        placeholder="Masukkan alamat pengunjung"
                        rows={2}
                        required
                        className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2.5 text-xs outline-none focus:border-zinc-400"
                      />
                    </div>

                    <p className="rounded-lg bg-amber-50 px-3 py-2 text-[10px] leading-relaxed text-amber-800">
                      Pastikan pengunjung belum memiliki profil. Untuk
                      pengunjung lama, gunakan pilihan Pernah Berkunjung
                      agar tidak membuat identitas ganda.
                    </p>
                  </div>
                )}

                {/* PACKAGE */}
                <div className="border-t border-slate-100 pt-4">
                  <label
                    htmlFor="non-member-package"
                    className="mb-2 block text-xs font-semibold text-slate-700"
                  >
                    Paket Harian *
                  </label>

                  {isLoadingPackages ? (
                    <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-3 text-xs text-slate-500">
                      <LoaderCircle className="h-4 w-4 animate-spin" />
                      Memuat paket harian...
                    </div>
                  ) : packageError ? (
                    <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                      {packageError}
                      <button
                        type="button"
                        onClick={() => window.location.reload()}
                        className="ml-2 font-semibold underline"
                      >
                        Muat ulang
                      </button>
                    </div>
                  ) : packages.length === 0 ? (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                      Belum ada paket dengan satuan durasi Hari.
                    </div>
                  ) : (
                    <select
                      id="non-member-package"
                      value={selectedPackageId}
                      onChange={(event) =>
                        setSelectedPackageId(event.target.value)
                      }
                      required
                      className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs outline-none focus:border-zinc-400"
                    >
                      <option value="" disabled hidden>
                        Pilih paket harian
                      </option>

                      {packages.map((item) => (
                        <option
                          key={item.id_paket}
                          value={item.id_paket}
                        >
                          {item.nama_paket} — {formatCurrency(item.harga)}
                        </option>
                      ))}
                    </select>
                  )}

                  {selectedPackage && (
                    <div className="mt-2 flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2.5">
                      <span className="text-xs text-slate-500">
                        Harga paket
                      </span>

                      <span className="text-sm font-semibold text-slate-900">
                        {formatCurrency(selectedPackage.harga)}
                      </span>
                    </div>
                  )}
                </div>

                {/* LOCKER */}
                <div>
                  <label
                    htmlFor="non-member-locker"
                    className="mb-1.5 block text-xs font-medium text-slate-700"
                  >
                    Nomor Loker
                    <span className="ml-1 font-normal text-slate-400">
                      (Opsional)
                    </span>
                  </label>

                  <div className="relative">
                    <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                    <input
                      id="non-member-locker"
                      type="text"
                      value={locker}
                      onChange={(event) =>
                        setLocker(event.target.value)
                      }
                      placeholder="Contoh: L-10"
                      className="h-10 w-full rounded-lg border border-slate-200 pl-9 pr-3 text-xs outline-none focus:border-zinc-400"
                    />
                  </div>
                </div>

                {/* PAYMENT */}
                <div className="space-y-3 border-t border-slate-100 pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                      <ReceiptText className="h-4 w-4" />
                      Pembayaran Check-in
                    </div>

                    <span className="rounded-md bg-teal-50 px-2 py-1 text-[10px] font-medium text-teal-700">
                      Otomatis ke Transaksi
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="non-member-payment-method"
                        className="mb-1.5 block text-xs font-medium text-slate-700"
                      >
                        Metode Pembayaran *
                      </label>

                      <select
                        id="non-member-payment-method"
                        value={paymentMethod}
                        onChange={(event) =>
                          setPaymentMethod(event.target.value)
                        }
                        className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs outline-none focus:border-zinc-400"
                      >
                        <option value="Cash">Cash</option>
                        <option value="Transfer">Transfer</option>
                        <option value="QRIS">QRIS</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="non-member-payment-status"
                        className="mb-1.5 block text-xs font-medium text-slate-700"
                      >
                        Status Pembayaran *
                      </label>

                      <select
                        id="non-member-payment-status"
                        value={paymentStatus}
                        onChange={(event) =>
                          setPaymentStatus(event.target.value)
                        }
                        className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs outline-none focus:border-zinc-400"
                      >
                        <option value="Lunas">Lunas</option>
                        <option value="Belum_Bayar">Belum Bayar</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* ERROR */}
                {submitError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />

                    <p className="text-xs text-rose-700">
                      {submitError}
                    </p>
                  </div>
                )}
              </div>

              {/* FOOTER */}
              <div className="border-t border-slate-100 bg-white p-4 sm:px-6">
                <button
                  type="submit"
                  disabled={
                    isSubmitting ||
                    isLoadingPackages ||
                    Boolean(packageError) ||
                    packages.length === 0 ||
                    !selectedPackageId ||
                    (visitorMode === 'terdaftar' && !selectedVisitor)
                  }
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-zinc-900 px-4 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {isSubmitting ? (
                    <>
                      <LoaderCircle className="h-4 w-4 animate-spin" />
                      Memproses Check-in...
                    </>
                  ) : (
                    <>
                      <UserPlus className="h-4 w-4" />
                      Simpan Check-in
                    </>
                  )}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
