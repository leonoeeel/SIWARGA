import React, { useMemo } from 'react';
import {
  ArrowRight,
  Building2,
  CalendarCheck2,
  CalendarClock,
  FileText,
  Home,
  Megaphone,
  MessageSquareText,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useSiwarga } from '../context/SiwargaContext';
import { PageId } from '../types/siwarga';
import { TODAY_DATE, formatDateTimeID, formatTanggalID } from '../utils/formatters';

interface StatCardItem {
  id: string;
  title: string;
  value: number | string;
  caption: string;
  targetPage: PageId;
  gradient: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const DashboardPage: React.FC = () => {
  const {
    currentUser,
    residents,
    activities,
    requests,
    complaints,
    announcements,
    auditLogs,
    navigateTo,
  } = useSiwarga();

  const stats = useMemo(() => {
    const todayActivities = activities.filter((a) => a.tanggal === TODAY_DATE);
    const rwActivities = activities.filter((a) => a.scope === 'RW');
    const rtActivities = activities.filter((a) => a.scope === 'RT');

    const activeResidents = residents.filter(
      (r) =>
        r.statusKependudukan === 'Tetap' ||
        r.statusKependudukan === 'Kontrak / Pendatang'
    );
    const uniqueRwCount = new Set(residents.map((r) => r.rw)).size;
    const uniqueRtCount = new Set(residents.map((r) => `${r.rw}-${r.rt}`)).size;
    const uniqueKkCount = new Set(residents.map((r) => r.noKK)).size;

    const currentMonthPrefix = TODAY_DATE.slice(0, 7); // 2026-12
    const monthRequests = requests.filter((r) =>
      r.tanggalPengajuan.startsWith(currentMonthPrefix)
    );
    const pendingRequests = requests.filter(
      (r) => r.status === 'Menunggu' || r.status === 'Diproses'
    );
    const unrepliedComplaints = complaints.filter((c) => c.belumDibalas);

    return {
      todayCount: todayActivities.length,
      todayActivities,
      totalResidents: residents.length,
      activeResidentCount: activeResidents.length,
      uniqueRwCount,
      uniqueRtCount,
      uniqueKkCount,
      rwActivitiesCount: rwActivities.length,
      rtActivitiesCount: rtActivities.length,
      monthRequestsCount: monthRequests.length,
      totalRequestsCount: requests.length,
      pendingRequestsCount: pendingRequests.length,
      complaintsCount: complaints.length,
      unrepliedCount: unrepliedComplaints.length,
    };
  }, [residents, activities, requests, complaints]);

  const cards: StatCardItem[] = [
    {
      id: 'kegiatan-hari-ini',
      title: 'Kegiatan Hari Ini',
      value: stats.todayCount,
      caption: `${formatTanggalID(TODAY_DATE)} · Klik lihat kalender`,
      targetPage: 'kegiatan-hari-ini',
      gradient: 'from-[#0B1F3A] via-[#133563] to-[#2563EB]',
      icon: CalendarCheck2,
    },
    {
      id: 'jumlah-penduduk',
      title: 'Jumlah Penduduk Keseluruhan',
      value: stats.totalResidents,
      caption: `${stats.uniqueKkCount} Kartu Keluarga terdaftar`,
      targetPage: 'penduduk-semua',
      gradient: 'from-[#0E294B] via-[#16427A] to-[#2B6CB0]',
      icon: Users,
    },
    {
      id: 'jumlah-warga-rw',
      title: 'Jumlah Warga RW',
      value: `${stats.uniqueRwCount} RW`,
      caption: `${stats.totalResidents} jiwa tersebar di RW 01–35`,
      targetPage: 'penduduk-rw',
      gradient: 'from-[#102E57] via-[#1B4F91] to-[#3B82F6]',
      icon: Building2,
    },
    {
      id: 'jumlah-warga-rt',
      title: 'Jumlah Warga RT',
      value: `${stats.uniqueRtCount} RT`,
      caption: `${stats.totalResidents} jiwa tersebar di RT 01–50`,
      targetPage: 'penduduk-rt',
      gradient: 'from-[#143766] via-[#1E56A0] to-[#38BDF8]',
      icon: Home,
    },
    {
      id: 'kegiatan-rw',
      title: 'Kegiatan RW',
      value: stats.rwActivitiesCount,
      caption: 'Monitoring agenda tingkat RW 01–35',
      targetPage: 'kegiatan-rw',
      gradient: 'from-[#0B2242] via-[#18437C] to-[#2563EB]',
      icon: CalendarClock,
    },
    {
      id: 'kegiatan-rt',
      title: 'Kegiatan RT',
      value: stats.rtActivitiesCount,
      caption: 'Monitoring agenda tingkat RT 01–50',
      targetPage: 'kegiatan-rt',
      gradient: 'from-[#12335D] via-[#1E5296] to-[#0284C7]',
      icon: CalendarClock,
    },
    {
      id: 'permohonan-warga',
      title: 'Permohonan Warga Bulan Ini',
      value: stats.monthRequestsCount,
      caption: `${stats.pendingRequestsCount} permohonan menunggu/diproses`,
      targetPage: 'permohonan',
      gradient: 'from-[#0F2A4D] via-[#194785] to-[#3B82F6]',
      icon: FileText,
    },
    {
      id: 'pertanyaan-pengaduan',
      title: 'Pertanyaan dan Pengaduan Warga',
      value: stats.complaintsCount,
      caption: `${stats.unrepliedCount} pesan belum dibalas Humas`,
      targetPage: 'pengaduan',
      gradient: 'from-[#0B1F3A] via-[#163E72] to-[#0EA5E9]',
      icon: MessageSquareText,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Banner Ringkas Kontekstual */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#0B1F3A] tracking-tight">
            Dashboard Monitoring Kelurahan
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Kelurahan Sukamaju, Kecamatan Cibeunying · Ringkasan data terpadu
            Humas Kelurahan
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-600 bg-white border border-slate-200 rounded-lg px-3 py-2 self-start sm:self-auto">
          <ShieldCheck className="w-4 h-4 text-blue-700 shrink-0" />
          <span>
            Peran aktif: <strong className="text-[#0B1F3A]">{currentUser?.role}</strong>
          </span>
        </div>
      </div>

      {/* 8 Kartu Statistik Gradasi Biru Navy - Biru Muda yang Dapat Diklik */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => navigateTo(card.targetPage)}
              className={`group text-left rounded-xl p-5 bg-gradient-to-br ${card.gradient} text-white shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-150 flex flex-col justify-between min-h-[146px] cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500`}
            >
              <div className="flex items-start justify-between gap-3">
                <span className="text-xs font-semibold text-blue-100 leading-snug">
                  {card.title}
                </span>
                <div className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center shrink-0 group-hover:bg-white/25 transition-colors">
                  <Icon className="w-4.5 h-4.5 text-white" />
                </div>
              </div>

              <div className="mt-4">
                <div className="text-3xl font-bold tracking-tight tabular-nums">
                  {card.value}
                </div>
                <div className="mt-2 flex items-center justify-between gap-2 text-xs text-blue-100/95">
                  <span className="truncate">{card.caption}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0 opacity-75 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Bagian Aktivitas Terbaru & Agenda Hari Ini */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Kolom Kiri (7): Aktivitas Terbaru Sistem */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-bold text-[#0B1F3A]">
                Aktivitas Terbaru
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Catatan pembaruan data, pelayanan, dan tindak lanjut Humas
                (data pribadi sensitif disembunyikan)
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('pengaturan')}
              className="text-xs font-semibold text-blue-700 hover:text-blue-900 whitespace-nowrap cursor-pointer"
            >
              Lihat semua log
            </button>
          </div>

          <div className="divide-y divide-slate-100 mt-1">
            {auditLogs.slice(0, 6).map((log) => (
              <div
                key={log.id}
                className="py-3.5 flex items-start justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-[#0B1F3A]">
                      {log.aksi}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="text-slate-500">{log.modul}</span>
                  </div>
                  <p className="text-sm text-slate-700 mt-0.5">{log.detail}</p>
                  <p className="text-xs text-slate-400 mt-1">
                    Oleh {log.pengguna} ({log.peran})
                  </p>
                </div>
                <span className="text-[11px] text-slate-500 whitespace-nowrap shrink-0 tabular-nums">
                  {formatDateTimeID(log.waktu)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Kolom Kanan (5): Agenda Hari Ini & Pengumuman Terbaru */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-base font-bold text-[#0B1F3A]">
                  Agenda Hari Ini
                </h2>
                <p className="text-xs text-slate-500">
                  {formatTanggalID(TODAY_DATE)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigateTo('kegiatan-hari-ini')}
                className="text-xs font-semibold text-blue-700 hover:text-blue-900 cursor-pointer"
              >
                Buka kalender
              </button>
            </div>

            <div className="mt-3 space-y-3">
              {stats.todayActivities.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">
                  Tidak ada jadwal kegiatan pada tanggal hari ini.
                </p>
              ) : (
                stats.todayActivities.slice(0, 4).map((act) => (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => navigateTo('kegiatan-hari-ini')}
                    className="w-full text-left p-3 rounded-lg border border-slate-100 hover:border-blue-300 hover:bg-blue-50/30 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                      <span className="font-semibold text-blue-800">
                        Tingkat {act.scope}
                        {act.rw ? ` RW ${act.rw}` : ''}
                        {act.rt ? ` / RT ${act.rt}` : ''}
                      </span>
                      <span className="tabular-nums">{act.waktu}</span>
                    </div>
                    <p className="text-sm font-semibold text-slate-900 mt-1">
                      {act.nama}
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5 truncate">
                      {act.lokasi} · PJ: {act.penanggungJawab}
                    </p>
                  </button>
                ))
              )}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-[#163E72]" />
                <h2 className="text-base font-bold text-[#0B1F3A]">
                  Pengumuman Publik Terkini
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigateTo('pengumuman')}
                className="text-xs font-semibold text-blue-700 hover:text-blue-900 cursor-pointer"
              >
                Kelola
              </button>
            </div>
            <div className="mt-3 space-y-2.5">
              {announcements.slice(0, 2).map((ann) => (
                <button
                  key={ann.id}
                  type="button"
                  onClick={() => navigateTo('pengumuman')}
                  className="w-full text-left p-3 rounded-lg bg-slate-50 hover:bg-blue-50/40 transition-colors cursor-pointer"
                >
                  <p className="text-xs text-slate-500">
                    {formatTanggalID(ann.tanggalPublikasi)} · Sasaran:{' '}
                    {ann.sasaranTipe}
                    {ann.sasaranRw ? ` RW ${ann.sasaranRw}` : ''}
                    {ann.sasaranRt ? ` RT ${ann.sasaranRt}` : ''}
                  </p>
                  <p className="text-sm font-semibold text-[#0B1F3A] mt-0.5 line-clamp-1">
                    {ann.judul}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
