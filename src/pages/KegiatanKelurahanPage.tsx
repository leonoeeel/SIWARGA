import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  Pencil,
  Plus,
  Search,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import { ActivityFormModal } from '../components/ActivityFormModal';
import { useSiwarga } from '../context/SiwargaContext';
import { ActivityItem } from '../types/siwarga';
import { canDeleteRecords, formatTanggalID } from '../utils/formatters';

export const KegiatanKelurahanPage: React.FC = () => {
  const { currentUser, activities, deleteActivity } = useSiwarga();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<ActivityItem | null>(
    null
  );

  const kelurahanActivities = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activities
      .filter((a) => a.scope === 'Kelurahan')
      .filter((a) => {
        if (statusFilter !== 'Semua' && a.status !== statusFilter)
          return false;
        if (
          q &&
          !a.nama.toLowerCase().includes(q) &&
          !a.lokasi.toLowerCase().includes(q) &&
          !a.penanggungJawab.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => b.tanggal.localeCompare(a.tanggal));
  }, [activities, search, statusFilter]);

  if (!currentUser) return null;
  const canDelete = canDeleteRecords(currentUser.role);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0B1F3A]">
            Kegiatan Tingkat Kelurahan
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Daftar seluruh agenda, dokumentasi, panitia, dan peserta kegiatan
            resmi Kelurahan Sukamaju
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingActivity(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#0B1F3A] hover:bg-[#163E72] text-white text-sm font-semibold rounded-lg self-start sm:self-auto cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Kegiatan Kelurahan</span>
        </button>
      </div>

      {/* Pencarian & Filter */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama kegiatan, lokasi, atau penanggung jawab..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
        >
          <option value="Semua">Semua Status</option>
          <option value="Terjadwal">Terjadwal</option>
          <option value="Berlangsung">Berlangsung</option>
          <option value="Selesai">Selesai</option>
          <option value="Dibatalkan">Dibatalkan</option>
        </select>
      </div>

      {/* Daftar Kartu Kegiatan */}
      {kelurahanActivities.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
          Tidak ada kegiatan kelurahan yang sesuai pencarian.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {kelurahanActivities.map((act) => (
            <article
              key={act.id}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
            >
              <div className="aspect-video bg-gradient-to-br from-[#0B1F3A] to-[#1D4ED8] relative overflow-hidden">
                {act.fotoUrl ? (
                  <img
                    src={act.fotoUrl}
                    alt={act.nama}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white/80 text-sm font-semibold">
                    Dokumentasi Kegiatan Kelurahan
                  </div>
                )}
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-blue-800">
                      {act.status}
                    </span>
                    <span className="tabular-nums">
                      {formatTanggalID(act.tanggal)}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-[#0B1F3A] mt-1">
                    {act.nama}
                  </h2>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    {act.deskripsi}
                  </p>

                  <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>
                        {formatTanggalID(act.tanggal)} ·{' '}
                        <Clock className="w-3.5 h-3.5 inline text-slate-400 ml-1 mr-1" />
                        {act.waktu}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{act.lokasi}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <UserCheck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>
                        PJ: <strong className="text-slate-800">{act.penanggungJawab}</strong> · Panitia: {act.panitia}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="tabular-nums">
                        Jumlah Peserta: {act.jumlahPeserta} Orang
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingActivity(act);
                      setModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => deleteActivity(act.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus</span>
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <ActivityFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        editingActivity={editingActivity}
        defaultScope="Kelurahan"
      />
    </div>
  );
};
