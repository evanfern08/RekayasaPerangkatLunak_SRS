import type { Pengajuan } from '../../domain/Pengajuan';
import { StatusBadge } from '../components/StatusBadge';

interface StatusPengajuanPageProps {
  applications: Pengajuan[];
  isLoading: boolean;
  onNavigateBeranda: () => void;
  onNavigateForm: () => void;
}

function formatTanggal(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function StatusPengajuanPage({
  applications,
  isLoading,
  onNavigateBeranda,
  onNavigateForm,
}: StatusPengajuanPageProps) {
  return (
    <main className="flex-1 max-w-6xl w-full mx-auto px-4 md:px-8 py-6 md:py-8 pb-24 flex flex-col gap-6">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 font-body text-body-sm text-on-surface-variant"
      >
        <button
          type="button"
          onClick={onNavigateBeranda}
          className="hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm cursor-pointer"
        >
          Beranda
        </button>
        <span className="material-symbols-outlined text-body-md" aria-hidden="true">
          chevron_right
        </span>
        <span className="font-label text-label-md text-on-surface" aria-current="page">
          Status Pengajuan
        </span>
      </nav>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex flex-col gap-1 max-w-2xl text-left">
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface">
            Status Pengajuan Beasiswa
          </h1>
          <p className="font-body text-body-md text-on-surface-variant text-left leading-relaxed">
            Riwayat pengajuan Anda lintas periode. Mahasiswa dapat mengajukan kembali pada periode
            yang berbeda.
          </p>
        </div>
        <button
          type="button"
          onClick={onNavigateForm}
          className="self-start md:self-auto px-6 py-2 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          Ajukan Beasiswa
        </button>
      </div>

      {isLoading ? (
        <div className="rounded-md bg-surface-container border border-outline p-6 flex flex-col gap-3">
          <div className="h-10 rounded-sm bg-surface-container-high animate-pulse" />
          <div className="h-14 rounded-sm bg-surface-container-high animate-pulse" />
        </div>
      ) : applications.length === 0 ? (
        /* Empty state with illustration and left-aligned "Belum ada pengajuan" text */
        <section className="rounded-md bg-surface-container border border-outline p-6 md:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-6">
          <div
            className="w-32 h-24 rounded-md bg-primary-container border border-outline flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <svg viewBox="0 0 96 72" className="w-24 h-20" fill="none">
              <rect
                x="20"
                y="10"
                width="44"
                height="52"
                rx="6"
                fill="#FFFFFF"
                stroke="#8C92A4"
                strokeWidth="2.5"
              />
              <line
                x1="28"
                y1="24"
                x2="56"
                y2="24"
                stroke="#CBD0DC"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <line
                x1="28"
                y1="34"
                x2="52"
                y2="34"
                stroke="#CBD0DC"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <line
                x1="28"
                y1="44"
                x2="44"
                y2="44"
                stroke="#CBD0DC"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle cx="64" cy="50" r="13" fill="#E8EBF8" stroke="#1E2A78" strokeWidth="2.5" />
              <path
                d="M64 44V51M64 55H64.01"
                stroke="#1E2A78"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className="flex flex-col items-start text-left gap-3 flex-1">
            <div className="flex flex-col gap-1 max-w-xl text-left">
              <h2 className="font-headline text-headline-md text-on-surface">
                Belum ada pengajuan
              </h2>
              <p className="font-body text-body-md text-on-surface-variant text-left leading-relaxed">
                Anda belum pernah mengirimkan pengajuan beasiswa pada periode mana pun. Ajukan
                beasiswa sekarang selagi periode pendaftaran masih terbuka.
              </p>
            </div>
            <button
              type="button"
              onClick={onNavigateForm}
              className="inline-flex items-center justify-center px-6 py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover shadow-sm font-label text-label-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Ajukan Beasiswa
            </button>
          </div>
        </section>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block w-full overflow-x-auto rounded-md border border-outline bg-surface shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-container border-b border-outline">
                <tr>
                  <th
                    scope="col"
                    className="px-6 py-4 font-label text-label-md text-on-surface-variant"
                  >
                    Periode
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-4 font-label text-label-md text-on-surface-variant"
                  >
                    Jenis Beasiswa
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-4 font-label text-label-md text-on-surface-variant"
                  >
                    Nomor Pengajuan
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-4 font-label text-label-md text-on-surface-variant"
                  >
                    Tanggal
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-4 font-label text-label-md text-on-surface-variant"
                  >
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline">
                {applications.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-surface-container/60 transition-colors duration-state-change"
                  >
                    <td className="px-6 py-4 font-label text-label-lg text-on-surface tabular-nums whitespace-nowrap">
                      {item.periodeId}
                    </td>
                    <td className="px-6 py-4 font-body text-body-md text-on-surface">
                      {item.jenisBeasiswa}
                    </td>
                    <td className="px-6 py-4 font-label text-label-lg text-primary tabular-nums whitespace-nowrap">
                      {item.nomorPengajuan}
                    </td>
                    <td className="px-6 py-4 font-body text-body-md text-on-surface-variant tabular-nums whitespace-nowrap">
                      {formatTanggal(item.tanggalPengajuan)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <StatusBadge status={item.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards (360px baseline) */}
          <div className="flex flex-col gap-3 md:hidden">
            {applications.map((item) => (
              <article
                key={item.id}
                className="rounded-md bg-surface border border-outline p-4 shadow-sm flex flex-col gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-md text-on-surface-variant tabular-nums">
                    Periode {item.periodeId}
                  </span>
                  <StatusBadge status={item.status} compact />
                </div>
                <span className="font-headline text-title-md text-primary tabular-nums">
                  {item.nomorPengajuan}
                </span>
                <span className="font-body text-body-md text-on-surface">{item.jenisBeasiswa}</span>
                <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                  Tanggal Pengajuan: {formatTanggal(item.tanggalPengajuan)}
                </span>
              </article>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
