import React, { useMemo, useState } from 'react';
import { Eye, FileText, Plus, Search, X } from 'lucide-react';
import { useSiwarga } from '../context/SiwargaContext';
import { DocumentType, RequestStatus, ServiceRequest } from '../types/siwarga';
import {
  RT_LIST,
  RW_LIST,
  TODAY_DATE,
  formatTanggalID,
  maskNikOrKK,
} from '../utils/formatters';

const DOC_TYPES: DocumentType[] = [
  'KTP',
  'Kartu Keluarga',
  'SKTM',
  'Surat Domisili',
  'Surat Pengantar',
  'Surat Keterangan Usaha',
  'Dokumen Lainnya',
];

const STATUS_LIST: RequestStatus[] = [
  'Menunggu',
  'Diproses',
  'Selesai',
  'Ditolak',
];

export const PermohonanPage: React.FC = () => {
  const {
    currentUser,
    residents,
    requests,
    privacyMode,
    openResidentProfile,
    addServiceRequest,
    updateRequestStatus,
  } = useSiwarga();

  const [search, setSearch] = useState('');
  const [filterDoc, setFilterDoc] = useState('Semua');
  const [filterStatus, setFilterStatus] = useState('Semua');
  const [filterRw, setFilterRw] = useState('Semua');
  const [filterRt, setFilterRt] = useState('Semua');
  const [filterDate, setFilterDate] = useState('');

  const [detailReq, setDetailReq] = useState<ServiceRequest | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);

  // Form Tambah Permohonan
  const [newResidentId, setNewResidentId] = useState(residents[0]?.id || '');
  const [newDocType, setNewDocType] = useState<DocumentType>('Surat Pengantar');
  const [newKeperluan, setNewKeperluan] = useState('');
  const [newCatatan, setNewCatatan] = useState('');

  const enrichedRequests = useMemo(() => {
    const q = search.trim().toLowerCase();
    return requests
      .map((req) => ({
        req,
        resident: residents.find((r) => r.id === req.residentId),
      }))
      .filter(({ req, resident }) => {
        if (!resident) return false;
        if (filterDoc !== 'Semua' && req.jenisDokumen !== filterDoc)
          return false;
        if (filterStatus !== 'Semua' && req.status !== filterStatus)
          return false;
        if (filterRw !== 'Semua' && resident.rw !== filterRw) return false;
        if (filterRt !== 'Semua' && resident.rt !== filterRt) return false;
        if (filterDate && req.tanggalPengajuan !== filterDate) return false;
        if (q) {
          const matchName = resident.namaLengkap.toLowerCase().includes(q);
          const matchNik = resident.nik.toLowerCase().includes(q);
          const matchNeed = req.keperluan.toLowerCase().includes(q);
          if (!matchName && !matchNik && !matchNeed) return false;
        }
        return true;
      })
      .sort((a, b) =>
        b.req.tanggalPengajuan.localeCompare(a.req.tanggalPengajuan)
      );
  }, [
    requests,
    residents,
    search,
    filterDoc,
    filterStatus,
    filterRw,
    filterRt,
    filterDate,
  ]);

  if (!currentUser) return null;

  const handleCreateRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newResidentId || !newKeperluan.trim()) return;
    addServiceRequest({
      residentId: newResidentId,
      jenisDokumen: newDocType,
      keperluan: newKeperluan.trim(),
      tanggalPengajuan: TODAY_DATE,
      petugasPenanganan: currentUser.nama,
      status: 'Menunggu',
      catatan: newCatatan.trim() || undefined,
    });
    setNewKeperluan('');
    setNewCatatan('');
    setAddModalOpen(false);
  };

  const detailResident = detailReq
    ? residents.find((r) => r.id === detailReq.residentId)
    : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0B1F3A]">
            Permohonan Administrasi Warga
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Pantau pengajuan KTP, KK, SKTM, Surat Domisili, Pengantar, dan
            Keterangan Usaha · Klik nama pemohon untuk detail identitas
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAddModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#0B1F3A] hover:bg-[#163E72] text-white text-sm font-semibold rounded-lg self-start sm:self-auto cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Catat Permohonan Baru</span>
        </button>
      </div>

      {/* Ringkasan Status */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {STATUS_LIST.map((st) => {
          const count = requests.filter((r) => r.status === st).length;
          return (
            <button
              key={st}
              type="button"
              onClick={() =>
                setFilterStatus(filterStatus === st ? 'Semua' : st)
              }
              className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                filterStatus === st
                  ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                  : 'bg-white text-slate-800 border-slate-200 hover:border-blue-400'
              }`}
            >
              <p
                className={`text-xs ${
                  filterStatus === st ? 'text-blue-200' : 'text-slate-500'
                }`}
              >
                Status {st}
              </p>
              <p className="text-2xl font-bold mt-1 tabular-nums">{count}</p>
            </button>
          );
        })}
      </div>

      {/* Filter Multi-Kriteria */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari pemohon, NIK, atau keperluan..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>

          <select
            value={filterDoc}
            onChange={(e) => setFilterDoc(e.target.value)}
            aria-label="Filter Jenis Dokumen"
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
          >
            <option value="Semua">Semua Jenis Dokumen</option>
            {DOC_TYPES.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            aria-label="Filter Status"
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
          >
            <option value="Semua">Semua Status</option>
            {STATUS_LIST.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={filterRw}
            onChange={(e) => setFilterRw(e.target.value)}
            aria-label="Filter RW"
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
            aria-label="Filter RT"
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

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-slate-600">Filter Tanggal Pengajuan:</span>
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="px-2.5 py-1 border border-slate-200 rounded-lg text-xs"
            />
          </div>
          {(search ||
            filterDoc !== 'Semua' ||
            filterStatus !== 'Semua' ||
            filterRw !== 'Semua' ||
            filterRt !== 'Semua' ||
            filterDate) && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setFilterDoc('Semua');
                setFilterStatus('Semua');
                setFilterRw('Semua');
                setFilterRt('Semua');
                setFilterDate('');
              }}
              className="text-blue-700 font-semibold hover:underline cursor-pointer"
            >
              Reset Semua Filter
            </button>
          )}
        </div>
      </div>

      {/* Tabel Permohonan */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Nama Pemohon</th>
                <th className="py-3 px-3">NIK & No. KK</th>
                <th className="py-3 px-3">Alamat & RT/RW</th>
                <th className="py-3 px-3">Jenis & Keperluan</th>
                <th className="py-3 px-3">Tgl Pengajuan</th>
                <th className="py-3 px-3">Petugas</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-4 text-right">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {enrichedRequests.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="py-10 px-4 text-center text-sm text-slate-500"
                  >
                    Tidak ada permohonan warga yang cocok dengan filter.
                  </td>
                </tr>
              ) : (
                enrichedRequests.map(({ req, resident }) => {
                  if (!resident) return null;
                  return (
                    <tr key={req.id} className="hover:bg-blue-50/30">
                      <td className="py-3 px-4 font-semibold whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setDetailReq(req)}
                          className="text-[#0B1F3A] hover:text-blue-700 hover:underline text-left cursor-pointer"
                        >
                          {resident.namaLengkap}
                        </button>
                      </td>
                      <td className="py-3 px-3 text-xs font-mono-data text-slate-700 whitespace-nowrap">
                        <div>
                          NIK:{' '}
                          {maskNikOrKK(
                            resident.nik,
                            currentUser.role,
                            privacyMode
                          )}
                        </div>
                        <div className="text-slate-500">
                          KK:{' '}
                          {maskNikOrKK(
                            resident.noKK,
                            currentUser.role,
                            privacyMode
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-700">
                        <div className="max-w-[180px] truncate">
                          {resident.alamat}
                        </div>
                        <div className="font-semibold text-[#0B1F3A]">
                          RT {resident.rt} / RW {resident.rw}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-xs">
                        <p className="font-semibold text-[#0B1F3A]">
                          {req.jenisDokumen}
                        </p>
                        <p className="text-slate-600 max-w-[220px] line-clamp-2 mt-0.5">
                          {req.keperluan}
                        </p>
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-700 whitespace-nowrap tabular-nums">
                        {formatTanggalID(req.tanggalPengajuan)}
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-700 whitespace-nowrap">
                        {req.petugasPenanganan}
                      </td>
                      <td className="py-3 px-3 text-xs whitespace-nowrap">
                        <select
                          value={req.status}
                          onChange={(e) =>
                            updateRequestStatus(
                              req.id,
                              e.target.value as RequestStatus
                            )
                          }
                          aria-label={`Ubah status permohonan ${resident.namaLengkap}`}
                          className={`px-2 py-1 rounded-lg border text-xs font-semibold bg-white cursor-pointer ${
                            req.status === 'Selesai'
                              ? 'border-emerald-300 text-emerald-800'
                              : req.status === 'Diproses'
                              ? 'border-blue-300 text-blue-800'
                              : req.status === 'Ditolak'
                              ? 'border-red-300 text-red-800'
                              : 'border-amber-300 text-amber-800'
                          }`}
                        >
                          {STATUS_LIST.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setDetailReq(req)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#0B1F3A] bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Detail</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Detail Permohonan & Identitas Pemohon */}
      {detailReq && detailResident && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-xl shadow-xl overflow-hidden">
            <div className="px-6 py-4 bg-[#0B1F3A] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-sky-300" />
                <div>
                  <h2 className="text-base font-bold">
                    Detail Permohonan Warga
                  </h2>
                  <p className="text-xs text-blue-200">
                    {detailReq.jenisDokumen} · Status: {detailReq.status}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDetailReq(null)}
                className="p-1.5 rounded-lg text-blue-100 hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-sm">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs text-slate-500">Identitas Pemohon</p>
                    <p className="text-base font-bold text-[#0B1F3A]">
                      {detailResident.namaLengkap}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setDetailReq(null);
                      openResidentProfile(detailResident.id);
                    }}
                    className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
                  >
                    Buka Profil Warga
                  </button>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-slate-600">
                  <div>
                    NIK:{' '}
                    <span className="font-mono-data text-slate-900">
                      {maskNikOrKK(
                        detailResident.nik,
                        currentUser.role,
                        privacyMode
                      )}
                    </span>
                  </div>
                  <div>
                    No. KK:{' '}
                    <span className="font-mono-data text-slate-900">
                      {maskNikOrKK(
                        detailResident.noKK,
                        currentUser.role,
                        privacyMode
                      )}
                    </span>
                  </div>
                  <div className="col-span-2">
                    Alamat: {detailResident.alamat}, RT {detailResident.rt} / RW{' '}
                    {detailResident.rw}
                  </div>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-slate-500">Jenis Dokumen:</span>{' '}
                  <strong className="text-slate-900">
                    {detailReq.jenisDokumen}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500">Tanggal Pengajuan:</span>{' '}
                  <strong className="text-slate-900">
                    {formatTanggalID(detailReq.tanggalPengajuan)}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500">Petugas Penanganan:</span>{' '}
                  <strong className="text-slate-900">
                    {detailReq.petugasPenanganan}
                  </strong>
                </div>
                <div>
                  <p className="text-slate-500">Uraian Keperluan:</p>
                  <p className="text-sm text-slate-800 mt-1">
                    {detailReq.keperluan}
                  </p>
                </div>
                {detailReq.catatan && (
                  <div className="p-3 rounded-lg bg-blue-50 text-blue-900">
                    <strong>Catatan Petugas:</strong> {detailReq.catatan}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Tambah Permohonan Baru */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0B1F3A]">
                Catat Permohonan Administrasi Baru
              </h2>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateRequest} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Pilih Warga Pemohon *
                </label>
                <select
                  required
                  value={newResidentId}
                  onChange={(e) => setNewResidentId(e.target.value)}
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
                  Jenis Permohonan Dokumen *
                </label>
                <select
                  value={newDocType}
                  onChange={(e) =>
                    setNewDocType(e.target.value as DocumentType)
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                >
                  {DOC_TYPES.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Keperluan Permohonan *
                </label>
                <textarea
                  required
                  rows={3}
                  value={newKeperluan}
                  onChange={(e) => setNewKeperluan(e.target.value)}
                  placeholder="Contoh: Pengurusan surat pengantar pindah domisili..."
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Catatan Awal (Opsional)
                </label>
                <input
                  value={newCatatan}
                  onChange={(e) => setNewCatatan(e.target.value)}
                  placeholder="Kelengkapan berkas RT/RW..."
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#163E72] rounded-lg cursor-pointer"
                >
                  Simpan Permohonan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
