import type { PengajuanService } from '../application/PengajuanService';
import type { AjukanInput } from '../domain/Pengajuan';
import { BusinessRuleError, PengajuanDuplikatError, ValidationError } from '../domain/errors';

export interface HttpResponse<T = unknown> {
  status: number;
  body: T;
}

export class PengajuanController {
  constructor(private readonly service: PengajuanService) {}

  async createPengajuan(body: unknown): Promise<HttpResponse> {
    try {
      const created = await this.service.ajukan(body as AjukanInput);
      return {
        status: 201,
        body: {
          nomorPengajuan: created.nomorPengajuan,
          status: created.status,
        },
      };
    } catch (error) {
      if (error instanceof PengajuanDuplikatError) {
        return {
          status: 409,
          body: {
            kode: error.kode,
            pesan: error.message,
          },
        };
      }

      if (error instanceof ValidationError) {
        return {
          status: 422,
          body: {
            kode: error.kode,
            pesan: error.message,
            galat: error.galat,
          },
        };
      }

      if (error instanceof BusinessRuleError) {
        return {
          status: 422,
          body: {
            kode: error.kode,
            pesan: error.message,
            galat: [{ field: error.field, pesan: error.message }],
          },
        };
      }

      return {
        status: 500,
        body: {
          kode: 'KESALAHAN_SERVER',
          pesan: 'Terjadi kesalahan internal saat memproses pengajuan.',
        },
      };
    }
  }

  async getPengajuanByNim(nim: string): Promise<HttpResponse> {
    if (!nim || !nim.trim()) {
      return {
        status: 422,
        body: {
          kode: 'VALIDASI_GAGAL',
          pesan: 'Parameter query nim wajib diisi.',
          galat: [{ field: 'nim', pesan: 'Parameter query nim wajib diisi.' }],
        },
      };
    }

    const list = await this.service.getRiwayatByNim(nim);
    return {
      status: 200,
      body: list,
    };
  }
}
