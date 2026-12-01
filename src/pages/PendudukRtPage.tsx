import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  Home,
  Pencil,
  Plus,
  Search,
  Users,
} from 'lucide-react';
import { ResidentFormModal } from '../components/ResidentFormModal';
import { useSiwarga } from '../context/SiwargaContext';
import { Resident } from '../types/siwarga';
import {
  RT_LIST,
  canEditResidentData,
  formatTanggalID,
  maskNikOrKK,
} from '../utils/formatters';

export const PendudukRtPage: React.FC = () => {
  const {
    currentUser,
    residents,
    selectedRt,
    setSelectedRt,
    openResidentProfile,
    privacyMode,
  } = useSiwarga();

  const [filterRwInRt, setFilterRwInRt] = useState('Semua');
  const [searchInRt, setSearchInRt] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingResident, setEditingResident] = useState<Resident | null>(null);

  const rtStats = useMemo(() => {
    return RT_LIST.map((rt) => {
      const members = residents.filter((r) => r.rt === rt);
      const kkSet = new Set(members.map((m) => m.noKK));
      return {
        rt,
        totalPenduduk: members.length,
        totalKK: kkSet.size,
      };
    });
  }, [residents]);

  const rtResidents = useMemo(() => {
    if (!selectedRt) return [];
    return residents.filter((r) => r.rt === selectedRt);
  }, [residents, selectedRt]);

  const availableRwsInRt = useMemo(() => {
    return Array.from(new Set(rtResidents.map((r) => r.rw))).sort();
  }, [rtResidents]);

  const groupedByKK = useMemo(() => {
    const q = searchInRt.trim().toLowerCase();
    const filtered = rtResidents.filter((r) => {
      if (filterRwInRt !== 'Semua' && r.rw !== filterRwInRt) return false;
      if (
        q &&
        !r.namaLengkap.toLowerCase().includes(q) &&
        !r.noKK.toLowerCase().includes(q) &&
        !r.alamat.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    const groups: Record<string, Resident[]> = {};
    filtered.forEach((r) => {
      if (!groups[r.noKK]) groups[r.noKK] = [];
      groups[r.noKK].push(r);
    });

    return Object.entries(groups).map(([noKK, members]) => {
      const fullFamilyCount = rtResidents.filter(
        (x) => x.noKK === noKK
      ).length;
      const head =
        members.find((m) => m.hubunganKeluarga === 'Kepala Keluarga') ||
        members[0];
      return {
        noKK,
        alamat: head.alamat,
        rw: head.rw,
        fullFamilyCount,
        members,
      };
    });
  }, [rtResidents, filterRwInRt, searchInRt]);

  if (!currentUser) return null;

  const totalKkInRt = new Set(rtResidents.map((r) => r.noKK)).size;

  // Detail RT Terpilih
  if (selectedRt) {
    const canAdd = canEditResidentData(currentUser, {
      rw: currentUser.assignedRw || availableRwsInRt[0] || '01',
      rt: selectedRt,
    } as Resident);

    return (
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <button
              type="button"
              onClick={() => {
                setSelectedRt(null);
                setFilterRwInRt('Semua');
                setSearchInRt('');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-[#0B1F3A] mb-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Daftar RT 01–50</span>
            </button>
            <h1 className="text-xl font-bold text-[#0B1F3A]">
              Penduduk Wilayah RT {selectedRt}
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Seluruh warga terdaftar pada RT {selectedRt} lintas RW ·
              Dikelompokkan per Kartu Keluarga
            </p>
          </div>

          {canAdd && (
            <button
              type="button"
              onClick={() => {
                setEditingResident(null);
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#0B1F3A] hover:bg-[#163E72] text-white text-sm font-semibold rounded-lg self-start sm:self-auto cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Warga RT {selectedRt}</span>
            </button>
          )}
        </div>

        {/* Ringkasan RT */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-gradient-to-br from-[#0B1F3A] to-[#0284C7] text-white rounded-xl p-4">
            <p className="text-xs text-blue-100">
              Total Penduduk RT {selectedRt}
            </p>
            <p className="text-2xl font-bold mt-1 tabular-nums">
              {rtResidents.length} Jiwa
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <p className="text-xs text-slate-500">Total Kartu Keluarga (KK)</p>
            <p className="text-2xl font-bold text-[#0B1F3A] mt-1 tabular-nums">
              {totalKkInRt} KK
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <p className="text-xs text-slate-500">Tersebar di RW</p>
            <p className="text-2xl font-bold text-[#0B1F3A] mt-1 tabular-nums">
              {availableRwsInRt.length} RW
            </p>
          </div>
        </div>

        {/* Filter RW dalam RT */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchInRt}
              onChange={(e) => setSearchInRt(e.target.value)}
              placeholder={`Cari nama warga, nomor KK, atau alamat di RT ${selectedRt}...`}
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <select
            value={filterRwInRt}
            onChange={(e) => setFilterRwInRt(e.target.value)}
            aria-label="Filter RW di RT ini"
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white min-w-[160px]"
          >
            <option value="Semua">Semua RW di RT {selectedRt}</option>
            {availableRwsInRt.map((rw) => (
              <option key={rw} value={rw}>
                RW {rw}
              </option>
            ))}
          </select>
        </div>

        {/* Pengelompokan Berdasarkan Kartu Keluarga (KK) */}
        {groupedByKK.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
            Belum ada data warga yang sesuai filter di RT {selectedRt}.
          </div>
        ) : (
          <div className="space-y-4">
            {groupedByKK.map((kkGroup) => (
              <div
                key={kkGroup.noKK}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden"
              >
                <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-bold text-[#0B1F3A] font-mono-data">
                        No. KK:{' '}
                        {maskNikOrKK(kkGroup.noKK, currentUser.role, privacyMode)}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className="font-semibold text-blue-800">
                        RW {kkGroup.rw} / RT {selectedRt}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5 flex items-center gap-1.5">
                      <Home className="w-3.5 h-3.5 text-slate-400" />
                      <span>{kkGroup.alamat}</span>
                    </p>
                  </div>
                  <div className="text-xs font-semibold text-[#0B1F3A] tabular-nums">
                    Jumlah Anggota: {kkGroup.fullFamilyCount} Orang
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500">
                        <th className="py-2.5 px-5">Nama Warga</th>
                        <th className="py-2.5 px-3">Hubungan</th>
                        <th className="py-2.5 px-3">RW</th>
                        <th className="py-2.5 px-3">NIK</th>
                        <th className="py-2.5 px-3">TTL</th>
                        <th className="py-2.5 px-3">Status</th>
                        <th className="py-2.5 px-5 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {kkGroup.members.map((m) => (
                        <tr key={m.id} className="hover:bg-blue-50/30">
                          <td className="py-2.5 px-5 font-semibold">
                            <button
                              type="button"
                              onClick={() => openResidentProfile(m.id)}
                              className="text-[#0B1F3A] hover:text-blue-700 hover:underline text-left cursor-pointer"
                            >
                              {m.namaLengkap}
                            </button>
                          </td>
                          <td className="py-2.5 px-3 text-xs text-slate-700">
                            {m.hubunganKeluarga}
                          </td>
                          <td className="py-2.5 px-3 text-xs font-semibold text-slate-800 tabular-nums">
                            RW {m.rw}
                          </td>
                          <td className="py-2.5 px-3 text-xs font-mono-data text-slate-700">
                            {maskNikOrKK(m.nik, currentUser.role, privacyMode)}
                          </td>
                          <td className="py-2.5 px-3 text-xs text-slate-600">
                            {m.tempatLahir}, {formatTanggalID(m.tanggalLahir)}
                          </td>
                          <td className="py-2.5 px-3 text-xs text-slate-700">
                            {m.statusKependudukan}
                          </td>
                          <td className="py-2.5 px-5 text-right">
                            {canEditResidentData(currentUser, m) && (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingResident(m);
                                  setModalOpen(true);
                                }}
                                title="Edit Data"
                                className="p-1.5 rounded-lg text-slate-500 hover:text-[#0B1F3A] hover:bg-slate-100 cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        )}

        <ResidentFormModal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          editingResident={editingResident}
          defaultRw={availableRwsInRt[0] || '01'}
          defaultRt={selectedRt}
        />
      </div>
    );
  }

  // Halaman Awal: Grid Pilihan RT 01 - RT 50
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-[#0B1F3A]">
          Penduduk per RT (RT 01 – RT 50)
        </h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Fitur mandiri pemantauan warga per RT · Pilih kotak RT untuk melihat
          warga, filter RW, dan pengelompokan Kartu Keluarga
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 xl:grid-cols-10 gap-3">
        {rtStats.map((item) => (
          <button
            key={item.rt}
            type="button"
            onClick={() => {
              setSelectedRt(item.rt);
              setFilterRwInRt('Semua');
            }}
            className="group text-left bg-white border border-slate-200 hover:border-blue-600 hover:shadow-md rounded-xl p-3.5 transition-all cursor-pointer"
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-sm font-bold text-[#0B1F3A] group-hover:text-blue-700 tabular-nums">
                RT {item.rt}
              </span>
              <Building2 className="w-3.5 h-3.5 text-sky-600 shrink-0" />
            </div>
            <div className="mt-2.5 pt-2 border-t border-slate-100 space-y-1 text-[11px]">
              <div className="flex items-center justify-between text-slate-600">
                <span className="flex items-center gap-1">
                  <Users className="w-3 h-3" /> Jiwa
                </span>
                <strong className="text-[#0B1F3A] tabular-nums">
                  {item.totalPenduduk}
                </strong>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span className="flex items-center gap-1">
                  <Home className="w-3 h-3" /> KK
                </span>
                <strong className="text-[#0B1F3A] tabular-nums">
                  {item.totalKK}
                </strong>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
