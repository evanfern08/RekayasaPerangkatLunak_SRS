import { describe, expect, it } from 'vitest';
import { PengajuanController } from '../api/pengajuanController';
import { PengajuanService, SequentialIdGenerator } from '../application/PengajuanService';
import { InMemoryPengajuanRepository } from '../infrastructure/InMemoryPengajuanRepository';

function createControllerFixture() {
  const repository = new InMemoryPengajuanRepository();
  const service = new PengajuanService({
    repository,
    clock: { now: () => new Date('2026-11-15T08:00:00.000Z') },
    idGenerator: new SequentialIdGenerator(123, 2026),
  });
  const controller = new PengajuanController(service);
  return { controller, repository };
}

const VALID_PAYLOAD = {
  nim: '254107060128',
  periodeId: 'P-2026-1',
  jenisBeasiswa: 'Beasiswa Prestasi',
  ipk: 3.82,
  semester: 5,
  penghasilanOrtu: 3250000,
  alasan: 'Aktif dalam kegiatan riset mahasiswa Jurusan Teknologi Informasi.',
  berkas: [
    {
      nama: 'Transkrip_Nilai_Sem5.pdf',
      ukuran: 1258291,
      tipe: 'application/pdf',
    },
  ],
};

describe('PengajuanController', () => {
  it('TC-06a (HTTP 201): POST payload valid mengembalikan status 201 dengan nomorPengajuan dan status', async () => {
    // Arrange
    const { controller } = createControllerFixture();

    // Act
    const response = await controller.createPengajuan(VALID_PAYLOAD);

    // Assert
    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      nomorPengajuan: 'PGJ-2026-000123',
      status: 'Menunggu Verifikasi',
    });
  });

  it('TC-06b (HTTP 409): POST kedua dengan nim dan periodeId sama mengembalikan 409 dengan kode PENGAJUAN_DUPLIKAT', async () => {
    // Arrange
    const { controller } = createControllerFixture();
    await controller.createPengajuan(VALID_PAYLOAD);

    // Act
    const duplicateResponse = await controller.createPengajuan(VALID_PAYLOAD);

    // Assert
    expect(duplicateResponse.status).toBe(409);
    expect(duplicateResponse.body).toMatchObject({
      kode: 'PENGAJUAN_DUPLIKAT',
      pesan:
        'Anda sudah mengajukan beasiswa pada periode P-2026-1. Satu mahasiswa hanya dapat mengajukan satu kali per periode.',
    });
  });

  it('TC-05b (HTTP 422): POST payload tidak valid mengembalikan 422 dengan daftar galat per field', async () => {
    // Arrange
    const { controller } = createControllerFixture();
    const invalidBody = {
      ...VALID_PAYLOAD,
      ipk: 5,
      alasan: '',
    };

    // Act
    const response = await controller.createPengajuan(invalidBody);

    // Assert
    expect(response.status).toBe(422);
    expect(response.body).toMatchObject({
      kode: 'VALIDASI_GAGAL',
    });
    const body = response.body as { galat: { field: string; pesan: string }[] };
    expect(Array.isArray(body.galat)).toBe(true);
    expect(body.galat.some((g) => g.field === 'ipk')).toBe(true);
    expect(body.galat.some((g) => g.field === 'alasan')).toBe(true);
  });
});
