import React, { useMemo, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { useSiwarga } from '../context/SiwargaContext';
import {
  RT_LIST,
  RW_LIST,
  canViewSensitiveBansos,
  exportHtmlTableToExcel,
} from '../utils/formatters';

export const LaporanStatistikPage: React.FC = () => {
  const {
    currentUser,
    residents,
    activities,
    requests,
    complaints,
    showToast,
  } = useSiwarga();

  const [filterBulan, setFilterBulan] = useState('Semua');
  const [filterTahun, setFilterTahun] = useState('2026');
  const [filterRw, setFilterRw] = useState('Semua');
  const [filterRt, setFilterRt] = useState('Semua');

  const filteredResidents = useMemo(() => {
    return residents.filter((r) => {
      if (filterRw !== 'Semua' && r.rw !== filterRw) return false;
      if (filterRt !== 'Semua' && r.rt !== filterRt) return false;
      return true;
    });
  }, [residents, filterRw, filterRt]);

  const matchPeriod = (dateStr: string) => {
    if (!dateStr) return true;
    if (filterTahun !== 'Semua' && !dateStr.startsWith(filterTahun))
      return false;
    if (filterBulan !== 'Semua' && dateStr.slice(5, 7) !== filterBulan)
      return false;
    return true;
  };

  const filteredActivities = useMemo(() => {
    return activities.filter((a) => {
      if (!matchPeriod(a.tanggal)) return false;
      if (filterRw !== 'Semua' && a.rw && a.rw !== filterRw) return false;
      if (filterRt !== 'Semua' && a.rt && a.rt !== filterRt) return false;
      return true;
    });
  }, [activities, filterBulan, filterTahun, filterRw, filterRt]);

  const filteredRequests = useMemo(() => {
    return requests.filter((req) => {
      if (!matchPeriod(req.tanggalPengajuan)) return false;
      const res = residents.find((r) => r.id === req.residentId);
      if (!res) return false;
      if (filterRw !== 'Semua' && res.rw !== filterRw) return false;
      if (filterRt !== 'Semua' && res.rt !== filterRt) return false;
      return true;
    });
  }, [requests, residents, filterBulan, filterTahun, filterRw, filterRt]);

  const filteredComplaints = useMemo(() => {
    return complaints.filter((c) => {
      const datePart = c.tanggalWaktu.split(' ')[0];
      if (!matchPeriod(datePart)) return false;
      if (filterRw !== 'Semua' && c.rw !== filterRw) return false;
      if (filterRt !== 'Semua' && c.rt !== filterRt) return false;
      return true;
    });
  }, [complaints, filterBulan, filterTahun, filterRw, filterRt]);

  const rwDistribution = useMemo(() => {
    return RW_LIST.slice(0, 12).map((rw) => {
      const list = filteredResidents.filter((r) => r.rw === rw);
      return {
        rw,
        warga: list.length,
        kk: new Set(list.map((x) => x.noKK)).size,
      };
    });
  }, [filteredResidents]);

  const rtDistribution = useMemo(() => {
    return RT_LIST.slice(0, 12).map((rt) => {
      const list = filteredResidents.filter((r) => r.rt === rt);
      return {
        rt,
        warga: list.length,
        kk: new Set(list.map((x) => x.noKK)).size,
      };
    });
  }, [filteredResidents]);

  if (!currentUser) return null;

  const totalKk = new Set(filteredResidents.map((r) => r.noKK)).size;
  const maleCount = filteredResidents.filter(
    (r) => r.jenisKelamin === 'Laki-laki'
  ).length;
  const femaleCount = filteredResidents.filter(
    (r) => r.jenisKelamin === 'Perempuan'
  ).length;

  const actKel = filteredActivities.filter(
    (a) => a.scope === 'Kelurahan'
  ).length;
  const actRw = filteredActivities.filter((a) => a.scope === 'RW').length;
  const actRt = filteredActivities.filter((a) => a.scope === 'RT').length;

  const bansosRecipientCount = filteredResidents.filter(
    (r) => r.bansosList.length > 0
  ).length;
  const bpjsActiveCount = filteredResidents.filter(
    (r) => r.bpjsStatus !== 'Tidak Terdaftar'
  ).length;

  const maxRwWarga = Math.max(...rwDistribution.map((d) => d.warga), 1);

  const handleExportExcel = () => {
    const rows = RW_LIST.map((rw) => {
      const members = filteredResidents.filter((r) => r.rw === rw);
      const kkCount = new Set(members.map((m) => m.noKK)).size;
      const actCount = filteredActivities.filter((a) => a.rw === rw).length;
      const bansosCount = members.filter((m) => m.bansosList.length > 0).length;
      const bpjsCount = members.filter(
        (m) => m.bpjsStatus !== 'Tidak Terdaftar'
      ).length;
      return [
        `RW ${rw}`,
        members.length,
        kkCount,
        actCount,
        canViewSensitiveBansos(currentUser.role) ? bansosCount : '-',
        canViewSensitiveBansos(currentUser.role) ? bpjsCount : '-',
      ];
    });

    exportHtmlTableToExcel(
      `Laporan_SIWARGA_${filterTahun}_${filterBulan}`,
      `Laporan Statistik Kelurahan Sukamaju (Tahun ${filterTahun}, Bulan ${filterBulan})`,
      [
        'Wilayah',
        'Jumlah Penduduk',
        'Jumlah KK',
        'Kegiatan RW',
        'Penerima Bansos',
        'Peserta BPJS Aktif',
      ],
      rows
    );
    showToast('File Excel (.xls) laporan statistik berhasil diunduh.');
  };

  const handleExportPdf = () => {
    showToast('Membuka dialog cetak / simpan sebagai PDF...');
    setTimeout(() => window.print(), 150);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 no-print">
        <div>
          <h1 className="text-xl font-bold text-[#0B1F3A]">
            Laporan dan Statistik Terpadu
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Rekapitulasi kependudukan, kegiatan, permohonan administrasi,
            pengaduan, serta Bansos & BPJS
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0B1F3A] bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Ekspor Excel (.xls)</span>
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0B1F3A] hover:bg-[#163E72] rounded-lg cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Ekspor PDF / Cetak</span>
          </button>
        </div>
      </div>

      {/* Filter Periode & Wilayah */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 grid grid-cols-2 lg:grid-cols-4 gap-3 no-print">
        <select
          value={filterBulan}
          onChange={(e) => setFilterBulan(e.target.value)}
          aria-label="Filter Bulan"
          className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
        >
          <option value="Semua">Semua Bulan</option>
          <option value="11">November</option>
          <option value="12">Desember</option>
        </select>

        <select
          value={filterTahun}
          onChange={(e) => setFilterTahun(e.target.value)}
          aria-label="Filter Tahun"
          className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
        >
          <option value="2026">Tahun 2026</option>
          <option value="Semua">Semua Tahun</option>
        </select>

        <select
          value={filterRw}
          onChange={(e) => setFilterRw(e.target.value)}
          aria-label="Filter RW"
          className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
        >
          <option value="Semua">Semua RW (01–35)</option>
          {RW_LIST.map((r) => (
            <option key={r} value={r}>
              RW {r}
            </option>
          ))}
        </select>

        <select
          value={filterRt}
          onChange={(e) => setFilterRt(e.target.value)}
          aria-label="Filter RT"
          className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
        >
          <option value="Semua">Semua RT (01–50)</option>
          {RT_LIST.map((r) => (
            <option key={r} value={r}>
              RT {r}
            </option>
          ))}
        </select>
      </div>

      {/* Ringkasan Angka Utama */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-[#0B1F3A] to-[#1D4ED8] text-white rounded-xl p-4">
          <p className="text-xs text-blue-100">Penduduk Keseluruhan</p>
          <p className="text-2xl font-bold mt-1 tabular-nums">
            {filteredResidents.length} Jiwa
          </p>
          <p className="text-xs text-blue-100 mt-1 tabular-nums">
            L: {maleCount} · P: {femaleCount}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Jumlah Kartu Keluarga</p>
          <p className="text-2xl font-bold text-[#0B1F3A] mt-1 tabular-nums">
            {totalKk} KK
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Berdasarkan nomor KK unik
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Total Kegiatan</p>
          <p className="text-2xl font-bold text-[#0B1F3A] mt-1 tabular-nums">
            {filteredActivities.length}
          </p>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            Kel: {actKel} · RW: {actRw} · RT: {actRt}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Pelayanan & Komunikasi</p>
          <p className="text-2xl font-bold text-[#0B1F3A] mt-1 tabular-nums">
            {filteredRequests.length + filteredComplaints.length}
          </p>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            {filteredRequests.length} Permohonan · {filteredComplaints.length}{' '}
            Pengaduan
          </p>
        </div>
      </div>

      {/* Grafik Batang Distribusi Penduduk per RW & Rekap Modul */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="text-base font-bold text-[#0B1F3A]">
            Grafik Sebaran Penduduk per RW (RW 01 – RW 12)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Dihitung otomatis dari database penduduk terpadu
          </p>

          <div className="mt-5 space-y-2.5">
            {rwDistribution.map((item) => {
              const pct = Math.round((item.warga / maxRwWarga) * 100);
              return (
                <div
                  key={item.rw}
                  className="grid grid-cols-12 items-center gap-2 text-xs"
                >
                  <span className="col-span-2 font-semibold text-slate-700 tabular-nums">
                    RW {item.rw}
                  </span>
                  <div className="col-span-8 h-5 bg-slate-100 rounded-md overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#0B1F3A] to-[#2563EB] rounded-md transition-all"
                      style={{ width: `${Math.max(pct, 4)}%` }}
                    />
                  </div>
                  <span className="col-span-2 text-right font-semibold text-[#0B1F3A] tabular-nums">
                    {item.warga} ({item.kk} KK)
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Rekap Permohonan, Pengaduan, Bansos & BPJS */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <h2 className="text-base font-bold text-[#0B1F3A] pb-3 border-b border-slate-100">
              Rekap Permohonan Administrasi
            </h2>
            <div className="mt-3 space-y-2 text-xs">
              {(['Menunggu', 'Diproses', 'Selesai', 'Ditolak'] as const).map(
                (st) => {
                  const count = filteredRequests.filter(
                    (r) => r.status === st
                  ).length;
                  return (
                    <div
                      key={st}
                      className="flex items-center justify-between py-1"
                    >
                      <span className="text-slate-600">{st}</span>
                      <strong className="text-[#0B1F3A] tabular-nums">
                        {count} berkas
                      </strong>
                    </div>
                  );
                }
              )}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <h2 className="text-base font-bold text-[#0B1F3A] pb-3 border-b border-slate-100">
              Rekap Pertanyaan & Pengaduan
            </h2>
            <div className="mt-3 space-y-2 text-xs">
              {(['Menunggu', 'Ditindaklanjuti', 'Selesai'] as const).map(
                (st) => {
                  const count = filteredComplaints.filter(
                    (c) => c.status === st
                  ).length;
                  return (
                    <div
                      key={st}
                      className="flex items-center justify-between py-1"
                    >
                      <span className="text-slate-600">{st}</span>
                      <strong className="text-[#0B1F3A] tabular-nums">
                        {count} utas
                      </strong>
                    </div>
                  );
                }
              )}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <h2 className="text-base font-bold text-[#0B1F3A] pb-3 border-b border-slate-100">
              Rekap Bantuan Sosial & BPJS
            </h2>
            <div className="mt-3 space-y-2 text-xs">
              <div className="flex items-center justify-between py-1">
                <span className="text-slate-600">Warga Penerima Bansos</span>
                <strong className="text-[#0B1F3A] tabular-nums">
                  {bansosRecipientCount} jiwa
                </strong>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-slate-600">Peserta BPJS Aktif</span>
                <strong className="text-[#0B1F3A] tabular-nums">
                  {bpjsActiveCount} jiwa
                </strong>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-slate-600">Belum Terdaftar BPJS</span>
                <strong className="text-red-700 tabular-nums">
                  {filteredResidents.length - bpjsActiveCount} jiwa
                </strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabel Rekap Penduduk per RT (Sampel RT 01-12) */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h2 className="text-base font-bold text-[#0B1F3A]">
            Tabel Rekapitulasi Wilayah RT (RT 01 – RT 12)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-2.5 px-4">Nomor RT</th>
                <th className="py-2.5 px-4 text-right">Jumlah Penduduk</th>
                <th className="py-2.5 px-4 text-right">Jumlah KK</th>
                <th className="py-2.5 px-4 text-right">Kegiatan RT</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {rtDistribution.map((row) => {
                const rtActs = filteredActivities.filter(
                  (a) => a.scope === 'RT' && a.rt === row.rt
                ).length;
                return (
                  <tr key={row.rt}>
                    <td className="py-2.5 px-4 font-semibold text-[#0B1F3A]">
                      RT {row.rt}
                    </td>
                    <td className="py-2.5 px-4 text-right tabular-nums">
                      {row.warga} jiwa
                    </td>
                    <td className="py-2.5 px-4 text-right tabular-nums">
                      {row.kk} KK
                    </td>
                    <td className="py-2.5 px-4 text-right tabular-nums">
                      {rtActs} kegiatan
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
