import React, { useMemo, useState } from 'react';
import {
  HandHeart,
  HeartPulse,
  Lock,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { useSiwarga } from '../context/SiwargaContext';
import { BansosRecord, BpjsStatus } from '../types/siwarga';
import {
  RT_LIST,
  RW_LIST,
  canViewSensitiveBansos,
  maskBpjsNumber,
} from '../utils/formatters';

interface BansosBpjsPageProps {
  mode: 'bansos' | 'bpjs';
}

export const BansosBpjsPage: React.FC<BansosBpjsPageProps> = ({ mode }) => {
  const {
    currentUser,
    residents,
    privacyMode,
    openResidentProfile,
    updateResident,
  } = useSiwarga();

  const [search, setSearch] = useState('');
  const [filterRw, setFilterRw] = useState('Semua');
  const [filterRt, setFilterRt] = useState('Semua');
  const [filterSub, setFilterSub] = useState('Semua');

  const [addBansosOpen, setAddBansosOpen] = useState(false);
  const [selectedResidentId, setSelectedResidentId] = useState(
    residents[0]?.id || ''
  );
  const [jenisBantuan, setJenisBantuan] =
    useState<BansosRecord['jenisBantuan']>('BPNT / Sembako');
  const [periode, setPeriode] = useState('Desember 2026');
  const [statusBansos, setStatusBansos] =
    useState<BansosRecord['status']>('Diterima');
  const [nominal, setNominal] = useState('Rp 600.000');

  const bansosRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list: {
      residentId: string;
      nama: string;
      alamat: string;
      rt: string;
      rw: string;
      record: BansosRecord;
    }[] = [];

    residents.forEach((r) => {
      if (filterRw !== 'Semua' && r.rw !== filterRw) return;
      if (filterRt !== 'Semua' && r.rt !== filterRt) return;
      r.bansosList.forEach((b) => {
        if (filterSub !== 'Semua' && b.jenisBantuan !== filterSub) return;
        if (
          q &&
          !r.namaLengkap.toLowerCase().includes(q) &&
          !r.alamat.toLowerCase().includes(q)
        ) {
          return;
        }
        list.push({
          residentId: r.id,
          nama: r.namaLengkap,
          alamat: r.alamat,
          rt: r.rt,
          rw: r.rw,
          record: b,
        });
      });
    });
    return list;
  }, [residents, search, filterRw, filterRt, filterSub]);

  const bpjsRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return residents.filter((r) => {
      if (filterRw !== 'Semua' && r.rw !== filterRw) return false;
      if (filterRt !== 'Semua' && r.rt !== filterRt) return false;
      if (filterSub !== 'Semua' && r.bpjsStatus !== filterSub) return false;
      if (
        q &&
        !r.namaLengkap.toLowerCase().includes(q) &&
        !r.alamat.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [residents, search, filterRw, filterRt, filterSub]);

  if (!currentUser) return null;

  const hasAccess = canViewSensitiveBansos(currentUser.role);

  // Pembatasan Akses Informasi Sensitif Bansos & BPJS (Ketentuan U)
  if (!hasAccess) {
    const scopedResidents = residents.filter((r) => {
      if (currentUser.role === 'Operator RW')
        return r.rw === currentUser.assignedRw;
      if (currentUser.role === 'Operator RT')
        return (
          r.rw === currentUser.assignedRw && r.rt === currentUser.assignedRt
        );
      return false;
    });
    const scopedBansosCount = scopedResidents.filter(
      (r) => r.bansosList.length > 0
    ).length;
    const scopedBpjsActiveCount = scopedResidents.filter(
      (r) => r.bpjsStatus !== 'Tidak Terdaftar'
    ).length;

    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-xl font-bold text-[#0B1F3A]">
            {mode === 'bansos'
              ? 'Data Penerima Bantuan Sosial'
              : 'Data Kepesertaan BPJS'}
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Perlindungan privasi data penerima bantuan sosial dan jaminan
            kesehatan warga
          </p>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 flex items-start gap-4">
          <div className="w-10 h-10 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-amber-950">
              Akses Rincian Individu Dibatasi
            </h2>
            <p className="text-sm text-amber-900 mt-1 leading-relaxed">
              Anda masuk sebagai <strong>{currentUser.role}</strong>. Untuk
              melindungi kerahasiaan data kesejahteraan sosial dan nomor kartu
              BPJS warga, daftar rincian individu hanya dapat dibuka oleh{' '}
              <strong>Admin Humas Kelurahan</strong> atau{' '}
              <strong>Petugas Kelurahan</strong>.
            </p>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg">
              <div className="bg-white border border-amber-200 rounded-lg p-3">
                <p className="text-xs text-slate-500">
                  Rekap Penerima Bansos Wilayah Anda
                </p>
                <p className="text-xl font-bold text-[#0B1F3A] mt-0.5 tabular-nums">
                  {scopedBansosCount} Warga
                </p>
              </div>
              <div className="bg-white border border-amber-200 rounded-lg p-3">
                <p className="text-xs text-slate-500">
                  Rekap Peserta BPJS Aktif Wilayah Anda
                </p>
                <p className="text-xl font-bold text-[#0B1F3A] mt-0.5 tabular-nums">
                  {scopedBpjsActiveCount} Warga
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const handleAddBansos = (e: React.FormEvent) => {
    e.preventDefault();
    const target = residents.find((r) => r.id === selectedResidentId);
    if (!target) return;
    const newRecord: BansosRecord = {
      id: `ban-${Date.now()}`,
      jenisBantuan,
      periode: periode.trim(),
      status: statusBansos,
      nominalAtauKeterangan: nominal.trim(),
    };
    updateResident(target.id, {
      bansosList: [newRecord, ...target.bansosList],
    });
    setAddBansosOpen(false);
  };

  if (mode === 'bansos') {
    const totalRecipients = new Set(bansosRows.map((x) => x.residentId)).size;
    const receivedCount = bansosRows.filter(
      (x) => x.record.status === 'Diterima'
    ).length;
    const processingCount = bansosRows.filter(
      (x) => x.record.status === 'Proses Penyaluran'
    ).length;

    return (
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#0B1F3A]">
              Data Penerima Bantuan Sosial
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Monitoring PKH, BPNT / Sembako, BLT Kelurahan, Bantuan Pendidikan,
              dan Bantuan Lansia
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAddBansosOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#0B1F3A] hover:bg-[#163E72] text-white text-sm font-semibold rounded-lg self-start sm:self-auto cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Penerima Bansos</span>
          </button>
        </div>

        {/* Rekapitulasi */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-gradient-to-br from-[#0B1F3A] to-[#1D4ED8] text-white rounded-xl p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs text-blue-100">Total Warga Penerima</p>
              <HandHeart className="w-4 h-4 text-blue-200" />
            </div>
            <p className="text-2xl font-bold mt-1 tabular-nums">
              {totalRecipients} Jiwa
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <p className="text-xs text-slate-500">Status Sudah Diterima</p>
            <p className="text-2xl font-bold text-emerald-700 mt-1 tabular-nums">
              {receivedCount} Penyaluran
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <p className="text-xs text-slate-500">Dalam Proses Penyaluran</p>
            <p className="text-2xl font-bold text-amber-700 mt-1 tabular-nums">
              {processingCount} Penyaluran
            </p>
          </div>
        </div>

        {/* Filter */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama penerima atau alamat..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <select
            value={filterSub}
            onChange={(e) => setFilterSub(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
          >
            <option value="Semua">Semua Jenis Bantuan</option>
            <option value="PKH">PKH</option>
            <option value="BPNT / Sembako">BPNT / Sembako</option>
            <option value="BLT Kelurahan">BLT Kelurahan</option>
            <option value="Bantuan Pendidikan">Bantuan Pendidikan</option>
            <option value="Bantuan Lansia">Bantuan Lansia</option>
          </select>
          <select
            value={filterRw}
            onChange={(e) => setFilterRw(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
          >
            <option value="Semua">Semua RW</option>
            {RW_LIST.map((r) => (
              <option key={r} value={r}>
                RW {r}
              </option>
            ))}
          </select>
          <select
            value={filterRt}
            onChange={(e) => setFilterRt(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
          >
            <option value="Semua">Semua RT</option>
            {RT_LIST.map((r) => (
              <option key={r} value={r}>
                RT {r}
              </option>
            ))}
          </select>
        </div>

        {/* Tabel Penerima Bansos */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Nama Penerima</th>
                  <th className="py-3 px-3">Alamat & RT/RW</th>
                  <th className="py-3 px-3">Jenis Bantuan</th>
                  <th className="py-3 px-3">Periode</th>
                  <th className="py-3 px-3">Keterangan / Nominal</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {bansosRows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-10 text-center text-sm text-slate-500"
                    >
                      Tidak ada data penerima bansos yang cocok.
                    </td>
                  </tr>
                ) : (
                  bansosRows.map((row) => (
                    <tr key={`${row.residentId}-${row.record.id}`}>
                      <td className="py-3 px-4 font-semibold">
                        <button
                          type="button"
                          onClick={() => openResidentProfile(row.residentId)}
                          className="text-[#0B1F3A] hover:text-blue-700 hover:underline text-left cursor-pointer"
                        >
                          {row.nama}
                        </button>
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-700">
                        <div>{row.alamat}</div>
                        <div className="font-semibold text-[#0B1F3A]">
                          RT {row.rt} / RW {row.rw}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-xs font-semibold text-[#0B1F3A]">
                        {row.record.jenisBantuan}
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-700">
                        {row.record.periode}
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-700">
                        {row.record.nominalAtauKeterangan}
                      </td>
                      <td className="py-3 px-4 text-xs font-semibold">
                        <span
                          className={
                            row.record.status === 'Diterima'
                              ? 'text-emerald-700'
                              : row.record.status === 'Proses Penyaluran'
                              ? 'text-amber-700'
                              : 'text-slate-600'
                          }
                        >
                          {row.record.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal Tambah Bansos */}
        {addBansosOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
            <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md shadow-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                <h2 className="text-base font-bold text-[#0B1F3A]">
                  Tambah Penerima Bantuan Sosial
                </h2>
                <button
                  type="button"
                  onClick={() => setAddBansosOpen(false)}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleAddBansos} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Pilih Warga
                  </label>
                  <select
                    value={selectedResidentId}
                    onChange={(e) => setSelectedResidentId(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                  >
                    {residents.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.namaLengkap} (RT {r.rt} / RW {r.rw})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Jenis Bantuan
                  </label>
                  <select
                    value={jenisBantuan}
                    onChange={(e) =>
                      setJenisBantuan(
                        e.target.value as BansosRecord['jenisBantuan']
                      )
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="PKH">PKH</option>
                    <option value="BPNT / Sembako">BPNT / Sembako</option>
                    <option value="BLT Kelurahan">BLT Kelurahan</option>
                    <option value="Bantuan Pendidikan">
                      Bantuan Pendidikan
                    </option>
                    <option value="Bantuan Lansia">Bantuan Lansia</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Periode Bantuan
                  </label>
                  <input
                    required
                    value={periode}
                    onChange={(e) => setPeriode(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nominal / Keterangan
                  </label>
                  <input
                    required
                    value={nominal}
                    onChange={(e) => setNominal(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Status Penyaluran
                  </label>
                  <select
                    value={statusBansos}
                    onChange={(e) =>
                      setStatusBansos(e.target.value as BansosRecord['status'])
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="Diterima">Diterima</option>
                    <option value="Proses Penyaluran">Proses Penyaluran</option>
                    <option value="Tidak Menerima">Tidak Menerima</option>
                  </select>
                </div>
                <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setAddBansosOpen(false)}
                    className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-sm font-semibold text-white bg-[#0B1F3A] rounded-lg cursor-pointer"
                  >
                    Simpan
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Mode: BPJS
  const pbiCount = residents.filter(
    (r) => r.bpjsStatus === 'Aktif - PBI'
  ).length;
  const mandiriCount = residents.filter(
    (r) => r.bpjsStatus === 'Aktif - Mandiri'
  ).length;
  const ppuCount = residents.filter(
    (r) => r.bpjsStatus === 'Aktif - PPU'
  ).length;
  const nonBpjsCount = residents.filter(
    (r) => r.bpjsStatus === 'Tidak Terdaftar'
  ).length;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-[#0B1F3A]">
          Data Kepesertaan BPJS Kesehatan Warga
        </h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Rekapitulasi kepesertaan PBI, Mandiri, PPU, serta warga yang belum
          terdaftar · Klik nama warga untuk melihat profil
        </p>
      </div>

      {/* Rekapitulasi BPJS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-gradient-to-br from-[#0B1F3A] to-[#1D4ED8] text-white rounded-xl p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-blue-100">Aktif - PBI (Subsidi)</p>
            <HeartPulse className="w-4 h-4 text-blue-200" />
          </div>
          <p className="text-2xl font-bold mt-1 tabular-nums">{pbiCount}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Aktif - Mandiri</p>
          <p className="text-2xl font-bold text-[#0B1F3A] mt-1 tabular-nums">
            {mandiriCount}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Aktif - PPU</p>
          <p className="text-2xl font-bold text-[#0B1F3A] mt-1 tabular-nums">
            {ppuCount}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Belum Terdaftar</p>
          <p className="text-2xl font-bold text-red-700 mt-1 tabular-nums">
            {nonBpjsCount}
          </p>
        </div>
      </div>

      {/* Filter BPJS */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama warga atau alamat..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg"
          />
        </div>
        <select
          value={filterSub}
          onChange={(e) => setFilterSub(e.target.value)}
          className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
        >
          <option value="Semua">Semua Status BPJS</option>
          <option value="Aktif - PBI">Aktif - PBI</option>
          <option value="Aktif - Mandiri">Aktif - Mandiri</option>
          <option value="Aktif - PPU">Aktif - PPU</option>
          <option value="Tidak Terdaftar">Tidak Terdaftar</option>
        </select>
        <select
          value={filterRw}
          onChange={(e) => setFilterRw(e.target.value)}
          className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
        >
          <option value="Semua">Semua RW</option>
          {RW_LIST.map((r) => (
            <option key={r} value={r}>
              RW {r}
            </option>
          ))}
        </select>
        <select
          value={filterRt}
          onChange={(e) => setFilterRt(e.target.value)}
          className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
        >
          <option value="Semua">Semua RT</option>
          {RT_LIST.map((r) => (
            <option key={r} value={r}>
              RT {r}
            </option>
          ))}
        </select>
      </div>

      {/* Tabel BPJS */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Nama Warga</th>
                <th className="py-3 px-3">Alamat & RT/RW</th>
                <th className="py-3 px-3">Nomor Kartu BPJS</th>
                <th className="py-3 px-4">Status Kepesertaan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {bpjsRows.map((res) => (
                <tr key={res.id} className="hover:bg-blue-50/30">
                  <td className="py-3 px-4 font-semibold">
                    <button
                      type="button"
                      onClick={() => openResidentProfile(res.id)}
                      className="text-[#0B1F3A] hover:text-blue-700 hover:underline text-left cursor-pointer"
                    >
                      {res.namaLengkap}
                    </button>
                  </td>
                  <td className="py-3 px-3 text-xs text-slate-700">
                    <div>{res.alamat}</div>
                    <div className="font-semibold text-[#0B1F3A]">
                      RT {res.rt} / RW {res.rw}
                    </div>
                  </td>
                  <td className="py-3 px-3 text-xs font-mono-data text-slate-700">
                    {maskBpjsNumber(
                      res.bpjsNomor,
                      currentUser.role,
                      privacyMode
                    )}
                  </td>
                  <td className="py-3 px-4 text-xs">
                    <select
                      value={res.bpjsStatus}
                      onChange={(e) =>
                        updateResident(res.id, {
                          bpjsStatus: e.target.value as BpjsStatus,
                        })
                      }
                      aria-label={`Ubah status BPJS ${res.namaLengkap}`}
                      className="px-2.5 py-1 border border-slate-200 rounded-lg text-xs font-semibold bg-white cursor-pointer"
                    >
                      <option value="Aktif - PBI">Aktif - PBI</option>
                      <option value="Aktif - Mandiri">Aktif - Mandiri</option>
                      <option value="Aktif - PPU">Aktif - PPU</option>
                      <option value="Tidak Terdaftar">Tidak Terdaftar</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
