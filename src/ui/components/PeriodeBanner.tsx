import { StatusBadge } from './StatusBadge';

export interface PeriodeInfo {
  id: 'P-2026-1' | 'P-2026-2';
  deadline: string;
}

export const AVAILABLE_PERIODS: PeriodeInfo[] = [
  { id: 'P-2026-1', deadline: '31 Desember 2026' },
  { id: 'P-2026-2', deadline: '30 Juni 2027' },
];

interface PeriodeBannerProps {
  selectedPeriod: PeriodeInfo;
  onSelectPeriod?: (period: PeriodeInfo) => void;
}

export function PeriodeBanner({ selectedPeriod, onSelectPeriod }: PeriodeBannerProps) {
  return (
    <div
      role="status"
      className="w-full rounded-md bg-info-container border border-info/30 px-4 md:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    >
      <div className="flex flex-col sm:flex-row sm:items-center gap-2 md:gap-3">
        <div className="flex items-center gap-2 md:gap-3">
          <span
            className="material-symbols-outlined text-title-lg text-info shrink-0"
            aria-hidden="true"
          >
            calendar_month
          </span>
          <span className="font-label text-label-md md:text-label-lg text-on-info-container tabular-nums">
            Periode Pendaftaran: {selectedPeriod.id} | Ditutup {selectedPeriod.deadline}
          </span>
        </div>
        <StatusBadge status="Terbuka" compact />
      </div>

      {onSelectPeriod && (
        <div
          className="inline-flex items-center gap-1 bg-surface/90 border border-info/30 rounded-sm p-1 self-start sm:self-auto"
          role="group"
          aria-label="Pilih periode pendaftaran"
        >
          {AVAILABLE_PERIODS.map((period) => {
            const isSelected = period.id === selectedPeriod.id;
            return (
              <button
                key={period.id}
                type="button"
                onClick={() => onSelectPeriod(period)}
                aria-pressed={isSelected}
                className={`px-2 py-1 rounded-sm font-label text-label-md tabular-nums whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change ${
                  isSelected
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'text-on-info-container hover:bg-info-container'
                }`}
              >
                {period.id}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
