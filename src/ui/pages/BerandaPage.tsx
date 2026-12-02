import type { Pengajuan } from '../../domain/Pengajuan';
import { AVAILABLE_PERIODS, PeriodeBanner, type PeriodeInfo } from '../components/PeriodeBanner';
import { StatusBadge } from '../components/StatusBadge';

export const SCHOLARSHIP_OPTIONS = [
  {
    name: 'Beasiswa Prestasi',
    minIpk: '3.25',
    quota: '150 mahasiswa',
    benefit: 'Bantuan UKT & biaya hidup Rp 4.800.000 / semester',
    description:
      'Ditujukan bagi mahasiswa aktif Politeknik Negeri Malang dengan capaian IPK unggul dan rekam jejak prestasi akademik maupun non-akademik.',
  },
  {
    name: 'Beasiswa KIP Kuliah',
    minIpk: '2.75',
    quota: '200 mahasiswa',
    benefit: 'Pembebasan UKT penuh & tunjangan biaya hidup bulanan',
    description:
      'Program dukungan pendidikan vokasi bagi mahasiswa dari keluarga berpenghasilan terbatas agar dapat menyelesaikan studi tepat waktu.',
  },
  {
    name: 'Beasiswa Yayasan',
    minIpk: '3.00',
    quota: '80 mahasiswa',
    benefit: 'Bantuan UKT hingga Rp 5.000.000 / semester',
    description:
      'Beasiswa kolaborasi mitra yayasan pendidikan untuk mahasiswa berprestasi dan aktif dalam kegiatan kemahasiswaan Polinema.',
  },
];

interface BerandaPageProps {
  studentName: string;
  selectedPeriod: PeriodeInfo;
  onSelectPeriod: (period: PeriodeInfo) => void;
  applications: Pengajuan[];
  onApplyWithProgram: (programName: string) => void;
  onGoToStatus: () => void;
}

export function BerandaPage({
  studentName,
  selectedPeriod,
  onSelectPeriod,
  applications,
  onApplyWithProgram,
  onGoToStatus,
}: BerandaPageProps) {
  const activePeriodApp = applications.find((item) => item.periodeId === selectedPeriod.id);

  return (
    <main className="flex-1 max-w-6xl w-full mx-auto px-4 md:px-8 py-6 md:py-8 flex flex-col gap-6">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 font-body text-body-sm text-on-surface-variant"
      >
        <span className="font-label text-label-md text-on-surface" aria-current="page">
          Beranda
        </span>
      </nav>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex flex-col gap-1 max-w-2xl text-left">
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
            Portal Beasiswa Politeknik Negeri Malang
          </h1>
          <p className="font-body text-body-md text-on-surface-variant text-left leading-relaxed">
            Selamat datang, {studentName}. Pilih program beasiswa untuk periode aktif atau pantau
            status pengajuan Anda.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onGoToStatus}
            className="px-6 py-3 rounded-md bg-surface text-on-surface border border-outline hover:bg-surface-container font-label text-label-lg whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Status Pengajuan ({applications.length})
          </button>
          <button
            type="button"
            onClick={() => onApplyWithProgram(SCHOLARSHIP_OPTIONS[0].name)}
            className="px-6 py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover shadow-sm font-label text-label-lg whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Ajukan Beasiswa
          </button>
        </div>
      </div>

      <PeriodeBanner
        selectedPeriod={selectedPeriod ?? AVAILABLE_PERIODS[0]}
        onSelectPeriod={onSelectPeriod}
      />

      {activePeriodApp && (
        <section
          aria-label="Pengajuan tercatat pada periode terpilih"
          className="rounded-md bg-surface border border-outline p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
        >
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-md text-on-surface-variant">
              PENGAJUAN TERCATAT ({activePeriodApp.periodeId})
            </span>
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-headline text-title-lg text-primary tabular-nums">
                {activePeriodApp.nomorPengajuan}
              </span>
              <StatusBadge status={activePeriodApp.status} />
            </div>
            <p className="font-body text-body-md text-on-surface-variant">
              {activePeriodApp.jenisBeasiswa}
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToStatus}
            className="inline-flex items-center gap-1 px-4 py-2 rounded-md bg-primary-container text-on-primary-container hover:bg-outline/40 font-label text-label-lg whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span>Lihat Pengajuan Saya</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </section>
      )}

      <section aria-labelledby="daftar-program-beasiswa" className="flex flex-col gap-4">
        <div className="flex flex-col gap-1 text-left">
          <h2
            id="daftar-program-beasiswa"
            className="font-headline text-headline-md text-on-surface"
          >
            Program Beasiswa Tersedia
          </h2>
          <p className="font-body text-body-md text-on-surface-variant text-left leading-relaxed">
            Satu mahasiswa hanya dapat mengajukan satu kali pada setiap periode pendaftaran.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SCHOLARSHIP_OPTIONS.map((program) => (
            <article
              key={program.name}
              className="rounded-md bg-surface-container border border-outline p-6 flex flex-col justify-between gap-4 text-left"
            >
              <div className="flex flex-col gap-2">
                <h3 className="font-headline text-title-lg text-on-surface">{program.name}</h3>
                <p className="font-body text-body-md text-on-surface-variant text-left leading-relaxed">
                  {program.description}
                </p>
                <div className="pt-2 border-t border-outline flex flex-col gap-1 font-body text-body-sm text-on-surface-variant tabular-nums">
                  <div className="flex justify-between gap-2">
                    <span>Minimal IPK</span>
                    <span className="font-label text-label-md text-on-surface">
                      {program.minIpk}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span>Kuota</span>
                    <span className="font-label text-label-md text-on-surface">
                      {program.quota}
                    </span>
                  </div>
                  <div className="pt-1">
                    <span className="font-label text-label-md text-primary block text-left">
                      {program.benefit}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onApplyWithProgram(program.name)}
                className="w-full inline-flex items-center justify-center gap-1 px-4 py-2 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span>Ajukan</span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
