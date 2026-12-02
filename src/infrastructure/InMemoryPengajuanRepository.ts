import type { Pengajuan } from '../domain/Pengajuan';
import type { PengajuanRepository } from '../domain/PengajuanRepository';

export class InMemoryPengajuanRepository implements PengajuanRepository {
  private items: Pengajuan[] = [];

  async save(p: Pengajuan): Promise<Pengajuan> {
    const copy: Pengajuan = {
      ...p,
      berkas: p.berkas.map((b) => ({ ...b })),
    };
    this.items.push(copy);
    return copy;
  }

  async findByNimAndPeriode(nim: string, periodeId: string): Promise<Pengajuan | null> {
    const match = this.items.find((item) => item.nim === nim && item.periodeId === periodeId);
    return match ? { ...match, berkas: match.berkas.map((b) => ({ ...b })) } : null;
  }

  async findByNim(nim: string): Promise<Pengajuan[]> {
    return this.items
      .filter((item) => item.nim === nim)
      .sort((a, b) => b.tanggalPengajuan.localeCompare(a.tanggalPengajuan))
      .map((item) => ({
        ...item,
        berkas: item.berkas.map((b) => ({ ...b })),
      }));
  }

  async count(): Promise<number> {
    return this.items.length;
  }

  async clear(): Promise<void> {
    this.items = [];
  }
}
