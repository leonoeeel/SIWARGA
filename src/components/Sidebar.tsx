import React, { useState } from 'react';
import {
  BarChart3,
  Building2,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  FileText,
  HandHeart,
  HeartPulse,
  Home,
  LayoutDashboard,
  MapPin,
  Megaphone,
  MessageSquareText,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { useSiwarga } from '../context/SiwargaContext';
import { PageId } from '../types/siwarga';

interface SidebarProps {
  isOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onCloseMobile }) => {
  const { activePage, navigateTo, complaints, requests } = useSiwarga();

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    penduduk: true,
    kegiatan: true,
    bansos: true,
  });

  const toggleGroup = (key: string) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleNav = (page: PageId) => {
    navigateTo(page);
    if (window.innerWidth < 1024) {
      onCloseMobile();
    }
  };

  const pendingRequests = requests.filter(
    (r) => r.status === 'Menunggu' || r.status === 'Diproses'
  ).length;
  const unrepliedComplaints = complaints.filter((c) => c.belumDibalas).length;

  const isGroupActive = (pages: PageId[]) => pages.includes(activePage);

  return (
    <>
      {/* Backdrop mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 z-30 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        aria-label="Navigasi Utama SIWARGA"
        className={`fixed lg:static inset-y-0 left-0 z-40 bg-[#0B1F3A] text-slate-100 flex flex-col transition-all duration-200 shrink-0 ${
          isOpen
            ? 'w-68 translate-x-0'
            : '-translate-x-full lg:translate-x-0 lg:w-20'
        }`}
      >
        {/* Mobile header inside drawer */}
        <div className="lg:hidden flex items-center justify-between px-4 py-4 border-b border-white/10">
          <div>
            <p className="text-lg font-bold tracking-tight text-white">
              SIWARGA
            </p>
            <p className="text-[11px] text-blue-200">
              Kelurahan Sukamaju
            </p>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="p-2 rounded-lg text-slate-300 hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {/* 1. Dashboard */}
          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              activePage === 'dashboard'
                ? 'bg-[#1D4ED8] text-white shadow-sm'
                : 'text-slate-200 hover:bg-white/10 hover:text-white'
            }`}
            title="Dashboard"
          >
            <LayoutDashboard className="w-4.5 h-4.5 shrink-0" />
            {isOpen && <span className="truncate">Dashboard</span>}
          </button>

          {/* 2. Penduduk Keseluruhan */}
          <div>
            <button
              type="button"
              onClick={() =>
                isOpen ? toggleGroup('penduduk') : handleNav('penduduk-semua')
              }
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                isGroupActive([
                  'penduduk-semua',
                  'penduduk-rw',
                  'penduduk-rt',
                  'profil-warga',
                ])
                  ? 'bg-white/12 text-white'
                  : 'text-slate-200 hover:bg-white/10 hover:text-white'
              }`}
              title="Penduduk Keseluruhan"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Users className="w-4.5 h-4.5 shrink-0" />
                {isOpen && (
                  <span className="truncate">Penduduk Keseluruhan</span>
                )}
              </div>
              {isOpen &&
                (openGroups.penduduk ? (
                  <ChevronDown className="w-4 h-4 text-slate-300 shrink-0" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />
                ))}
            </button>

            {isOpen && openGroups.penduduk && (
              <div className="mt-1 ml-4 pl-3 border-l border-white/15 space-y-1">
                <button
                  type="button"
                  onClick={() => handleNav('penduduk-semua')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    activePage === 'penduduk-semua' ||
                    activePage === 'profil-warga'
                      ? 'bg-[#1D4ED8] text-white'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <ClipboardList className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Data Penduduk</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('penduduk-rw')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    activePage === 'penduduk-rw'
                      ? 'bg-[#1D4ED8] text-white'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Building2 className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Penduduk per RW</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('penduduk-rt')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    activePage === 'penduduk-rt'
                      ? 'bg-[#1D4ED8] text-white'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Home className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Penduduk per RT</span>
                </button>
              </div>
            )}
          </div>

          {/* 3. Kegiatan */}
          <div>
            <button
              type="button"
              onClick={() =>
                isOpen
                  ? toggleGroup('kegiatan')
                  : handleNav('kegiatan-kelurahan')
              }
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                isGroupActive([
                  'kegiatan-hari-ini',
                  'kegiatan-kelurahan',
                  'kegiatan-rw',
                  'kegiatan-rt',
                ])
                  ? 'bg-white/12 text-white'
                  : 'text-slate-200 hover:bg-white/10 hover:text-white'
              }`}
              title="Kegiatan"
            >
              <div className="flex items-center gap-3 min-w-0">
                <CalendarDays className="w-4.5 h-4.5 shrink-0" />
                {isOpen && <span className="truncate">Kegiatan</span>}
              </div>
              {isOpen &&
                (openGroups.kegiatan ? (
                  <ChevronDown className="w-4 h-4 text-slate-300 shrink-0" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />
                ))}
            </button>

            {isOpen && openGroups.kegiatan && (
              <div className="mt-1 ml-4 pl-3 border-l border-white/15 space-y-1">
                <button
                  type="button"
                  onClick={() => handleNav('kegiatan-kelurahan')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    activePage === 'kegiatan-kelurahan'
                      ? 'bg-[#1D4ED8] text-white'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Kegiatan Kelurahan</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('kegiatan-rw')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    activePage === 'kegiatan-rw'
                      ? 'bg-[#1D4ED8] text-white'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Building2 className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Kegiatan RW</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('kegiatan-rt')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    activePage === 'kegiatan-rt'
                      ? 'bg-[#1D4ED8] text-white'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Home className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Kegiatan RT</span>
                </button>
              </div>
            )}
          </div>

          {/* 4. Permohonan Warga */}
          <button
            type="button"
            onClick={() => handleNav('permohonan')}
            className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              activePage === 'permohonan'
                ? 'bg-[#1D4ED8] text-white shadow-sm'
                : 'text-slate-200 hover:bg-white/10 hover:text-white'
            }`}
            title="Permohonan Warga"
          >
            <div className="flex items-center gap-3 min-w-0">
              <FileText className="w-4.5 h-4.5 shrink-0" />
              {isOpen && <span className="truncate">Permohonan Warga</span>}
            </div>
            {isOpen && pendingRequests > 0 && (
              <span className="text-[11px] font-semibold text-blue-200 tabular-nums shrink-0">
                {pendingRequests}
              </span>
            )}
          </button>

          {/* 5. Pertanyaan dan Pengaduan Warga */}
          <button
            type="button"
            onClick={() => handleNav('pengaduan')}
            className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              activePage === 'pengaduan'
                ? 'bg-[#1D4ED8] text-white shadow-sm'
                : 'text-slate-200 hover:bg-white/10 hover:text-white'
            }`}
            title="Pertanyaan dan Pengaduan Warga"
          >
            <div className="flex items-center gap-3 min-w-0">
              <MessageSquareText className="w-4.5 h-4.5 shrink-0" />
              {isOpen && (
                <span className="truncate">Pertanyaan & Pengaduan</span>
              )}
            </div>
            {isOpen && unrepliedComplaints > 0 && (
              <span className="text-[11px] font-semibold text-amber-300 tabular-nums shrink-0">
                {unrepliedComplaints}
              </span>
            )}
          </button>

          {/* 6. Bantuan Sosial dan BPJS */}
          <div>
            <button
              type="button"
              onClick={() =>
                isOpen ? toggleGroup('bansos') : handleNav('bansos')
              }
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                isGroupActive(['bansos', 'bpjs'])
                  ? 'bg-white/12 text-white'
                  : 'text-slate-200 hover:bg-white/10 hover:text-white'
              }`}
              title="Bantuan Sosial dan BPJS"
            >
              <div className="flex items-center gap-3 min-w-0">
                <HandHeart className="w-4.5 h-4.5 shrink-0" />
                {isOpen && (
                  <span className="truncate">Bantuan Sosial & BPJS</span>
                )}
              </div>
              {isOpen &&
                (openGroups.bansos ? (
                  <ChevronDown className="w-4 h-4 text-slate-300 shrink-0" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />
                ))}
            </button>

            {isOpen && openGroups.bansos && (
              <div className="mt-1 ml-4 pl-3 border-l border-white/15 space-y-1">
                <button
                  type="button"
                  onClick={() => handleNav('bansos')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    activePage === 'bansos'
                      ? 'bg-[#1D4ED8] text-white'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <HandHeart className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Data Penerima Bansos</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('bpjs')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    activePage === 'bpjs'
                      ? 'bg-[#1D4ED8] text-white'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <HeartPulse className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Data Kepesertaan BPJS</span>
                </button>
              </div>
            )}
          </div>

          {/* 7. Informasi dan Pengumuman */}
          <button
            type="button"
            onClick={() => handleNav('pengumuman')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              activePage === 'pengumuman'
                ? 'bg-[#1D4ED8] text-white shadow-sm'
                : 'text-slate-200 hover:bg-white/10 hover:text-white'
            }`}
            title="Informasi dan Pengumuman"
          >
            <Megaphone className="w-4.5 h-4.5 shrink-0" />
            {isOpen && (
              <span className="truncate">Informasi & Pengumuman</span>
            )}
          </button>

          {/* 8. Laporan dan Statistik */}
          <button
            type="button"
            onClick={() => handleNav('laporan')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              activePage === 'laporan'
                ? 'bg-[#1D4ED8] text-white shadow-sm'
                : 'text-slate-200 hover:bg-white/10 hover:text-white'
            }`}
            title="Laporan dan Statistik"
          >
            <BarChart3 className="w-4.5 h-4.5 shrink-0" />
            {isOpen && <span className="truncate">Laporan & Statistik</span>}
          </button>

          {/* 9. Pengaturan */}
          <button
            type="button"
            onClick={() => handleNav('pengaturan')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              activePage === 'pengaturan'
                ? 'bg-[#1D4ED8] text-white shadow-sm'
                : 'text-slate-200 hover:bg-white/10 hover:text-white'
            }`}
            title="Pengaturan"
          >
            <Settings className="w-4.5 h-4.5 shrink-0" />
            {isOpen && <span className="truncate">Pengaturan</span>}
          </button>
        </nav>

        {/* Footer Wilayah */}
        {isOpen && (
          <div className="px-4 py-3 border-t border-white/10 text-[11px] text-slate-300 leading-relaxed">
            <p className="font-semibold text-white">Kelurahan Sukamaju</p>
            <p className="text-slate-400">Kec. Cibeunying · 35 RW / 50 RT</p>
          </div>
        )}
      </aside>
    </>
  );
};
