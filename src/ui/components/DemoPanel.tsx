import { useState } from 'react';

export interface LastHttpTrace {
  method: string;
  endpoint: string;
  status: number;
  body: unknown;
}

interface DemoPanelProps {
  lastHttp: LastHttpTrace | null;
  onResetData: () => Promise<void>;
  onSeedData: () => Promise<void>;
}

export function DemoPanel({ lastHttp, onResetData, onSeedData }: DemoPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleReset = async () => {
    setBusy(true);
    try {
      await onResetData();
    } finally {
      setBusy(false);
    }
  };

  const handleSeed = async () => {
    setBusy(true);
    try {
      await onSeedData();
    } finally {
      setBusy(false);
    }
  };

  const statusToneClass = !lastHttp
    ? 'bg-surface-container-high text-on-surface-variant'
    : lastHttp.status >= 200 && lastHttp.status < 300
      ? 'bg-success-container text-on-success-container'
      : lastHttp.status === 409
        ? 'bg-error-container text-on-error-container'
        : 'bg-warning-container text-on-warning-container';

  return (
    <aside
      aria-label="Panel Demo"
      className="fixed bottom-4 right-4 z-40 max-w-sm w-[calc(100vw-2rem)] sm:w-96"
    >
      <div className="rounded-md bg-surface border border-outline shadow-lg overflow-hidden">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          className="w-full px-4 py-3 bg-primary text-on-primary flex items-center justify-between gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <span className="font-label text-label-lg whitespace-nowrap">Panel Demo</span>
          <div className="flex items-center gap-2">
            {lastHttp && (
              <span className="px-2 py-0.5 rounded-sm bg-surface/20 font-label text-label-md tabular-nums">
                HTTP {lastHttp.status}
              </span>
            )}
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              {isOpen ? 'expand_more' : 'expand_less'}
            </span>
          </div>
        </button>

        {isOpen && (
          <div className="p-4 flex flex-col gap-3 bg-surface">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleReset()}
                className="px-3 py-2 rounded-sm bg-surface-container text-on-surface border border-outline hover:bg-surface-container-high font-label text-label-md cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                Reset data
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleSeed()}
                className="px-3 py-2 rounded-sm bg-primary-container text-on-primary-container border border-primary/20 hover:bg-outline/40 font-label text-label-md cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                Isi data awal
              </button>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-md text-on-surface-variant">
                  Respons HTTP Terakhir
                </span>
                {lastHttp && (
                  <span
                    className={`px-2 py-0.5 rounded-sm font-label text-label-md tabular-nums ${statusToneClass}`}
                  >
                    {lastHttp.method} • {lastHttp.status}
                  </span>
                )}
              </div>

              {lastHttp ? (
                <pre className="p-3 rounded-sm bg-surface-container border border-outline font-mono text-body-sm text-on-surface overflow-x-auto max-h-48">
                  {JSON.stringify(lastHttp.body, null, 2)}
                </pre>
              ) : (
                <p className="p-3 rounded-sm bg-surface-container border border-outline font-body text-body-sm text-on-surface-variant">
                  Belum ada permintaan HTTP pada sesi ini.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
