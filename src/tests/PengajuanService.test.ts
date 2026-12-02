import { describe, expect, it } from 'vitest';
import { PengajuanService, SequentialIdGenerator } from '../application/PengajuanService';
import type { AjukanInput } from '../domain/Pengajuan';
import { BusinessRuleError, PengajuanDuplikatError, ValidationError } from '../domain/errors';
import { InMemoryPengajuanRepository } from '../infrastructure/InMemoryPengajuanRepository';

function createValidInput(overrides: Partial<AjukanInput> = {}): AjukanInput {
  return {
    nim: '2345',
    periodeId: 'P-2026-1',
    jenisBeasiswa: 'Beasiswa Prestasi',
    ipk: 3.82,
    semester: 5,
    penghasilanOrtu: 3250000,
    alasan: 'Aktif dalam penelitian terapan dan membutuhkan dukungan biaya pendidikan.',
    berkas: [
      {
        nama: 'Transkrip_Nilai.pdf',
        ukuran: 1024 * 512,
        tipe: 'application/pdf',
      },
    ],
    ...overrides,
  };
}

function createServiceFixture(options?: { isAktif?: boolean; isOpen?: boolean }) {
  const repository = new InMemoryPengajuanRepository();
  const fixedClock = { now: () => new Date('2026-11-15T08:00:00.000Z') };
  const idGenerator = new SequentialIdGenerator(1, 2026);
  const service = new PengajuanService({
    repository,
    clock: fixedClock,
    idGenerator,
    mahasiswaGateway: { isAktif: () => options?.isAktif ?? true },
    periodeGateway: { isOpen: () => options?.isOpen ?? true },
  });
  return { repository, service };
}

describe('PengajuanService', () => {
  it('TC-06a: menerima pengajuan pertama yang valid dengan status Menunggu Verifikasi dan nomor PGJ-2026-000001', async () => {
    // Arrange
    const { repository, service } = createServiceFixture();
    const input = createValidInput({ nim: '254107060128', periodeId: 'P-2026-1' });

    // Act
    const result = await service.ajukan(input);

    // Assert
    expect(result.status).toBe('Menunggu Verifikasi');
    expect(result.nomorPengajuan).toBe('PGJ-2026-000001');
    expect(result.tanggalPengajuan).toBe('2026-11-15T08:00:00.000Z');
    expect(await repository.count()).toBe(1);
  });

  it('TC-06b: menolak pengajuan kedua dari nim 2345 pada periode P-2026-1 dengan PengajuanDuplikatError dan tidak menyimpan', async () => {
    // Arrange
    const { repository, service } = createServiceFixture();
    await service.ajukan(createValidInput({ nim: '2345', periodeId: 'P-2026-1' }));

    // Act
    const secondAttempt = service.ajukan(
      createValidInput({
        nim: '2345',
        periodeId: 'P-2026-1',
        jenisBeasiswa: 'Beasiswa Yayasan',
      })
    );

    // Assert
    await expect(secondAttempt).rejects.toBeInstanceOf(PengajuanDuplikatError);
    await expect(secondAttempt).rejects.toMatchObject({
      kode: 'PENGAJUAN_DUPLIKAT',
      existingNomorPengajuan: 'PGJ-2026-000001',
    });
    expect(await repository.count()).toBe(1);
  });

  it('TC-06c: menerima pengajuan dari nim 2345 pada periode berbeda P-2026-2 meskipun sudah mengajukan di P-2026-1', async () => {
    // Arrange
    const { repository, service } = createServiceFixture();
    await service.ajukan(createValidInput({ nim: '2345', periodeId: 'P-2026-1' }));

    // Act
    const secondPeriodResult = await service.ajukan(
      createValidInput({ nim: '2345', periodeId: 'P-2026-2' })
    );

    // Assert
    expect(secondPeriodResult.periodeId).toBe('P-2026-2');
    expect(secondPeriodResult.nomorPengajuan).toBe('PGJ-2026-000002');
    expect(secondPeriodResult.status).toBe('Menunggu Verifikasi');
    expect(await repository.count()).toBe(2);
  });

  it('TC-06d: menerima pengajuan dari nim berbeda pada periode P-2026-1 yang sama', async () => {
    // Arrange
    const { repository, service } = createServiceFixture();
    await service.ajukan(createValidInput({ nim: '2345', periodeId: 'P-2026-1' }));

    // Act
    const otherStudentResult = await service.ajukan(
      createValidInput({ nim: '6789', periodeId: 'P-2026-1' })
    );

    // Assert
    expect(otherStudentResult.nim).toBe('6789');
    expect(otherStudentResult.nomorPengajuan).toBe('PGJ-2026-000002');
    expect(await repository.count()).toBe(2);
  });

  it('TC-05a: menolak input tidak valid (ipk 5, berkas > 2 MB, tipe salah, alasan kosong) dengan ValidationError', async () => {
    // Arrange
    const { repository, service } = createServiceFixture();
    const invalidInputs: AjukanInput[] = [
      createValidInput({ ipk: 5 }),
      createValidInput({
        berkas: [{ nama: 'Dokumen_Besar.pdf', ukuran: 3 * 1024 * 1024, tipe: 'application/pdf' }],
      }),
      createValidInput({
        berkas: [
          {
            nama: 'Surat.docx',
            ukuran: 50000,
            tipe: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          },
        ],
      }),
      createValidInput({ alasan: '   ' }),
    ];

    // Act & Assert
    for (const invalidInput of invalidInputs) {
      await expect(service.ajukan(invalidInput)).rejects.toBeInstanceOf(ValidationError);
    }
    expect(await repository.count()).toBe(0);
  });

  it('TC-BR01: menolak pengajuan jika MahasiswaGateway.isAktif mengembalikan false', async () => {
    // Arrange
    const { repository, service } = createServiceFixture({ isAktif: false, isOpen: true });

    // Act
    const attempt = service.ajukan(createValidInput());

    // Assert
    await expect(attempt).rejects.toBeInstanceOf(BusinessRuleError);
    await expect(attempt).rejects.toMatchObject({ kode: 'MAHASISWA_TIDAK_AKTIF' });
    expect(await repository.count()).toBe(0);
  });

  it('TC-BR03: menolak pengajuan jika PeriodeGateway.isOpen mengembalikan false', async () => {
    // Arrange
    const { repository, service } = createServiceFixture({ isAktif: true, isOpen: false });

    // Act
    const attempt = service.ajukan(createValidInput());

    // Assert
    await expect(attempt).rejects.toBeInstanceOf(BusinessRuleError);
    await expect(attempt).rejects.toMatchObject({ kode: 'PERIODE_DITUTUP' });
    expect(await repository.count()).toBe(0);
  });
});
