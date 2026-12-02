import type { Pengajuan } from './Pengajuan';

export interface PengajuanRepository {
  save(p: Pengajuan): Promise<Pengajuan>;
  findByNimAndPeriode(nim: string, periodeId: string): Promise<Pengajuan | null>;
  findByNim(nim: string): Promise<Pengajuan[]>;
  count(): Promise<number>;
  clear(): Promise<void>;
}
