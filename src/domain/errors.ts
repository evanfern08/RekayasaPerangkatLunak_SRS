export interface FieldError {
  field: string;
  pesan: string;
}

export class ValidationError extends Error {
  readonly kode = 'VALIDASI_GAGAL';
  readonly galat: FieldError[];

  constructor(pesan: string, galat: FieldError[]) {
    super(pesan);
    this.name = 'ValidationError';
    this.galat = galat;
  }
}

export class PengajuanDuplikatError extends Error {
  readonly kode = 'PENGAJUAN_DUPLIKAT';
  readonly periodeId: string;
  readonly existingNomorPengajuan: string;

  constructor(periodeId: string, existingNomorPengajuan: string) {
    super(
      `Anda sudah mengajukan beasiswa pada periode ${periodeId}. Satu mahasiswa hanya dapat mengajukan satu kali per periode.`
    );
    this.name = 'PengajuanDuplikatError';
    this.periodeId = periodeId;
    this.existingNomorPengajuan = existingNomorPengajuan;
  }
}

export class BusinessRuleError extends Error {
  readonly kode: string;
  readonly field: string;

  constructor(kode: string, field: string, pesan: string) {
    super(pesan);
    this.name = 'BusinessRuleError';
    this.kode = kode;
    this.field = field;
  }
}
