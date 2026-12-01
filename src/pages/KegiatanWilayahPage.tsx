import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  Clock,
  Home,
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
  RT_LIST,
  RW_LIST,
  TODAY_DATE,
  canDeleteRecords,
  formatTanggalID,
} from '../utils/formatters';

interface KegiatanWilayahPageProps {
  mode: 'RW' | 'RT';
}

export const KegiatanWilayahPage: React.FC<KegiatanWilayahPageProps> = ({
  mode,
}) => {
  const { currentUser, activities, deleteActivity } = useSiwarga();
  const [selectedUnit, setSelectedUnit] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(TODAY_DATE);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<ActivityItem | null>(
    null
  );

  const unitList = mode === 'RW' ? RW_LIST : RT_LIST;

  const scopedActivities = useMemo(() => {
    return activities.filter((a) => a.scope === mode);
  }, [activities, mode]);

  const unitActivities = useMemo(() => {
    if (!selectedUnit) return [];
    return scopedActivities.filter((a) =>
      mode === 'RW' ? a.rw === selectedUnit : a.rt === selectedUnit
    );
  }, [scopedActivities, selectedUnit, mode]);

  const activitiesOnDate = useMemo(() => {
    return unitActivities.filter((a) => a.tanggal === selectedDate);
  }, [unitActivities, selectedDate]);

  if (!currentUser) return null;
  const canDelete = canDeleteRecords(currentUser.role);

  if (selectedUnit) {
    return (
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <button
              type="button"
              onClick={() => setSelectedUnit(null)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-[#0B1F3A] mb-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>
                Kembali ke Daftar {mode} ({mode === 'RW' ? '01–35' : '01–50'})
              </span>
            </button>
            <h1 className="text-xl font-bold text-[#0B1F3A]">
              Monitoring Kegiatan {mode} {selectedUnit}
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Klik tanggal pada kalender untuk melihat rincian kegiatan {mode}{' '}
              {selectedUnit}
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
            <span>
              Tambah Kegiatan {mode} {selectedUnit}
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 space-y-4">
            <MonthlyCalendar
              activities={unitActivities}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
            />

            {/* Daftar Ringkas Semua Kegiatan Wilayah Ini */}
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <h3 className="text-sm font-bold text-[#0B1F3A] mb-2">
                Semua Agenda {mode} {selectedUnit} ({unitActivities.length})
              </h3>
              {unitActivities.length === 0 ? (
                <p className="text-xs text-slate-500 py-2">
                  Belum ada kegiatan tercatat untuk {mode} {selectedUnit}.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {unitActivities.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => setSelectedDate(a.tanggal)}
                      className={`w-full text-left py-2.5 px-2 rounded-lg hover:bg-blue-50/40 transition-colors cursor-pointer ${
                        a.tanggal === selectedDate ? 'bg-blue-50/60' : ''
                      }`}
                    >
                      <p className="text-[11px] font-semibold text-blue-800 tabular-nums">
                        {formatTanggalID(a.tanggal)} · {a.status}
                      </p>
                      <p className="text-xs font-semibold text-slate-900 mt-0.5">
                        {a.nama}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-base font-bold text-[#0B1F3A]">
                  Rincian Kegiatan Tanggal {formatTanggalID(selectedDate)}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {mode} {selectedUnit} · {activitiesOnDate.length} kegiatan
                </p>
              </div>
              <CalendarDays className="w-5 h-5 text-blue-700" />
            </div>

            {activitiesOnDate.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-sm text-slate-500">
                  Tidak ada agenda kegiatan {mode} {selectedUnit} pada tanggal{' '}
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
                  Jadwalkan Kegiatan
                </button>
              </div>
            ) : (
              <div className="mt-4 space-y-5">
                {activitiesOnDate.map((act) => (
                  <div
                    key={act.id}
                    className="border border-slate-200 rounded-xl overflow-hidden"
                  >
                    {act.fotoUrl && (
                      <div className="aspect-video bg-slate-100 overflow-hidden">
                        <img
                          src={act.fotoUrl}
                          alt={act.nama}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    <div className="p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-xs font-semibold text-blue-800">
                            Status: {act.status}
                          </span>
                          <h3 className="text-base font-bold text-[#0B1F3A] mt-0.5">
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
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>{act.waktu}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          <span>{act.lokasi}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                          <span>PJ: {act.penanggungJawab}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-slate-400" />
                          <span>Panitia: {act.panitia || '-'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <ActivityFormModal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          editingActivity={editingActivity}
          defaultScope={mode}
          defaultDate={selectedDate}
          defaultRw={mode === 'RW' ? selectedUnit : '01'}
          defaultRt={mode === 'RT' ? selectedUnit : '01'}
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-[#0B1F3A]">
          Monitoring Kegiatan {mode} ({mode === 'RW' ? 'RW 01 – RW 35' : 'RT 01 – RT 50'})
        </h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Pilih kotak {mode} untuk membuka kalender kegiatan bulanan, dokumentasi,
          dan pengelolaan jadwal tingkat {mode}
        </p>
      </div>

      <div
        className={`grid gap-3 ${
          mode === 'RW'
            ? 'grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7'
            : 'grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-8 xl:grid-cols-10'
        }`}
      >
        {unitList.map((unit) => {
          const count = scopedActivities.filter((a) =>
            mode === 'RW' ? a.rw === unit : a.rt === unit
          ).length;
          return (
            <button
              key={unit}
              type="button"
              onClick={() => {
                setSelectedUnit(unit);
                const firstEvent = scopedActivities.find((a) =>
                  mode === 'RW' ? a.rw === unit : a.rt === unit
                );
                setSelectedDate(firstEvent ? firstEvent.tanggal : TODAY_DATE);
              }}
              className="group text-left bg-white border border-slate-200 hover:border-blue-600 hover:shadow-md rounded-xl p-3.5 transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-sm font-bold text-[#0B1F3A] group-hover:text-blue-700 tabular-nums">
                  {mode} {unit}
                </span>
                {mode === 'RW' ? (
                  <Building2 className="w-4 h-4 text-blue-600/80 shrink-0" />
                ) : (
                  <Home className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                )}
              </div>
              <p className="text-xs text-slate-500 mt-2 tabular-nums">
                <strong className="text-[#0B1F3A]">{count}</strong> kegiatan
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
};
