# Pengajuan Beasiswa — Politeknik Negeri Malang

Modul web pengajuan beasiswa mahasiswa Politeknik Negeri Malang yang dibangun dengan arsitektur berlapis (*layered architecture*) menggunakan TypeScript, React, Tailwind CSS, dan Express. Fokus utama aplikasi ini adalah penegakan aturan bisnis **FR-06 / BR-02**: menolak pengajuan kedua dari mahasiswa (`nim`) yang sama pada periode (`periodeId`) yang sama dengan status **HTTP 409 Conflict**.

## Cara Menjalankan

```bash
npm install
npm run dev       # Menjalankan server Express + Vite pada port 3000
npm test          # Menjalankan unit & controller test dengan Vitest
npm run lint      # Menjalankan ESLint dan pemeriksaan tipe TypeScript
npm run build     # Membangun bundel produksi ke folder dist/
```

## Arsitektur Sistem

```mermaid
flowchart LR
  UI["UI React (Form, Sukses, Status, Docs API)"] -->|fetch /api/v1/pengajuan| CTRL["PengajuanController (HTTP 201 / 409 / 422)"]
  CTRL --> SVC["PengajuanService (FR-05, BR-01, BR-02, BR-03, FR-07)"]
  SVC --> DOM["Domain Entities & Errors (Pengajuan, PengajuanDuplikatError, ValidationError)"]
  SVC --> REPO["PengajuanRepository Interface"]
  REPO -.-> MEM["InMemoryPengajuanRepository"]
```

## Kontrak REST API

| Metode | Endpoint | Status | Respons / Keterangan |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/pengajuan` | `201 Created` | `{ "nomorPengajuan": "PGJ-2026-000123", "status": "Menunggu Verifikasi" }` |
| `POST` | `/api/v1/pengajuan` | `409 Conflict` | `{ "kode": "PENGAJUAN_DUPLIKAT", "pesan": "Anda sudah mengajukan beasiswa pada periode P-2026-1. Satu mahasiswa hanya dapat mengajukan satu kali per periode." }` |
| `POST` | `/api/v1/pengajuan` | `422 Unprocessable Entity` | `{ "kode": "VALIDASI_GAGAL", "pesan": "...", "galat": [{ "field": "ipk", "pesan": "..." }] }` |
| `GET` | `/api/v1/pengajuan?nim=254107060128` | `200 OK` | Array `[ Pengajuan, ... ]` terurut `tanggalPengajuan` menurun |

Spesifikasi lengkap OpenAPI 3.0 tersedia pada [`docs/openapi.yaml`](docs/openapi.yaml).

## Matriks Ketertelusuran (*Traceability Matrix*)

| Kebutuhan Fungsional | Use Case | Aturan Bisnis | Test Case | Implementasi |
| :--- | :--- | :--- | :--- | :--- |
| **FR-06** | **UC-02 (MSS e; E4)** | **BR-02** | **TC-06a / TC-06b / TC-06c** | `PengajuanService.ajukan` + `InMemoryPengajuanRepository` + `pengajuanController` |
