import React, { useMemo, useState } from 'react';
import {
  Eye,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import { ResidentFormModal } from '../components/ResidentFormModal';
import { useSiwarga } from '../context/SiwargaContext';
import { Resident } from '../types/siwarga';
import {
  RT_LIST,
  RW_LIST,
  canDeleteRecords,
  canEditResidentData,
  formatTanggalID,
  maskNikOrKK,
} from '../utils/formatters';

export const PendudukSemuaPage: React.FC = () => {
  const {
    currentUser,
    residents,
    privacyMode,
    openResidentProfile,
    deleteResident,
  } = useSiwarga();

  const [search, setSearch] = useState('');
  const [filterRw, setFilterRw] = useState(
    currentUser?.role === 'Operator RW' || currentUser?.role === 'Operator RT'
      ? currentUser.assignedRw || 'Semua'
      : 'Semua'
  );
  const [filterRt, setFilterRt] = useState(
    currentUser?.role === 'Operator RT'
      ? currentUser.assignedRt || 'Semua'
      : 'Semua'
  );
  const [filterGender, setFilterGender] = useState('Semua');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingResident, setEditingResident] = useState<Resident | null>(null);

  const filteredResidents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return residents.filter((r) => {
      if (filterRw !== 'Semua' && r.rw !== filterRw) return false;
      if (filterRt !== 'Semua' && r.rt !== filterRt) return false;
      if (filterGender !== 'Semua' && r.jenisKelamin !== filterGender)
        return false;
      if (q) {
        const matchName = r.namaLengkap.toLowerCase().includes(q);
        const matchNik = r.nik.toLowerCase().includes(q);
        if (!matchName && !matchNik) return false;
      }
      return true;
    });
  }, [residents, search, filterRw, filterRt, filterGender]);

  if (!currentUser) return null;

  const canAdd = canEditResidentData(currentUser);
  const canDelete = canDeleteRecords(currentUser.role);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0B1F3A]">
            Data Penduduk Keseluruhan
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Database terpadu seluruh warga Kelurahan Sukamaju · Klik nama warga
            untuk membuka profil lengkap
          </p>
        </div>

        {canAdd && (
          <button
            type="button"
            onClick={() => {
              setEditingResident(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#0B1F3A] hover:bg-[#163E72] text-white text-sm font-semibold rounded-lg transition-colors self-start sm:self-auto cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Data Penduduk</span>
          </button>
        )}
      </div>

      {/* Filter & Pencarian */}
      <div className="bg-white border border-slate-200 rounded-xl p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama lengkap atau NIK..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <select
            value={filterRw}
            onChange={(e) => setFilterRw(e.target.value)}
            aria-label="Filter RW"
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
          >
            <option value="Semua">Semua RW (01–35)</option>
            {RW_LIST.map((rw) => (
              <option key={rw} value={rw}>
                RW {rw}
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
            {RT_LIST.map((rt) => (
              <option key={rt} value={rt}>
                RT {rt}
              </option>
            ))}
          </select>

          <select
            value={filterGender}
            onChange={(e) => setFilterGender(e.target.value)}
            aria-label="Filter Jenis Kelamin"
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
          >
            <option value="Semua">Semua Jenis Kelamin</option>
            <option value="Laki-laki">Laki-laki</option>
            <option value="Perempuan">Perempuan</option>
          </select>
        </div>

        <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-700" />
            <span>
              Menampilkan{' '}
              <strong className="text-[#0B1F3A] tabular-nums">
                {filteredResidents.length}
              </strong>{' '}
              dari{' '}
              <strong className="tabular-nums">{residents.length}</strong> data
              penduduk
            </span>
          </div>
          {(search ||
            filterRw !== 'Semua' ||
            filterRt !== 'Semua' ||
            filterGender !== 'Semua') && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setFilterRw('Semua');
                setFilterRt('Semua');
                setFilterGender('Semua');
              }}
              className="text-blue-700 hover:underline font-medium cursor-pointer"
            >
              Reset Filter
            </button>
          )}
        </div>
      </div>

      {/* Tabel Data Penduduk */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4 whitespace-nowrap">Nama Lengkap</th>
                <th className="py-3 px-3 whitespace-nowrap">NIK</th>
                <th className="py-3 px-3 whitespace-nowrap">Nomor KK</th>
                <th className="py-3 px-3 whitespace-nowrap">L/P</th>
                <th className="py-3 px-3 whitespace-nowrap">
                  Tempat, Tgl Lahir
                </th>
                <th className="py-3 px-3 whitespace-nowrap">Pekerjaan</th>
                <th className="py-3 px-3 whitespace-nowrap">Alamat</th>
                <th className="py-3 px-3 whitespace-nowrap text-center">
                  RT / RW
                </th>
                <th className="py-3 px-3 whitespace-nowrap">Status</th>
                <th className="py-3 px-4 whitespace-nowrap text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredResidents.length === 0 ? (
                <tr>
                  <td
                    colSpan={10}
                    className="py-10 px-4 text-center text-sm text-slate-500"
                  >
                    Tidak ada data penduduk yang cocok dengan kriteria pencarian.
                  </td>
                </tr>
              ) : (
                filteredResidents.map((res) => {
                  const editable = canEditResidentData(currentUser, res);
                  return (
                    <tr
                      key={res.id}
                      className="hover:bg-blue-50/30 transition-colors"
                    >
                      <td className="py-3 px-4 font-semibold whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openResidentProfile(res.id)}
                          className="text-[#0B1F3A] hover:text-blue-700 hover:underline text-left cursor-pointer"
                        >
                          {res.namaLengkap}
                        </button>
                      </td>
                      <td className="py-3 px-3 font-mono-data text-xs text-slate-700 whitespace-nowrap">
                        {maskNikOrKK(res.nik, currentUser.role, privacyMode)}
                      </td>
                      <td className="py-3 px-3 font-mono-data text-xs text-slate-700 whitespace-nowrap">
                        {maskNikOrKK(res.noKK, currentUser.role, privacyMode)}
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-700 whitespace-nowrap">
                        {res.jenisKelamin === 'Laki-laki' ? 'L' : 'P'}
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-700 whitespace-nowrap">
                        {res.tempatLahir}, {formatTanggalID(res.tanggalLahir)}
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-700 whitespace-nowrap">
                        {res.pekerjaan}
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-700 max-w-[200px] truncate">
                        {res.alamat}
                      </td>
                      <td className="py-3 px-3 text-xs font-semibold text-slate-800 text-center whitespace-nowrap tabular-nums">
                        RT {res.rt} / RW {res.rw}
                      </td>
                      <td className="py-3 px-3 text-xs whitespace-nowrap">
                        <span
                          className={`font-medium ${
                            res.statusKependudukan === 'Tetap'
                              ? 'text-emerald-700'
                              : res.statusKependudukan === 'Kontrak / Pendatang'
                              ? 'text-blue-700'
                              : 'text-amber-700'
                          }`}
                        >
                          {res.statusKependudukan}
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openResidentProfile(res.id)}
                            title="Lihat Detail Profil"
                            className="p-1.5 rounded-lg text-slate-600 hover:text-blue-700 hover:bg-blue-50 cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {editable && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingResident(res);
                                setModalOpen(true);
                              }}
                              title="Edit Data Warga"
                              className="p-1.5 rounded-lg text-slate-600 hover:text-[#0B1F3A] hover:bg-slate-100 cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                          )}
                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => deleteResident(res.id)}
                              title="Hapus Data Warga"
                              className="p-1.5 rounded-lg text-slate-500 hover:text-red-700 hover:bg-red-50 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ResidentFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        editingResident={editingResident}
      />
    </div>
  );
};
