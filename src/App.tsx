/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, ChevronRight } from 'lucide-react';
import { Header } from './components/Header';
import { LoginPage } from './components/LoginPage';
import { Sidebar } from './components/Sidebar';
import { SiwargaProvider, useSiwarga } from './context/SiwargaContext';
import { BansosBpjsPage } from './pages/BansosBpjsPage';
import { DashboardPage } from './pages/DashboardPage';
import { KegiatanHariIniPage } from './pages/KegiatanHariIniPage';
import { KegiatanKelurahanPage } from './pages/KegiatanKelurahanPage';
import { KegiatanWilayahPage } from './pages/KegiatanWilayahPage';
import { LaporanStatistikPage } from './pages/LaporanStatistikPage';
import { PendudukRtPage } from './pages/PendudukRtPage';
import { PendudukRwPage } from './pages/PendudukRwPage';
import { PendudukSemuaPage } from './pages/PendudukSemuaPage';
import { PengaduanPage } from './pages/PengaduanPage';
import { PengaturanPage } from './pages/PengaturanPage';
import { PengumumanPage } from './pages/PengumumanPage';
import { PermohonanPage } from './pages/PermohonanPage';
import { ProfilWargaPage } from './pages/ProfilWargaPage';
import { PageId } from './types/siwarga';

const PAGE_LABELS: Record<PageId, string> = {
  dashboard: 'Dashboard',
  'penduduk-semua': 'Data Penduduk Keseluruhan',
  'penduduk-rw': 'Penduduk per RW',
  'penduduk-rt': 'Penduduk per RT',
  'profil-warga': 'Detail Profil Warga',
  'kegiatan-hari-ini': 'Kegiatan Hari Ini',
  'kegiatan-kelurahan': 'Kegiatan Kelurahan',
  'kegiatan-rw': 'Kegiatan RW',
  'kegiatan-rt': 'Kegiatan RT',
  permohonan: 'Permohonan Warga',
  pengaduan: 'Pertanyaan & Pengaduan Warga',
  bansos: 'Data Penerima Bansos',
  bpjs: 'Data Kepesertaan BPJS',
  pengumuman: 'Informasi & Pengumuman',
  laporan: 'Laporan & Statistik',
  pengaturan: 'Pengaturan',
};

const SiwargaShell: React.FC = () => {
  const {
    currentUser,
    activePage,
    previousPageId,
    navigateTo,
    goBack,
    toastMessage,
  } = useSiwarga();
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);

  if (!currentUser) {
    return <LoginPage />;
  }

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'penduduk-semua':
        return <PendudukSemuaPage />;
      case 'penduduk-rw':
        return <PendudukRwPage />;
      case 'penduduk-rt':
        return <PendudukRtPage />;
      case 'profil-warga':
        return <ProfilWargaPage />;
      case 'kegiatan-hari-ini':
        return <KegiatanHariIniPage />;
      case 'kegiatan-kelurahan':
        return <KegiatanKelurahanPage />;
      case 'kegiatan-rw':
        return <KegiatanWilayahPage mode="RW" />;
      case 'kegiatan-rt':
        return <KegiatanWilayahPage mode="RT" />;
      case 'permohonan':
        return <PermohonanPage />;
      case 'pengaduan':
        return <PengaduanPage />;
      case 'bansos':
        return <BansosBpjsPage mode="bansos" />;
      case 'bpjs':
        return <BansosBpjsPage mode="bpjs" />;
      case 'pengumuman':
        return <PengumumanPage />;
      case 'laporan':
        return <LaporanStatistikPage />;
      case 'pengaturan':
        return <PengaturanPage />;
      default:
        return <DashboardPage />;
    }
  };

  const showCategoryBackBar =
    activePage !== 'dashboard' && activePage !== 'profil-warga';

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6FA] text-slate-900">
      <Header
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((o) => !o)}
      />

      <div className="flex flex-1 min-h-0">
        <Sidebar
          isOpen={sidebarOpen}
          onCloseMobile={() => setSidebarOpen(false)}
        />

        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-[1440px]">
          {showCategoryBackBar && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80 no-print">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={goBack}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-50 hover:border-blue-400 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>
                    Kembali
                    {previousPageId === 'dashboard'
                      ? ' ke Dashboard'
                      : ` ke ${PAGE_LABELS[previousPageId]}`}
                  </span>
                </button>
              </div>

              <nav
                aria-label="Breadcrumb"
                className="flex items-center gap-1.5 text-xs text-slate-500"
              >
                <button
                  type="button"
                  onClick={() => navigateTo('dashboard')}
                  className="hover:text-[#0B1F3A] hover:underline font-medium cursor-pointer"
                >
                  Dashboard
                </button>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                <span className="font-semibold text-[#0B1F3A]">
                  {PAGE_LABELS[activePage]}
                </span>
              </nav>
            </div>
          )}
          {renderPage()}
        </main>
      </div>

      {/* Toast Umpan Balik Aksi */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#0B1F3A] text-white px-4 py-3 rounded-xl shadow-lg border border-white/10 flex items-center gap-2.5 text-xs font-semibold max-w-sm no-print">
          <CheckCircle2 className="w-4 h-4 text-sky-300 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <SiwargaProvider>
      <SiwargaShell />
    </SiwargaProvider>
  );
}
