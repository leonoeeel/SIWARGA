import React, { useMemo, useState } from 'react';
import {
  CalendarDays,
  Clock,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import { ActivityFormModal } from '../components/ActivityFormModal';
import { MonthlyCalendar } from '../components/MonthlyCalendar';
import { useSiwarga } from '../context/SiwargaContext';
import { ActivityItem } from '../types/siwarga';
import {
  TODAY_DATE,
  canDeleteRecords,
  formatTanggalID,
} from '../utils/formatters';

export const KegiatanHariIniPage: React.FC = () => {
  const { currentUser, activities, deleteActivity } = useSiwarga();
  const [selectedDate, setSelectedDate] = useState<string>(TODAY_DATE);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<ActivityItem | null>(
    null
  );

  const activitiesOnSelectedDate = useMemo(() => {
    return activities.filter((a) => a.tanggal === selectedDate);
  }, [activities, selectedDate]);

  if (!currentUser) return null;

  const canDelete = canDeleteRecords(currentUser.role);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0B1F3A]">
            Kalender & Kegiatan Hari Ini
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Monitoring agenda harian Kelurahan, RW, dan RT · Klik tanggal pada
            kalender untuk melihat agenda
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
          <span>Tambah Kegiatan</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Kalender Bulanan */}
        <div className="lg:col-span-5">
          <MonthlyCalendar
            activities={activities}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
          />
        </div>

        {/* Rincian Kegiatan pada Tanggal Terpilih */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-base font-bold text-[#0B1F3A]">
                  Agenda Tanggal {formatTanggalID(selectedDate)}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {selectedDate === TODAY_DATE
                    ? 'Jadwal kegiatan hari ini'
                    : 'Jadwal kegiatan pada tanggal terpilih'}{' '}
                  · {activitiesOnSelectedDate.length} kegiatan
                </p>
              </div>
              <CalendarDays className="w-5 h-5 text-blue-700 shrink-0" />
            </div>

            {activitiesOnSelectedDate.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-sm text-slate-500">
                  Tidak ada kegiatan terjadwal pada tanggal{' '}
                  {formatTanggalID(selectedDate)}.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setEditingActivity(null);
                    setModalOpen(true);
                  }}
                  className="mt-3 px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] rounded-lg cursor-pointer"
                >
                  Tambah Kegiatan di Tanggal Ini
                </button>
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                {activitiesOnSelectedDate.map((act) => (
                  <div
                    key={act.id}
                    className="border border-slate-200 rounded-xl p-4 hover:border-blue-300 transition-colors"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-blue-800">
                          Tingkat {act.scope}
                          {act.rw ? ` · RW ${act.rw}` : ''}
                          {act.rt ? ` / RT ${act.rt}` : ''} · Status:{' '}
                          {act.status}
                        </p>
                        <h3 className="text-base font-bold text-[#0B1F3A] mt-1">
                          {act.nama}
                        </h3>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingActivity(act);
                            setModalOpen(true);
                          }}
                          title="Edit Kegiatan"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-[#0B1F3A] hover:bg-slate-100 cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => deleteActivity(act.id)}
                            title="Hapus Kegiatan"
                            className="p-1.5 rounded-lg text-slate-500 hover:text-red-700 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    <p className="text-sm text-slate-700 mt-2 leading-relaxed">
                      {act.deskripsi}
                    </p>

                    <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{act.waktu}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{act.lokasi}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>Penyelenggara: {act.penyelenggara}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <UserCheck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>PJ: {act.penanggungJawab}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <ActivityFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        editingActivity={editingActivity}
        defaultScope="Kelurahan"
        defaultDate={selectedDate}
      />
    </div>
  );
};
