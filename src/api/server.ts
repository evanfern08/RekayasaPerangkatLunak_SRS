import express, { type Express } from 'express';
import { PengajuanService, SequentialIdGenerator } from '../application/PengajuanService';
import { InMemoryPengajuanRepository } from '../infrastructure/InMemoryPengajuanRepository';
import { PengajuanController } from './pengajuanController';

export interface ApiServerContext {
  app: Express;
  repository: InMemoryPengajuanRepository;
  controller: PengajuanController;
  idGenerator: SequentialIdGenerator;
}

export function createApiApp(): ApiServerContext {
  const app = express();
  app.use(express.json());

  const repository = new InMemoryPengajuanRepository();
  const idGenerator = new SequentialIdGenerator(123, 2026);
  const service = new PengajuanService({
    repository,
    clock: { now: () => new Date() },
    idGenerator,
  });
  const controller = new PengajuanController(service);

  app.get('/api/v1/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  app.post('/api/v1/pengajuan', async (req, res) => {
    const result = await controller.createPengajuan(req.body);
    res.status(result.status).json(result.body);
  });

  app.get('/api/v1/pengajuan', async (req, res) => {
    const nim = typeof req.query.nim === 'string' ? req.query.nim : '';
    const result = await controller.getPengajuanByNim(nim);
    res.status(result.status).json(result.body);
  });

  // Demo helpers backed directly by the in-memory repository
  app.post('/api/v1/demo/reset', async (_req, res) => {
    await repository.clear();
    idGenerator.reset(123);
    res.status(200).json({
      kode: 'RESET_BERHASIL',
      pesan: 'Repositori pengajuan telah dikosongkan.',
      jumlah: 0,
    });
  });

  app.post('/api/v1/demo/seed', async (_req, res) => {
    await repository.clear();
    idGenerator.reset(123);
    const seeded = await service.ajukan({
      nim: '254107060128',
      periodeId: 'P-2026-1',
      jenisBeasiswa: 'Beasiswa Prestasi',
      ipk: 3.82,
      semester: 5,
      penghasilanOrtu: 3250000,
      alasan:
        'Saya aktif dalam kegiatan riset mahasiswa Jurusan Teknologi Informasi dengan IPK 3.82 dan membutuhkan dukungan biaya pendidikan untuk menyelesaikan tugas akhir.',
      berkas: [
        {
          nama: 'Transkrip_Nilai_Sem5.pdf',
          ukuran: 1258291,
          tipe: 'application/pdf',
        },
      ],
    });
    res.status(201).json({
      kode: 'SEED_BERHASIL',
      pesan: 'Data awal mahasiswa 254107060128 pada periode P-2026-1 telah diisi.',
      data: seeded,
    });
  });

  return { app, repository, controller, idGenerator };
}
