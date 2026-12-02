import { useCallback, useEffect, useState } from 'react';
import type { Pengajuan } from './domain/Pengajuan';
import { AppBar, type PageRoute } from './ui/components/AppBar';
import { DemoPanel, type LastHttpTrace } from './ui/components/DemoPanel';
import { AVAILABLE_PERIODS, type PeriodeInfo } from './ui/components/PeriodeBanner';
import { BerandaPage } from './ui/pages/BerandaPage';
import { FormPengajuanPage } from './ui/pages/FormPengajuanPage';
import { StatusPengajuanPage } from './ui/pages/StatusPengajuanPage';
import { SuksesPage } from './ui/pages/SuksesPage';

const LOGGED_IN_STUDENT = {
  nama: 'Evan Fernanda',
  nim: '254107060128',
  initials: 'EF',
};

export default function App() {
  const [activePage, setActivePage] = useState<PageRoute>('form');
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodeInfo>(AVAILABLE_PERIODS[0]);
  const [selectedJenisBeasiswa, setSelectedJenisBeasiswa] = useState('Beasiswa Prestasi');

  const [applications, setApplications] = useState<Pengajuan[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const [lastCreated, setLastCreated] = useState<{
    nomorPengajuan: string;
    status: string;
    periodeId: string;
  } | null>(null);
  const [lastHttp, setLastHttp] = useState<LastHttpTrace | null>(null);

  const recordHttpTrace = useCallback(
    (method: string, endpoint: string, status: number, body: unknown) => {
      setLastHttp({ method, endpoint, status, body });
    },
    []
  );

  const fetchApplications = useCallback(async () => {
    setLoadingHistory(true);
    try {
      const response = await fetch(
        `/api/v1/pengajuan?nim=${encodeURIComponent(LOGGED_IN_STUDENT.nim)}`
      );
      if (response.ok) {
        const list = (await response.json()) as Pengajuan[];
        setApplications(list);
      }
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/v1/pengajuan?nim=${encodeURIComponent(LOGGED_IN_STUDENT.nim)}`)
      .then((res) => (res.ok ? (res.json() as Promise<Pengajuan[]>) : []))
      .then((list) => {
        if (!cancelled) {
          setApplications(list);
        }
      })
      .catch(() => {
        // Ignore initial background fetch errors
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleNavigate = (page: PageRoute) => {
    setActivePage(page);
    if (page === 'status' || page === 'beranda') {
      void fetchApplications();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSuccessCreated = (nomorPengajuan: string, status: string, periodeId: string) => {
    setLastCreated({ nomorPengajuan, status, periodeId });
    void fetchApplications();
    setActivePage('sukses');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetData = async () => {
    const res = await fetch('/api/v1/demo/reset', { method: 'POST' });
    const body = (await res.json()) as unknown;
    recordHttpTrace('POST', '/api/v1/demo/reset', res.status, body);
    await fetchApplications();
  };

  const handleSeedData = async () => {
    const res = await fetch('/api/v1/demo/seed', { method: 'POST' });
    const body = (await res.json()) as unknown;
    recordHttpTrace('POST', '/api/v1/demo/seed', res.status, body);
    await fetchApplications();
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-body">
      <AppBar
        activePage={activePage}
        onNavigate={handleNavigate}
        studentName={LOGGED_IN_STUDENT.nama}
        studentNim={LOGGED_IN_STUDENT.nim}
        studentInitials={LOGGED_IN_STUDENT.initials}
      />

      {activePage === 'beranda' && (
        <BerandaPage
          studentName={LOGGED_IN_STUDENT.nama}
          selectedPeriod={selectedPeriod}
          onSelectPeriod={setSelectedPeriod}
          applications={applications}
          onApplyWithProgram={(programName) => {
            setSelectedJenisBeasiswa(programName);
            handleNavigate('form');
          }}
          onGoToStatus={() => handleNavigate('status')}
        />
      )}

      {activePage === 'form' && (
        <FormPengajuanPage
          studentNim={LOGGED_IN_STUDENT.nim}
          selectedPeriod={selectedPeriod}
          onSelectPeriod={setSelectedPeriod}
          selectedJenisBeasiswa={selectedJenisBeasiswa}
          onSelectJenisBeasiswa={setSelectedJenisBeasiswa}
          onSuccessCreated={handleSuccessCreated}
          onRecordHttpTrace={recordHttpTrace}
          onNavigateBeranda={() => handleNavigate('beranda')}
          onNavigateStatus={() => handleNavigate('status')}
        />
      )}

      {activePage === 'sukses' && lastCreated && (
        <SuksesPage
          nomorPengajuan={lastCreated.nomorPengajuan}
          status={lastCreated.status}
          periodeId={lastCreated.periodeId}
          onGoToStatus={() => handleNavigate('status')}
          onGoToBeranda={() => handleNavigate('beranda')}
        />
      )}

      {activePage === 'status' && (
        <StatusPengajuanPage
          applications={applications}
          isLoading={loadingHistory}
          onNavigateBeranda={() => handleNavigate('beranda')}
          onNavigateForm={() => handleNavigate('form')}
        />
      )}

      <DemoPanel lastHttp={lastHttp} onResetData={handleResetData} onSeedData={handleSeedData} />
    </div>
  );
}
