import type {
  AjukanInput,
  Clock,
  IdGenerator,
  MahasiswaGateway,
  Pengajuan,
  PeriodeGateway,
} from '../domain/Pengajuan';
import type { PengajuanRepository } from '../domain/PengajuanRepository';
import {
  BusinessRuleError,
  type FieldError,
  PengajuanDuplikatError,
  ValidationError,
} from '../domain/errors';

const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED_MIME_TYPES = new Set(['application/pdf', 'image/jpeg', 'image/png']);
const ALLOWED_EXTENSIONS = new Set(['pdf', 'jpg', 'jpeg', 'png']);

export interface PengajuanServiceDeps {
  repository: PengajuanRepository;
  clock: Clock;
  idGenerator: IdGenerator;
  mahasiswaGateway?: MahasiswaGateway;
  periodeGateway?: PeriodeGateway;
}

export class SequentialIdGenerator implements IdGenerator {
  private sequence: number;
  private idCounter = 0;

  constructor(
    startSequence = 1,
    private readonly year = 2026
  ) {
    this.sequence = startSequence;
  }

  nextId(): string {
    this.idCounter += 1;
    return `pgj-id-${this.year}-${String(this.idCounter).padStart(6, '0')}`;
  }

  nextNomorPengajuan(): string {
    const nomor = `PGJ-${this.year}-${String(this.sequence).padStart(6, '0')}`;
    this.sequence += 1;
    return nomor;
  }

  reset(startSequence = 1): void {
    this.sequence = startSequence;
    this.idCounter = 0;
  }
}

export class PengajuanService {
  private readonly repository: PengajuanRepository;
  private readonly clock: Clock;
  private readonly idGenerator: IdGenerator;
  private readonly mahasiswaGateway: MahasiswaGateway;
  private readonly periodeGateway: PeriodeGateway;

  constructor(deps: PengajuanServiceDeps) {
    this.repository = deps.repository;
    this.clock = deps.clock;
    this.idGenerator = deps.idGenerator;
    this.mahasiswaGateway = deps.mahasiswaGateway ?? { isAktif: () => true };
    this.periodeGateway = deps.periodeGateway ?? { isOpen: () => true };
  }

  /**
   * Submits a new scholarship application for an active student in an open period.
   *
   * Implements FR-05 (input validation), FR-06 / BR-02 (duplicate prevention: one
   * application per student per period, throwing PengajuanDuplikatError on second
   * attempt without persisting), and FR-07 (assigns "Menunggu Verifikasi" status
   * and formatted sequential nomorPengajuan).
   */
  async ajukan(input: AjukanInput): Promise<Pengajuan> {
    const galat = this.validateInput(input);
    if (galat.length > 0) {
      throw new ValidationError(
        'Data pengajuan tidak valid. Periksa kembali kolom isian Anda.',
        galat
      );
    }

    const isMahasiswaAktif = await this.mahasiswaGateway.isAktif(input.nim);
    if (!isMahasiswaAktif) {
      throw new BusinessRuleError(
        'MAHASISWA_TIDAK_AKTIF',
        'nim',
        'Mahasiswa tidak berstatus aktif sehingga tidak memenuhi syarat pengajuan beasiswa.'
      );
    }

    const isPeriodeOpen = await this.periodeGateway.isOpen(input.periodeId);
    if (!isPeriodeOpen) {
      throw new BusinessRuleError(
        'PERIODE_DITUTUP',
        'periodeId',
        `Periode pendaftaran ${input.periodeId} sudah ditutup.`
      );
    }

    // BR-02 / FR-06: Reject duplicate submission from the same nim in the same periodeId
    const existing = await this.repository.findByNimAndPeriode(
      input.nim.trim(),
      input.periodeId.trim()
    );
    if (existing) {
      throw new PengajuanDuplikatError(input.periodeId.trim(), existing.nomorPengajuan);
    }

    const entity: Pengajuan = {
      id: this.idGenerator.nextId(),
      nim: input.nim.trim(),
      periodeId: input.periodeId.trim(),
      jenisBeasiswa: input.jenisBeasiswa.trim(),
      ipk: Number(input.ipk.toFixed(2)),
      semester: input.semester,
      penghasilanOrtu: input.penghasilanOrtu,
      alasan: input.alasan.trim(),
      berkas: input.berkas.map((file) => ({
        nama: file.nama.trim(),
        ukuran: file.ukuran,
        tipe: file.tipe.trim(),
      })),
      nomorPengajuan: this.idGenerator.nextNomorPengajuan(),
      status: 'Menunggu Verifikasi',
      tanggalPengajuan: this.clock.now().toISOString(),
    };

    return this.repository.save(entity);
  }

  async getRiwayatByNim(nim: string): Promise<Pengajuan[]> {
    return this.repository.findByNim(nim.trim());
  }

  private validateInput(input: AjukanInput): FieldError[] {
    const galat: FieldError[] = [];

    if (!input || typeof input !== 'object') {
      return [{ field: 'body', pesan: 'Payload pengajuan wajib berbentuk JSON.' }];
    }

    if (!input.nim || typeof input.nim !== 'string' || !input.nim.trim()) {
      galat.push({ field: 'nim', pesan: 'NIM mahasiswa wajib diisi.' });
    }

    if (!input.periodeId || typeof input.periodeId !== 'string' || !input.periodeId.trim()) {
      galat.push({ field: 'periodeId', pesan: 'Periode pendaftaran wajib dipilih.' });
    }

    if (
      !input.jenisBeasiswa ||
      typeof input.jenisBeasiswa !== 'string' ||
      !input.jenisBeasiswa.trim()
    ) {
      galat.push({ field: 'jenisBeasiswa', pesan: 'Jenis beasiswa wajib dipilih.' });
    }

    if (
      typeof input.ipk !== 'number' ||
      Number.isNaN(input.ipk) ||
      input.ipk < 0 ||
      input.ipk > 4
    ) {
      galat.push({ field: 'ipk', pesan: 'IPK harus berupa angka antara 0.00 hingga 4.00.' });
    }

    if (
      typeof input.semester !== 'number' ||
      !Number.isInteger(input.semester) ||
      input.semester < 1 ||
      input.semester > 14
    ) {
      galat.push({
        field: 'semester',
        pesan: 'Semester harus berupa bilangan bulat antara 1 hingga 14.',
      });
    }

    if (
      typeof input.penghasilanOrtu !== 'number' ||
      Number.isNaN(input.penghasilanOrtu) ||
      !Number.isFinite(input.penghasilanOrtu) ||
      input.penghasilanOrtu < 0
    ) {
      galat.push({
        field: 'penghasilanOrtu',
        pesan: 'Penghasilan orang tua wajib diisi dan bernilai minimal 0.',
      });
    }

    const trimmedAlasan = typeof input.alasan === 'string' ? input.alasan.trim() : '';
    if (!trimmedAlasan || trimmedAlasan.length > 500) {
      galat.push({
        field: 'alasan',
        pesan: 'Alasan pengajuan wajib diisi dengan panjang 1 hingga 500 karakter.',
      });
    }

    if (!Array.isArray(input.berkas) || input.berkas.length === 0) {
      galat.push({
        field: 'berkas',
        pesan: 'Unggah minimal satu berkas persyaratan (PDF, JPG, atau PNG, maks. 2 MB).',
      });
    } else {
      for (const file of input.berkas) {
        const ext =
          typeof file.nama === 'string' ? (file.nama.split('.').pop()?.toLowerCase() ?? '') : '';
        const validMime =
          typeof file.tipe === 'string' && ALLOWED_MIME_TYPES.has(file.tipe.toLowerCase());
        const validExt = ALLOWED_EXTENSIONS.has(ext);
        if (!validMime && !validExt) {
          galat.push({
            field: 'berkas',
            pesan: `Format berkas "${file.nama || 'tanpa nama'}" tidak didukung. Gunakan PDF, JPG, atau PNG.`,
          });
          break;
        }
        if (
          typeof file.ukuran !== 'number' ||
          file.ukuran <= 0 ||
          file.ukuran > MAX_FILE_SIZE_BYTES
        ) {
          galat.push({
            field: 'berkas',
            pesan: `Ukuran berkas "${file.nama || 'tanpa nama'}" harus antara 1 byte hingga 2 MB.`,
          });
          break;
        }
      }
    }

    return galat;
  }
}
