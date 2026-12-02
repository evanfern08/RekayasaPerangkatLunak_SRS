import { useState } from 'react';
import type { Pengajuan } from '../../domain/Pengajuan';
import type { FieldError } from '../../domain/errors';
import { AlertDuplikat, type DuplicateErrorPayload } from '../components/AlertDuplikat';
import { FileUpload, type UiBerkasItem } from '../components/FileUpload';
import { PeriodeBanner, type PeriodeInfo } from '../components/PeriodeBanner';

const JENIS_BEASISWA_LIST = ['Beasiswa Prestasi', 'Beasiswa KIP Kuliah', 'Beasiswa Yayasan'];

const DEFAULT_ALASAN =
  'Saya aktif dalam kegiatan riset mahasiswa Jurusan Teknologi Informasi dengan IPK 3.82 dan membutuhkan dukungan biaya pendidikan untuk menyelesaikan tugas akhir.';

const DEFAULT_FILES: UiBerkasItem[] = [
  {
    id: 'default-transkrip',
    nama: 'Transkrip_Nilai_Sem5.pdf',
    ukuran: 1258291,
    tipe: 'application/pdf',
  },
];

function formatThousandSeparator(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function parseThousandNumber(formatted: string): number {
  const digits = formatted.replace(/\D/g, '');
  if (!digits) return Number.NaN;
  return Number.parseInt(digits, 10);
}

interface FormPengajuanPageProps {
  studentNim: string;
  selectedPeriod: PeriodeInfo;
  onSelectPeriod: (period: PeriodeInfo) => void;
  selectedJenisBeasiswa: string;
  onSelectJenisBeasiswa: (value: string) => void;
  onSuccessCreated: (nomorPengajuan: string, status: string, periodeId: string) => void;
  onRecordHttpTrace: (method: string, endpoint: string, status: number, body: unknown) => void;
  onNavigateBeranda: () => void;
  onNavigateStatus: () => void;
}

export function FormPengajuanPage({
  studentNim,
  selectedPeriod,
  onSelectPeriod,
  selectedJenisBeasiswa,
  onSelectJenisBeasiswa,
  onSuccessCreated,
  onRecordHttpTrace,
  onNavigateBeranda,
  onNavigateStatus,
}: FormPengajuanPageProps) {
  const [ipk, setIpk] = useState('3.82');
  const [semester, setSemester] = useState('5');
  const [penghasilan, setPenghasilan] = useState('3.250.000');
  const [alasan, setAlasan] = useState(DEFAULT_ALASAN);
  const [files, setFiles] = useState<UiBerkasItem[]>(DEFAULT_FILES);

  const [isLoading, setIsLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);

  const [duplicateAlert, setDuplicateAlert] = useState<DuplicateErrorPayload | null>(null);
  const [existingAppSummary, setExistingAppSummary] = useState<Pengajuan | null>(null);

  const handlePeriodChange = (period: PeriodeInfo) => {
    onSelectPeriod(period);
    setDuplicateAlert(null);
    setExistingAppSummary(null);
    setGeneralError(null);
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.periodeId;
      return next;
    });
  };

  const validateClientSide = (): boolean => {
    const nextErrors: Record<string, string> = {};
    const parsedIpk = Number.parseFloat(ipk);
    const parsedSemester = Number.parseInt(semester, 10);
    const parsedIncome = parseThousandNumber(penghasilan);

    if (!selectedJenisBeasiswa) {
      nextErrors.jenisBeasiswa = 'Jenis beasiswa wajib dipilih.';
    }
    if (!ipk.trim() || Number.isNaN(parsedIpk) || parsedIpk < 0 || parsedIpk > 4) {
      nextErrors.ipk = 'IPK harus berupa angka antara 0.00 hingga 4.00.';
    }
    if (!semester || Number.isNaN(parsedSemester) || parsedSemester < 1 || parsedSemester > 8) {
      nextErrors.semester = 'Semester saat ini wajib dipilih.';
    }
    if (Number.isNaN(parsedIncome) || parsedIncome < 0) {
      nextErrors.penghasilanOrtu = 'Penghasilan orang tua wajib diisi (minimal Rp 0).';
    }
    if (!alasan.trim()) {
      nextErrors.alasan = 'Alasan pengajuan tidak boleh kosong.';
    } else if (alasan.trim().length > 500) {
      nextErrors.alasan = 'Alasan pengajuan maksimal 500 karakter.';
    }
    if (files.length === 0) {
      nextErrors.berkas = 'Unggah minimal satu berkas persyaratan (PDF/JPG/PNG, maks. 2 MB).';
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading || duplicateAlert) return;

    setGeneralError(null);
    if (!validateClientSide()) {
      return;
    }

    const payload = {
      nim: studentNim,
      periodeId: selectedPeriod.id,
      jenisBeasiswa: selectedJenisBeasiswa,
      ipk: Number.parseFloat(ipk),
      semester: Number.parseInt(semester, 10),
      penghasilanOrtu: parseThousandNumber(penghasilan),
      alasan: alasan.trim(),
      berkas: files.map((file) => ({
        nama: file.nama,
        ukuran: file.ukuran,
        tipe: file.tipe,
      })),
    };

    setIsLoading(true);
    try {
      const response = await fetch('/api/v1/pengajuan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const body = (await response.json()) as Record<string, unknown>;
      onRecordHttpTrace('POST', '/api/v1/pengajuan', response.status, body);

      if (response.status === 201) {
        setDuplicateAlert(null);
        setExistingAppSummary(null);
        onSuccessCreated(
          String(body.nomorPengajuan ?? ''),
          String(body.status ?? 'Menunggu Verifikasi'),
          selectedPeriod.id
        );
        return;
      }

      if (response.status === 409) {
        setDuplicateAlert({
          kode: String(body.kode ?? 'PENGAJUAN_DUPLIKAT'),
          pesan: String(
            body.pesan ??
              `Anda sudah mengajukan beasiswa pada periode ${selectedPeriod.id}. Satu mahasiswa hanya dapat mengajukan satu kali per periode.`
          ),
        });

        // Fetch existing application summary via GET /api/v1/pengajuan?nim=...
        try {
          const historyRes = await fetch(`/api/v1/pengajuan?nim=${encodeURIComponent(studentNim)}`);
          if (historyRes.ok) {
            const list = (await historyRes.json()) as Pengajuan[];
            const matched =
              list.find((item) => item.periodeId === selectedPeriod.id) ?? list[0] ?? null;
            setExistingAppSummary(matched);
          }
        } catch {
          setExistingAppSummary(null);
        }
        return;
      }

      if (response.status === 422) {
        const serverGalat = Array.isArray(body.galat) ? (body.galat as FieldError[]) : [];
        const mappedErrors: Record<string, string> = {};
        for (const item of serverGalat) {
          mappedErrors[item.field] = item.pesan;
        }
        setFieldErrors(mappedErrors);
        setGeneralError(String(body.pesan ?? 'Validasi gagal pada server.'));
        return;
      }

      setGeneralError(String(body.pesan ?? 'Terjadi kesalahan saat mengirim pengajuan.'));
    } catch {
      setGeneralError('Tidak dapat terhubung ke server pengajuan.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    setFieldErrors({});
    setGeneralError(null);
    setDuplicateAlert(null);
    onNavigateBeranda();
  };

  const isSubmitDisabled = isLoading || Boolean(duplicateAlert);

  return (
    <main className="flex-1 max-w-4xl w-full mx-auto px-4 md:px-8 py-4 md:py-8 pb-24 flex flex-col gap-4 md:gap-6">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-1 md:gap-2 font-body text-body-sm text-on-surface-variant"
      >
        <button
          type="button"
          onClick={onNavigateBeranda}
          className="hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm cursor-pointer"
        >
          Beranda
        </button>
        <span className="material-symbols-outlined text-body-sm md:text-body-md" aria-hidden="true">
          chevron_right
        </span>
        <button
          type="button"
          onClick={onNavigateBeranda}
          className="hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm cursor-pointer"
        >
          Info Beasiswa
        </button>
        <span className="material-symbols-outlined text-body-sm md:text-body-md" aria-hidden="true">
          chevron_right
        </span>
        <span className="font-label text-label-md text-on-surface" aria-current="page">
          Ajukan
        </span>
      </nav>

      {/* Page Header */}
      <div className="flex flex-col gap-1 text-left max-w-2xl">
        <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
          Formulir Pengajuan Beasiswa
        </h1>
        <p className="font-body text-body-md text-on-surface-variant text-left leading-relaxed">
          Lengkapi data akademik, informasi ekonomi keluarga, dan berkas persyaratan untuk periode
          aktif.
        </p>
      </div>

      {/* Screen 3: Prominent HTTP 409 Duplicate Alert */}
      {duplicateAlert && (
        <AlertDuplikat
          error={duplicateAlert}
          existingApplication={existingAppSummary}
          onViewMyApplications={onNavigateStatus}
          onDismiss={() => setDuplicateAlert(null)}
        />
      )}

      {/* Period Info Banner with P-2026-1 / P-2026-2 selector chip */}
      <PeriodeBanner selectedPeriod={selectedPeriod} onSelectPeriod={handlePeriodChange} />

      {generalError && (
        <div
          role="alert"
          className="rounded-md bg-error-container border border-error/30 px-4 py-3 flex items-center gap-2 text-on-error-container font-body text-body-md"
        >
          <span
            className="material-symbols-outlined text-title-md text-error shrink-0"
            aria-hidden="true"
          >
            error
          </span>
          <span>{generalError}</span>
        </div>
      )}

      {/* Form Card (#F5F6FA, 12px rounded corners) */}
      <section className="rounded-md bg-surface-container border border-outline p-4 md:p-8 shadow-sm">
        <form
          onSubmit={(e) => void handleSubmit(e)}
          noValidate
          className="flex flex-col gap-4 md:gap-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            {/* Jenis Beasiswa */}
            <div className="flex flex-col gap-1 md:col-span-2">
              <label htmlFor="jenis-beasiswa" className="font-label text-label-lg text-on-surface">
                Jenis Beasiswa{' '}
                <span className="text-error-strong" aria-hidden="true">
                  *
                </span>
              </label>
              <select
                id="jenis-beasiswa"
                value={selectedJenisBeasiswa}
                onChange={(e) => {
                  onSelectJenisBeasiswa(e.target.value);
                  setFieldErrors((prev) => ({ ...prev, jenisBeasiswa: '' }));
                }}
                aria-invalid={fieldErrors.jenisBeasiswa ? 'true' : undefined}
                className="w-full px-3 md:px-4 py-3 rounded-md bg-surface text-on-surface border border-outline focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none font-body text-body-md"
              >
                <option value="">Pilih jenis beasiswa...</option>
                {JENIS_BEASISWA_LIST.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              {fieldErrors.jenisBeasiswa && (
                <span
                  role="alert"
                  className="inline-flex items-center gap-1 font-body text-body-sm text-on-error-container"
                >
                  <span
                    className="material-symbols-outlined text-body-md text-error"
                    aria-hidden="true"
                  >
                    error
                  </span>
                  <span>{fieldErrors.jenisBeasiswa}</span>
                </span>
              )}
            </div>

            {/* IPK */}
            <div className="flex flex-col gap-1">
              <label htmlFor="ipk-input" className="font-label text-label-lg text-on-surface">
                IPK Terakhir{' '}
                <span className="text-error-strong" aria-hidden="true">
                  *
                </span>
              </label>
              <input
                id="ipk-input"
                type="number"
                step="0.01"
                min="0"
                max="4"
                value={ipk}
                onChange={(e) => {
                  setIpk(e.target.value);
                  setFieldErrors((prev) => ({ ...prev, ipk: '' }));
                }}
                placeholder="Contoh: 3.75"
                aria-invalid={fieldErrors.ipk ? 'true' : undefined}
                className="w-full px-3 md:px-4 py-3 rounded-md bg-surface text-on-surface border border-outline focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none font-body text-body-md tabular-nums"
              />
              <span className="font-body text-body-sm text-on-surface-variant">
                Skala 0.00 – 4.00 sesuai KHS terbaru
              </span>
              {fieldErrors.ipk && (
                <span
                  role="alert"
                  className="inline-flex items-center gap-1 font-body text-body-sm text-on-error-container"
                >
                  <span
                    className="material-symbols-outlined text-body-md text-error"
                    aria-hidden="true"
                  >
                    error
                  </span>
                  <span>{fieldErrors.ipk}</span>
                </span>
              )}
            </div>

            {/* Semester */}
            <div className="flex flex-col gap-1">
              <label htmlFor="semester-select" className="font-label text-label-lg text-on-surface">
                Semester Saat Ini{' '}
                <span className="text-error-strong" aria-hidden="true">
                  *
                </span>
              </label>
              <select
                id="semester-select"
                value={semester}
                onChange={(e) => {
                  setSemester(e.target.value);
                  setFieldErrors((prev) => ({ ...prev, semester: '' }));
                }}
                aria-invalid={fieldErrors.semester ? 'true' : undefined}
                className="w-full px-3 md:px-4 py-3 rounded-md bg-surface text-on-surface border border-outline focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none font-body text-body-md"
              >
                <option value="">Pilih semester...</option>
                {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                  <option key={sem} value={String(sem)}>
                    Semester {sem}
                  </option>
                ))}
              </select>
              {fieldErrors.semester && (
                <span
                  role="alert"
                  className="inline-flex items-center gap-1 font-body text-body-sm text-on-error-container"
                >
                  <span
                    className="material-symbols-outlined text-body-md text-error"
                    aria-hidden="true"
                  >
                    error
                  </span>
                  <span>{fieldErrors.semester}</span>
                </span>
              )}
            </div>

            {/* Penghasilan Orang Tua */}
            <div className="flex flex-col gap-1 md:col-span-2">
              <label
                htmlFor="penghasilan-input"
                className="font-label text-label-lg text-on-surface"
              >
                Penghasilan Orang Tua / Bulan{' '}
                <span className="text-error-strong" aria-hidden="true">
                  *
                </span>
              </label>
              <div className="relative flex items-center">
                <span
                  className="absolute left-md md:left-lg font-label text-label-lg text-on-surface-variant select-none"
                  aria-hidden="true"
                >
                  Rp
                </span>
                <input
                  id="penghasilan-input"
                  type="text"
                  inputMode="numeric"
                  value={penghasilan}
                  onChange={(e) => {
                    setPenghasilan(formatThousandSeparator(e.target.value));
                    setFieldErrors((prev) => ({ ...prev, penghasilanOrtu: '' }));
                  }}
                  placeholder="3.500.000"
                  aria-invalid={fieldErrors.penghasilanOrtu ? 'true' : undefined}
                  className="w-full pl-8 md:pl-12 pr-3 md:pr-4 py-3 rounded-md bg-surface text-on-surface border border-outline focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none font-body text-body-md tabular-nums"
                />
              </div>
              <span className="font-body text-body-sm text-on-surface-variant">
                Total penghasilan gabungan orang tua/wali per bulan
              </span>
              {fieldErrors.penghasilanOrtu && (
                <span
                  role="alert"
                  className="inline-flex items-center gap-1 font-body text-body-sm text-on-error-container"
                >
                  <span
                    className="material-symbols-outlined text-body-md text-error"
                    aria-hidden="true"
                  >
                    error
                  </span>
                  <span>{fieldErrors.penghasilanOrtu}</span>
                </span>
              )}
            </div>
          </div>

          {/* Alasan Pengajuan */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="alasan-textarea" className="font-label text-label-lg text-on-surface">
                Alasan Pengajuan{' '}
                <span className="text-error-strong" aria-hidden="true">
                  *
                </span>
              </label>
              <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                {alasan.length} / 500 karakter
              </span>
            </div>
            <textarea
              id="alasan-textarea"
              rows={4}
              maxLength={500}
              value={alasan}
              onChange={(e) => {
                setAlasan(e.target.value);
                setFieldErrors((prev) => ({ ...prev, alasan: '' }));
              }}
              placeholder="Jelaskan motivasi akademik, prestasi, serta kondisi ekonomi yang mendukung pengajuan beasiswa..."
              aria-invalid={fieldErrors.alasan ? 'true' : undefined}
              className="w-full px-3 md:px-4 py-3 rounded-md bg-surface text-on-surface border border-outline focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none font-body text-body-md"
            />
            {fieldErrors.alasan && (
              <span
                role="alert"
                className="inline-flex items-center gap-1 font-body text-body-sm text-on-error-container"
              >
                <span
                  className="material-symbols-outlined text-body-md text-error"
                  aria-hidden="true"
                >
                  error
                </span>
                <span>{fieldErrors.alasan}</span>
              </span>
            )}
          </div>

          {/* Upload Area */}
          <FileUpload
            files={files}
            onChange={(nextFiles) => {
              setFiles(nextFiles);
              setFieldErrors((prev) => ({ ...prev, berkas: '' }));
            }}
            externalError={fieldErrors.berkas}
          />

          {/* Form Actions */}
          <div
            className={`pt-4 border-t border-outline flex flex-wrap items-center gap-3 ${
              duplicateAlert ? 'justify-between' : 'justify-end'
            }`}
          >
            {duplicateAlert && (
              <span className="inline-flex items-center gap-1 font-body text-body-sm text-on-error-container">
                <span
                  className="material-symbols-outlined text-body-md text-error"
                  aria-hidden="true"
                >
                  lock
                </span>
                <span>Tombol kirim dinonaktifkan selama peringatan duplikat ditampilkan.</span>
              </span>
            )}

            <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={handleCancel}
                className="px-6 py-3 rounded-md bg-surface text-on-surface border border-outline hover:bg-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change font-label text-label-lg cursor-pointer whitespace-nowrap"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isSubmitDisabled}
                aria-busy={isLoading ? 'true' : undefined}
                className={`inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ${
                  isSubmitDisabled
                    ? 'bg-surface-container-high text-on-surface-variant border border-outline cursor-not-allowed opacity-75'
                    : 'bg-primary text-on-primary hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 shadow-sm cursor-pointer'
                }`}
              >
                {isLoading && (
                  <svg
                    className="animate-spin h-4 w-4 text-current"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                )}
                <span>{isLoading ? 'Mengirim...' : 'Ajukan Beasiswa'}</span>
              </button>
            </div>
          </div>
        </form>
      </section>
    </main>
  );
}
