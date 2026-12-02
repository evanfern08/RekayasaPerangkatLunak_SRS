export type StatusPengajuan =
  'Menunggu Verifikasi' | 'Lolos Verifikasi' | 'Ditolak' | 'Diterima' | 'Tidak Diterima';

export interface BerkasPengajuan {
  nama: string;
  ukuran: number;
  tipe: string;
}

export interface Pengajuan {
  id: string;
  nim: string;
  periodeId: string;
  jenisBeasiswa: string;
  ipk: number;
  semester: number;
  penghasilanOrtu: number;
  alasan: string;
  berkas: BerkasPengajuan[];
  nomorPengajuan: string;
  status: StatusPengajuan;
  tanggalPengajuan: string;
}

export interface AjukanInput {
  nim: string;
  periodeId: string;
  jenisBeasiswa: string;
  ipk: number;
  semester: number;
  penghasilanOrtu: number;
  alasan: string;
  berkas: BerkasPengajuan[];
}

export interface MahasiswaGateway {
  isAktif(nim: string): Promise<boolean> | boolean;
}

export interface PeriodeGateway {
  isOpen(periodeId: string): Promise<boolean> | boolean;
}

export interface Clock {
  now(): Date;
}

export interface IdGenerator {
  nextId(): string;
  nextNomorPengajuan(): string;
}
