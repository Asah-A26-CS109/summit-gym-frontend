import { useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  LoaderCircle,
  Sparkles,
  X,
} from 'lucide-react';

import { useAuth } from '../../authentication/hooks/useAuth';
import { generateMemberDraftMessage } from '../api/aiApi';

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
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11.5px] font-medium ${styles[risk] || 'border-slate-200 bg-slate-100 text-slate-700'
        }`}
    >
      <Sparkles className="h-3 w-3" />
      {risk}
    </span>
  );
}

export default function AIInsightCard({
  member,
  currentPackage,
  currentEndDate,
  onCopyReminderSuccess = () => { },
}) {
  const { accessToken } = useAuth();

  const [reminderModalOpen, setReminderModalOpen] = useState(false);
  const [draftText, setDraftText] = useState('');
  const [draftSource, setDraftSource] = useState('');
  const [draftDaysLeft, setDraftDaysLeft] = useState(null);
  const [draftDueDate, setDraftDueDate] = useState('');
  const [draftError, setDraftError] = useState('');
  const [copyError, setCopyError] = useState('');
  const [isGeneratingDraft, setIsGeneratingDraft] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleGenerateReminder = async () => {
    setReminderModalOpen(true);
    setCopied(false);
    setDraftText('');
    setDraftSource('');
    setDraftDaysLeft(null);
    setDraftDueDate('');
    setDraftError('');
    setCopyError('');

    const idMembership = Number(member?.idMembership);

    if (!Number.isInteger(idMembership) || idMembership <= 0) {
      setDraftError('ID Membership tidak ditemukan.');
      return;
    }

    if (!accessToken) {
      setDraftError(
        'Sesi login tidak tersedia. Silakan login kembali.'
      );
      return;
    }

    setIsGeneratingDraft(true);

    try {
      const result = await generateMemberDraftMessage(
        accessToken,
        idMembership
      );

      const daysLeft =
        result.sisa_hari === null ||
          result.sisa_hari === undefined
          ? null
          : Number(result.sisa_hari);

      setDraftText(result.draf);
      setDraftSource(result.sumber || '');
      setDraftDueDate(
        result.tanggal_jatuh_tempo || currentEndDate || ''
      );
      setDraftDaysLeft(
        Number.isFinite(daysLeft) ? daysLeft : null
      );
    } catch (err) {
      setDraftError(
        err.message ||
        'Gagal membuat draf pengingat. Silakan coba lagi.'
      );
    } finally {
      setIsGeneratingDraft(false);
    }
  };

  const handleCopyText = async () => {
    if (!draftText.trim()) return;

    try {
      await navigator.clipboard.writeText(draftText);

      setCopied(true);
      setCopyError('');

      onCopyReminderSuccess();
    } catch {
      setCopyError(
        'Pesan tidak dapat disalin. Periksa izin clipboard browser.'
      );
      setCopied(false);
    }
  };

  const closeModal = () => {
    if (!isGeneratingDraft) {
      setReminderModalOpen(false);
    }
  };

  return (
    <>
      {/* AI Insight */}
      <div className="space-y-4 rounded-xl border border-slate-200/80 bg-white p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Sparkles className="h-4 w-4 text-zinc-800" />

            <h3 className="text-[14.5px] font-semibold text-slate-900">
              Prediksi Perpanjangan AI
            </h3>
          </div>

          <RiskBadge risk={member.risikoAI} />
        </div>

        <p className="text-[12.5px] leading-relaxed text-slate-500">
          Berdasarkan frekuensi kunjungan (
          {member.kunjungan30Hari != null
            ? `${member.kunjungan30Hari} kali`
            : 'data belum tersedia '}
          dalam 30 hari terakhir) dan riwayat perpanjangan.
        </p>

        <button
          type="button"
          onClick={handleGenerateReminder}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-[13px] font-medium text-white transition hover:bg-slate-800"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#FDD103]" />
          Buat Draf Pengingat
        </button>
      </div>

      {/* AI Draft Message Modal */}
      {reminderModalOpen && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-[2px]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="draft-reminder-title"
            className="my-auto w-full max-w-lg overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 bg-slate-50/50 px-5 py-4">
              <div>
                <h2
                  id="draft-reminder-title"
                  className="text-[17px] font-semibold text-slate-900"
                >
                  Draf Pengingat Perpanjangan
                </h2>

                <p className="mt-0.5 text-[13px] text-slate-500">
                  Pesan pengingat untuk {member.nama} ({currentPackage})
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={isGeneratingDraft}
                aria-label="Tutup modal"
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-200 hover:text-slate-700 disabled:opacity-40"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Content */}
            <div className="space-y-3 px-5 py-5">
              {(draftSource ||
                draftDueDate ||
                draftDaysLeft !== null) && (
                  <div className="flex flex-wrap items-center gap-2">
                    {draftSource && (
                      <span className="inline-flex items-center gap-1 rounded-md border border-violet-100 bg-violet-50 px-2.5 py-1 text-[11px] font-medium text-violet-700">
                        <Sparkles className="h-3 w-3" />

                        {draftSource.toLowerCase() === 'gemini'
                          ? 'Dibuat dengan AI'
                          : draftSource.toLowerCase() === 'template'
                            ? 'Dibuat dengan Template'
                            : `Sumber: ${draftSource}`}
                      </span>
                    )}

                    {draftDueDate && (
                      <span className="rounded-md bg-slate-100 px-2.5 py-1 text-[11px] text-slate-600">
                        Jatuh tempo: {formatDateIndo(draftDueDate)}
                      </span>
                    )}

                    {draftDaysLeft !== null && (
                      <span className="rounded-md bg-slate-100 px-2.5 py-1 text-[11px] text-slate-600">
                        {draftDaysLeft > 0
                          ? `Berakhir dalam ${draftDaysLeft} hari`
                          : draftDaysLeft === 0
                            ? 'Berakhir hari ini'
                            : `Berakhir ${Math.abs(draftDaysLeft)} hari lalu`}
                      </span>
                    )}
                  </div>
                )}

              {isGeneratingDraft ? (
                <div className="flex min-h-40 flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-6 text-center">
                  <LoaderCircle className="h-6 w-6 animate-spin text-slate-700" />

                  <div>
                    <p className="text-sm font-medium text-slate-800">
                      Sedang membuat draf pesan...
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      AI sedang menyusun pesan pengingat berdasarkan data membership.
                    </p>
                  </div>
                </div>
              ) : draftError ? (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-[12px] leading-relaxed text-rose-700"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{draftError}</span>
                </div>
              ) : (
                <>
                  <textarea
                    rows={6}
                    value={draftText}
                    onChange={(event) => {
                      setDraftText(event.target.value);
                      setCopied(false);
                      setCopyError('');
                    }}
                    placeholder="Draf pesan akan muncul di sini..."
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50/50 p-3.5 text-[13.5px] leading-relaxed text-zinc-800 outline-none transition focus:border-zinc-900 focus:bg-white"
                  />

                  <p className="text-[12px] text-slate-400">
                    Draf dapat disunting terlebih dahulu sebelum disalin dan dikirim kepada member.
                  </p>

                  {copyError && (
                    <p role="alert" className="text-xs text-rose-600">
                      {copyError}
                    </p>
                  )}
                </>
              )}
            </div>

            {/* Footer */}
            <div className="flex flex-col-reverse items-stretch justify-end gap-2 border-t border-slate-200 bg-slate-50/70 px-5 py-4 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={closeModal}
                disabled={isGeneratingDraft}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-[13px] font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
              >
                Tutup
              </button>

              {draftError && (
                <button
                  type="button"
                  onClick={handleGenerateReminder}
                  disabled={isGeneratingDraft}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-[13px] font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Coba Lagi
                </button>
              )}

              <button
                type="button"
                onClick={handleCopyText}
                disabled={
                  isGeneratingDraft ||
                  !draftText.trim() ||
                  Boolean(draftError)
                }
                className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-[13px] font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${copied
                    ? 'bg-teal-600 text-white'
                    : 'bg-[#18181B] text-white hover:bg-zinc-800'
                  }`}
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4" />
                    Tersalin
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    Salin Pesan
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}