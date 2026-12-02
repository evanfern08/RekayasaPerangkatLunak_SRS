import type { StatusPengajuan } from '../../domain/Pengajuan';

interface StatusBadgeProps {
  status: StatusPengajuan | 'Terbuka';
  compact?: boolean;
}

export function StatusBadge({ status, compact = false }: StatusBadgeProps) {
  const paddingClass = compact ? 'px-2 py-1' : 'px-3 py-1';

  if (status === 'Terbuka' || status === 'Diterima' || status === 'Lolos Verifikasi') {
    return (
      <span
        role="status"
        className={`inline-flex items-center gap-1 ${paddingClass} rounded-full bg-success-container text-on-success-container border border-success/30 whitespace-nowrap shrink-0`}
      >
        <span className="material-symbols-outlined text-body-md text-success" aria-hidden="true">
          check_circle
        </span>
        <span className="font-label text-label-md whitespace-nowrap">{status}</span>
      </span>
    );
  }

  if (status === 'Ditolak' || status === 'Tidak Diterima') {
    return (
      <span
        role="status"
        className={`inline-flex items-center gap-1 ${paddingClass} rounded-full bg-error-container text-on-error-container border border-error/30 whitespace-nowrap shrink-0`}
      >
        <span className="material-symbols-outlined text-body-md text-error" aria-hidden="true">
          error
        </span>
        <span className="font-label text-label-md whitespace-nowrap">{status}</span>
      </span>
    );
  }

  return (
    <span
      role="status"
      className={`inline-flex items-center gap-1 ${paddingClass} rounded-full bg-warning-container text-on-warning-container border border-warning/40 whitespace-nowrap shrink-0`}
    >
      <span
        className="material-symbols-outlined text-body-md text-on-warning-container"
        aria-hidden="true"
      >
        schedule
      </span>
      <span className="font-label text-label-md whitespace-nowrap">{status}</span>
    </span>
  );
}
