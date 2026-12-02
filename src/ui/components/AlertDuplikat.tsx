import { useEffect, useRef } from 'react';
import type { Pengajuan } from '../../domain/Pengajuan';
import { StatusBadge } from './StatusBadge';

export interface DuplicateErrorPayload {
  kode: string;
  pesan: string;
}

interface AlertDuplikatProps {
  error: DuplicateErrorPayload;
  existingApplication: Pengajuan | null;
  onViewMyApplications: () => void;
  onDismiss: () => void;
}

function formatTanggalIndonesia(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function AlertDuplikat({
  error,
  existingApplication,
  onViewMyApplications,
  onDismiss,
}: AlertDuplikatProps) {
  const alertRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    alertRef.current?.focus();
    alertRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [error]);

  return (
    <div className="flex flex-col gap-4">
      <section
        ref={alertRef}
        role="alert"
        tabIndex={-1}
        aria-live="assertive"
        className="w-full rounded-md bg-error-container border border-error/40 border-l-4 border-l-error p-4 md:p-6 shadow-md focus:outline-none focus:ring-2 focus:ring-error"
      >
        <div className="flex items-start gap-3 md:gap-4">
          <div className="hidden md:flex w-11 h-11 rounded-full bg-surface border border-error/30 items-center justify-center shrink-0">
            <span
              className="material-symbols-outlined text-headline-lg text-error"
              aria-hidden="true"
            >
              warning
            </span>
          </div>
          <span
            className="md:hidden material-symbols-outlined text-headline-md text-error shrink-0 mt-0.5"
            aria-hidden="true"
          >
            warning
          </span>

          <div className="flex flex-col gap-1 md:gap-2 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-headline text-title-md md:text-headline-md text-on-error-container">
                Pengajuan Ditolak: Anda Sudah Mengajukan
              </h2>
              <span className="inline-flex items-center px-2 py-1 rounded-sm bg-surface text-on-error-container border border-error/30 font-label text-label-md">
                Kode: {error.kode}
              </span>
            </div>

            <p className="font-body text-body-sm md:text-body-md text-on-error-container text-pretty">
              {error.pesan}
            </p>

            <div className="flex flex-wrap items-center gap-3 md:gap-4 pt-1">
              <button
                type="button"
                onClick={onViewMyApplications}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-md bg-primary text-on-primary hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change font-label text-label-lg cursor-pointer whitespace-nowrap"
              >
                <span>Lihat Pengajuan Saya</span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
              <button
                type="button"
                onClick={onDismiss}
                className="px-3 py-2 rounded-md font-label text-label-lg text-on-error-container hover:bg-error/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error transition-colors duration-state-change cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      </section>

      {existingApplication && (
        <section
          aria-label="Ringkasan pengajuan yang sudah tercatat"
          className="rounded-md bg-surface border border-outline p-4 md:p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center gap-4"
        >
          {/* Overlapping documents illustration */}
          <div
            className="w-20 h-16 rounded-sm bg-primary-container border border-outline flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <svg viewBox="0 0 64 52" className="w-14 h-12" fill="none">
              <rect
                x="10"
                y="6"
                width="26"
                height="34"
                rx="4"
                fill="#FFFFFF"
                stroke="#8C92A4"
                strokeWidth="2"
              />
              <line
                x1="16"
                y1="15"
                x2="30"
                y2="15"
                stroke="#CBD0DC"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <line
                x1="16"
                y1="22"
                x2="28"
                y2="22"
                stroke="#CBD0DC"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <rect
                x="24"
                y="12"
                width="28"
                height="34"
                rx="4"
                fill="#FFFFFF"
                stroke="#1E2A78"
                strokeWidth="2"
              />
              <line
                x1="30"
                y1="21"
                x2="46"
                y2="21"
                stroke="#1E2A78"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <line
                x1="30"
                y1="28"
                x2="44"
                y2="28"
                stroke="#E8761A"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="48" cy="14" r="7" fill="#D64545" />
              <path
                d="M48 10.5V14.5M48 17H48.01"
                stroke="#FFFFFF"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <div className="flex flex-col gap-1 min-w-0 flex-1">
            <span className="font-label text-label-md text-on-surface-variant">
              PENGAJUAN TERCATAT PADA PERIODE {existingApplication.periodeId}
            </span>
            <div className="flex flex-wrap items-center gap-2 md:gap-3">
              <span className="font-headline text-title-md md:text-title-lg text-primary tabular-nums">
                {existingApplication.nomorPengajuan}
              </span>
              <StatusBadge status={existingApplication.status} />
            </div>
            <p className="font-body text-body-sm md:text-body-md text-on-surface-variant tabular-nums">
              Tanggal Pengajuan: {formatTanggalIndonesia(existingApplication.tanggalPengajuan)} •{' '}
              {existingApplication.jenisBeasiswa}
            </p>
          </div>
        </section>
      )}
    </div>
  );
}
