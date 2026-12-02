import { useRef, useState } from 'react';
import type { BerkasPengajuan } from '../../domain/Pengajuan';

const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024;
const ALLOWED_EXTENSIONS = ['pdf', 'jpg', 'jpeg', 'png'];
const ALLOWED_MIMES = ['application/pdf', 'image/jpeg', 'image/png'];

export interface UiBerkasItem extends BerkasPengajuan {
  id: string;
}

interface FileUploadProps {
  files: UiBerkasItem[];
  onChange: (nextFiles: UiBerkasItem[]) => void;
  externalError?: string;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function FileUpload({ files, onChange, externalError }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [inlineError, setInlineError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    let rejection: string | null = null;
    const accepted: UiBerkasItem[] = [];

    Array.from(fileList).forEach((file) => {
      const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
      const validType =
        ALLOWED_MIMES.includes(file.type.toLowerCase()) || ALLOWED_EXTENSIONS.includes(ext);

      if (!validType) {
        rejection = `Format berkas "${file.name}" tidak didukung. Harap unggah file PDF, JPG, atau PNG (maks. 2 MB).`;
        return;
      }

      if (file.size <= 0 || file.size > MAX_FILE_SIZE_BYTES) {
        rejection = `Ukuran berkas "${file.name}" (${formatFileSize(file.size)}) melebihi batas maksimum 2 MB.`;
        return;
      }

      const normalizedMime =
        file.type ||
        (ext === 'pdf' ? 'application/pdf' : ext === 'png' ? 'image/png' : 'image/jpeg');

      accepted.push({
        id: `berkas-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        nama: file.name,
        ukuran: file.size,
        tipe: normalizedMime,
      });
    });

    setInlineError(rejection);
    if (accepted.length > 0) {
      onChange([...files, ...accepted]);
    }
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  const handleRemove = (id: string) => {
    onChange(files.filter((item) => item.id !== id));
  };

  const activeError = inlineError || externalError;

  return (
    <div className="flex flex-col gap-2 md:gap-3">
      <label htmlFor="file-upload" className="font-label text-label-lg text-on-surface">
        Berkas Persyaratan{' '}
        <span className="text-error-strong" aria-hidden="true">
          *
        </span>
      </label>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`rounded-md bg-surface border-2 border-dashed transition-colors duration-state-change p-4 md:p-6 flex flex-col items-center justify-center text-center gap-1 md:gap-2 cursor-pointer focus-within:ring-2 focus-within:ring-primary ${
          isDragging
            ? 'border-primary bg-primary-container/20'
            : 'border-outline-strong hover:border-primary hover:bg-primary-container/20'
        }`}
        onClick={() => inputRef.current?.click()}
      >
        <span
          className="material-symbols-outlined text-headline-lg md:text-display-lg text-primary"
          aria-hidden="true"
        >
          cloud_upload
        </span>
        <span className="font-label text-label-md md:text-label-lg text-on-surface">
          Unggah berkas persyaratan - PDF/JPG/PNG, maks. 2 MB per berkas
        </span>
        <span className="font-body text-body-sm text-on-surface-variant">
          Seret dan lepas berkas ke area ini, atau klik untuk memilih dari perangkat
        </span>
        <input
          ref={inputRef}
          id="file-upload"
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          multiple
          onChange={(e) => handleFiles(e.target.files)}
          className="sr-only"
        />
      </div>

      {activeError && (
        <div
          role="alert"
          className="rounded-sm bg-error-container border border-error/30 px-4 py-2 flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2">
            <span
              className="material-symbols-outlined text-title-md text-error shrink-0"
              aria-hidden="true"
            >
              error
            </span>
            <span className="font-body text-body-sm text-on-error-container">{activeError}</span>
          </div>
          {inlineError && (
            <button
              type="button"
              onClick={() => setInlineError(null)}
              aria-label="Tutup pesan kesalahan berkas"
              className="p-1 rounded-sm text-on-error-container hover:bg-error/10 cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                close
              </span>
            </button>
          )}
        </div>
      )}

      {files.length > 0 && (
        <div className="flex flex-col gap-2">
          {files.map((file) => (
            <div
              key={file.id}
              className="rounded-md bg-surface border border-outline p-3 flex items-center justify-between gap-2 md:gap-3"
            >
              <div className="flex items-center gap-2 md:gap-3 flex-1 min-w-0">
                <span
                  className="material-symbols-outlined text-title-lg md:text-headline-md text-primary shrink-0"
                  aria-hidden="true"
                >
                  description
                </span>
                <div className="flex flex-col gap-1 flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-md md:text-label-lg text-on-surface truncate">
                      {file.nama}
                    </span>
                    <span className="font-body text-body-sm text-on-surface-variant tabular-nums shrink-0">
                      {formatFileSize(file.ukuran)}
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-surface-container-high overflow-hidden">
                    <div className="h-full bg-success rounded-full w-full" />
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleRemove(file.id)}
                aria-label={`Hapus berkas ${file.nama}`}
                className="inline-flex items-center justify-center p-1 md:p-2 rounded-sm text-on-surface-variant hover:bg-surface-container-high hover:text-error focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change cursor-pointer shrink-0"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
