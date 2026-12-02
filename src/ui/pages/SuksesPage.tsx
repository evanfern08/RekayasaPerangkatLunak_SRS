import { useEffect, useState } from 'react';
import { StatusBadge } from '../components/StatusBadge';

interface SuksesPageProps {
  nomorPengajuan: string;
  status: string;
  periodeId: string;
  onGoToStatus: () => void;
  onGoToBeranda: () => void;
}

export function SuksesPage({
  nomorPengajuan,
  status,
  periodeId,
  onGoToStatus,
  onGoToBeranda,
}: SuksesPageProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(nomorPengajuan);
      }
    } catch {
      // Clipboard API unavailable
    }
    setCopied(true);
  };

  return (
    <main className="flex-1 max-w-2xl w-full mx-auto px-4 md:px-8 py-8 md:py-12 pb-24 flex flex-col items-center justify-center">
      <section className="w-full rounded-md bg-surface border border-outline p-6 md:p-8 shadow-md flex flex-col items-start text-left gap-4 md:gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 w-full">
          {/* Green Check Illustration */}
          <div
            className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-success-container border border-success/30 flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <svg viewBox="0 0 64 64" className="w-12 h-12" fill="none">
              <circle cx="32" cy="32" r="28" fill="#1F9D55" />
              <path
                d="M20 33L28 41L44 23"
                stroke="#FFFFFF"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <div className="flex flex-col gap-1 text-left flex-1">
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface">
              Pengajuan Berhasil Dikirim
            </h1>
            <p className="font-body text-body-sm md:text-body-md text-on-surface-variant text-left leading-relaxed">
              Berkas pengajuan beasiswa Anda untuk periode {periodeId} telah diterima dan masuk
              antrean verifikasi tim kemahasiswaan Politeknik Negeri Malang.
            </p>
          </div>
        </div>

        {/* Nomor Pengajuan Card */}
        <div className="w-full rounded-md bg-surface-container border border-outline p-4 md:p-6 flex flex-col gap-3">
          <div className="flex flex-col sm:flex-row flex-wrap items-center justify-between gap-3">
            <div className="flex flex-col items-center sm:items-start gap-1">
              <span className="font-label text-label-md text-on-surface-variant">
                NOMOR PENGAJUAN
              </span>
              <span className="font-headline text-headline-lg text-primary tabular-nums whitespace-nowrap">
                {nomorPengajuan}
              </span>
            </div>
            <StatusBadge
              status={
                status === 'Menunggu Verifikasi' ? 'Menunggu Verifikasi' : 'Menunggu Verifikasi'
              }
            />
          </div>

          <div className="flex justify-center sm:justify-end pt-2 border-t border-outline">
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="inline-flex items-center justify-center gap-1 px-4 py-2 rounded-sm bg-surface text-primary border border-outline hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {copied ? 'check' : 'content_copy'}
              </span>
              <span className="font-label text-label-lg">
                {copied ? 'Tersalin!' : 'Salin Nomor'}
              </span>
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="w-full flex flex-col sm:flex-row items-center justify-center gap-2 md:gap-3 pt-1">
          <button
            type="button"
            onClick={onGoToStatus}
            className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change shadow-sm font-label text-label-lg cursor-pointer whitespace-nowrap"
          >
            Lihat Status Pengajuan
          </button>
          <button
            type="button"
            onClick={onGoToBeranda}
            className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 rounded-md bg-surface text-on-surface border border-outline hover:bg-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change font-label text-label-lg cursor-pointer whitespace-nowrap"
          >
            Kembali ke Beranda
          </button>
        </div>
      </section>
    </main>
  );
}
