export type PageRoute = 'beranda' | 'form' | 'sukses' | 'status';

interface AppBarProps {
  activePage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  studentName: string;
  studentNim: string;
  studentInitials: string;
}

const NAV_ITEMS: { id: PageRoute; label: string }[] = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'form', label: 'Info Beasiswa' },
  { id: 'status', label: 'Status Pengajuan' },
];

export function AppBar({
  activePage,
  onNavigate,
  studentName,
  studentNim,
  studentInitials,
}: AppBarProps) {
  const isNavActive = (id: PageRoute) => {
    if (id === 'form') {
      return activePage === 'form' || activePage === 'sukses';
    }
    return activePage === id;
  };

  return (
    <>
      <header className="bg-surface border-b border-outline sticky top-0 z-30">
        {/* Desktop App Bar (1440px baseline) */}
        <div className="hidden md:flex max-w-6xl mx-auto px-8 h-20 items-center justify-between gap-6">
          <button
            type="button"
            onClick={() => onNavigate('beranda')}
            className="flex items-center gap-3 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm shrink-0"
          >
            <img
              src="/assets/aistudio/image_96113d1a.png"
              alt="Logo Politeknik Negeri Malang"
              className="w-10 h-10 rounded-sm object-contain bg-surface border border-outline p-0.5 shrink-0"
            />
            <div className="flex flex-col">
              <span className="font-headline text-title-md text-primary whitespace-nowrap">
                Pengajuan Beasiswa
              </span>
              <span className="font-body text-body-sm text-on-surface-variant whitespace-nowrap">
                Politeknik Negeri Malang
              </span>
            </div>
          </button>

          <nav aria-label="Navigasi utama" className="flex items-center gap-6">
            {NAV_ITEMS.map((item) => {
              const active = isNavActive(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`font-label text-label-lg transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm px-2 py-1 whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'text-primary border-b-2 border-accent pb-1'
                      : 'text-on-surface-variant hover:text-primary'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 pl-4 border-l border-outline shrink-0">
            <div
              className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center font-label text-label-md shrink-0"
              aria-hidden="true"
            >
              {studentInitials}
            </div>
            <div className="flex flex-col">
              <span className="font-label text-label-lg text-on-surface whitespace-nowrap">
                {studentName}
              </span>
              <span className="font-body text-body-sm text-on-surface-variant tabular-nums whitespace-nowrap">
                NIM {studentNim}
              </span>
            </div>
          </div>
        </div>

        {/* Mobile App Bar (360px baseline) */}
        <div className="flex md:hidden px-4 h-16 items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onNavigate('beranda')}
            className="flex items-center gap-2 text-left min-w-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
          >
            <img
              src="/assets/aistudio/image_96113d1a.png"
              alt="Logo Polinema"
              className="w-8 h-8 rounded-sm object-contain bg-surface border border-outline p-0.5 shrink-0"
            />
            <div className="flex flex-col min-w-0">
              <span className="font-headline text-label-lg text-primary truncate">
                Pengajuan Beasiswa
              </span>
              <span className="font-body text-body-sm text-on-surface-variant tabular-nums truncate">
                {studentName} • {studentNim}
              </span>
            </div>
          </button>
          <div
            className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center font-label text-label-md shrink-0"
            aria-hidden="true"
          >
            {studentInitials}
          </div>
        </div>
      </header>

      {/* Mobile Navigation Strip */}
      <nav
        aria-label="Navigasi mobile"
        className="flex md:hidden items-center gap-2 px-4 py-2 bg-surface-container border-b border-outline overflow-x-auto"
      >
        {NAV_ITEMS.map((item) => {
          const active = isNavActive(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`px-3 py-1 rounded-sm font-label text-label-md whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change ${
                active
                  ? 'bg-surface text-primary shadow-sm border border-outline'
                  : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </>
  );
}
