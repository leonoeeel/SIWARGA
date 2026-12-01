import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useSiwarga } from '../context/SiwargaContext';
import {
  ActivityItem,
  ActivityScope,
  ActivityStatus,
} from '../types/siwarga';
import { RT_LIST, RW_LIST, TODAY_DATE } from '../utils/formatters';

interface ActivityFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingActivity?: ActivityItem | null;
  defaultScope: ActivityScope;
  defaultDate?: string;
  defaultRw?: string;
  defaultRt?: string;
}

const PHOTO_PRESETS = [
  {
    label: 'Kerja Bakti / Lingkungan',
    url: '/src/assets/images/kegiatan_kerja_bakti_1796114217632.jpg',
  },
  {
    label: 'Posyandu & Kesehatan',
    url: '/src/assets/images/kegiatan_posyandu_1796114218400.jpg',
  },
  {
    label: 'Rapat Koordinasi / Musrenbang',
    url: '/src/assets/images/kegiatan_musrenbang_1796114218496.jpg',
  },
  {
    label: 'Pelayanan Kelurahan',
    url: '/src/assets/images/pengumuman_pelayanan_1796114219514.jpg',
  },
];

export const ActivityFormModal: React.FC<ActivityFormModalProps> = ({
  isOpen,
  onClose,
  editingActivity,
  defaultScope,
  defaultDate = TODAY_DATE,
  defaultRw = '01',
  defaultRt = '01',
}) => {
  const { addActivity, updateActivity } = useSiwarga();

  const [scope, setScope] = useState<ActivityScope>(defaultScope);
  const [rw, setRw] = useState(defaultRw);
  const [rt, setRt] = useState(defaultRt);
  const [nama, setNama] = useState('');
  const [tanggal, setTanggal] = useState(defaultDate);
  const [waktu, setWaktu] = useState('08:00 - 11:00 WIB');
  const [lokasi, setLokasi] = useState('');
  const [penyelenggara, setPenyelenggara] = useState('');
  const [penanggungJawab, setPenanggungJawab] = useState('');
  const [panitia, setPanitia] = useState('');
  const [jumlahPeserta, setJumlahPeserta] = useState(30);
  const [deskripsi, setDeskripsi] = useState('');
  const [status, setStatus] = useState<ActivityStatus>('Terjadwal');
  const [fotoUrl, setFotoUrl] = useState(PHOTO_PRESETS[0].url);

  useEffect(() => {
    if (editingActivity) {
      setScope(editingActivity.scope);
      setRw(editingActivity.rw || defaultRw);
      setRt(editingActivity.rt || defaultRt);
      setNama(editingActivity.nama);
      setTanggal(editingActivity.tanggal);
      setWaktu(editingActivity.waktu);
      setLokasi(editingActivity.lokasi);
      setPenyelenggara(editingActivity.penyelenggara);
      setPenanggungJawab(editingActivity.penanggungJawab);
      setPanitia(editingActivity.panitia);
      setJumlahPeserta(editingActivity.jumlahPeserta);
      setDeskripsi(editingActivity.deskripsi);
      setStatus(editingActivity.status);
      setFotoUrl(editingActivity.fotoUrl || PHOTO_PRESETS[0].url);
    } else {
      setScope(defaultScope);
      setRw(defaultRw);
      setRt(defaultRt);
      setNama('');
      setTanggal(defaultDate);
      setWaktu('08:30 - 11:00 WIB');
      setLokasi('');
      setPenyelenggara(
        defaultScope === 'Kelurahan'
          ? 'Kelurahan Sukamaju'
          : defaultScope === 'RW'
          ? `Pengurus RW ${defaultRw}`
          : `Pengurus RT ${defaultRt}`
      );
      setPenanggungJawab('');
      setPanitia('');
      setJumlahPeserta(35);
      setDeskripsi('');
      setStatus('Terjadwal');
      setFotoUrl(PHOTO_PRESETS[0].url);
    }
  }, [
    editingActivity,
    defaultScope,
    defaultDate,
    defaultRw,
    defaultRt,
    isOpen,
  ]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      scope,
      rw: scope === 'RW' || scope === 'RT' ? rw : undefined,
      rt: scope === 'RT' ? rt : undefined,
      nama: nama.trim(),
      tanggal,
      waktu: waktu.trim(),
      lokasi: lokasi.trim(),
      penyelenggara: penyelenggara.trim(),
      penanggungJawab: penanggungJawab.trim(),
      panitia: panitia.trim(),
      jumlahPeserta: Number(jumlahPeserta) || 0,
      deskripsi: deskripsi.trim(),
      status,
      fotoUrl,
    };

    if (editingActivity) {
      updateActivity(editingActivity.id, payload);
    } else {
      addActivity(payload);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-xl">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#0B1F3A]">
              {editingActivity ? 'Edit Agenda Kegiatan' : 'Tambah Agenda Kegiatan'}
            </h2>
            <p className="text-xs text-slate-500">
              Jadwal akan tampil pada kalender dan statistik kegiatan dashboard
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nama Kegiatan *
              </label>
              <input
                required
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                placeholder="Contoh: Kerja Bakti Lingkungan & Penyuluhan Kebersihan"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tingkat Wilayah
              </label>
              <select
                value={scope}
                onChange={(e) => setScope(e.target.value as ActivityScope)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
              >
                <option value="Kelurahan">Kelurahan</option>
                <option value="RW">Tingkat RW</option>
                <option value="RT">Tingkat RT</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Status Kegiatan
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ActivityStatus)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
              >
                <option value="Terjadwal">Terjadwal</option>
                <option value="Berlangsung">Berlangsung</option>
                <option value="Selesai">Selesai</option>
                <option value="Dibatalkan">Dibatalkan</option>
              </select>
            </div>

            {(scope === 'RW' || scope === 'RT') && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nomor RW
                </label>
                <select
                  value={rw}
                  onChange={(e) => setRw(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                >
                  {RW_LIST.map((r) => (
                    <option key={r} value={r}>
                      RW {r}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {scope === 'RT' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nomor RT
                </label>
                <select
                  value={rt}
                  onChange={(e) => setRt(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                >
                  {RT_LIST.map((r) => (
                    <option key={r} value={r}>
                      RT {r}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tanggal Pelaksanaan *
              </label>
              <input
                type="date"
                required
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Waktu Pelaksanaan *
              </label>
              <input
                required
                value={waktu}
                onChange={(e) => setWaktu(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                placeholder="08:00 - 11:00 WIB"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Lokasi Kegiatan *
              </label>
              <input
                required
                value={lokasi}
                onChange={(e) => setLokasi(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                placeholder="Contoh: Balai Warga RW 01"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Penyelenggara *
              </label>
              <input
                required
                value={penyelenggara}
                onChange={(e) => setPenyelenggara(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Penanggung Jawab *
              </label>
              <input
                required
                value={penanggungJawab}
                onChange={(e) => setPenanggungJawab(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nama Panitia
              </label>
              <input
                value={panitia}
                onChange={(e) => setPanitia(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                placeholder="Karang Taruna / PKK / Kader"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Estimasi Jumlah Peserta
              </label>
              <input
                type="number"
                min={0}
                value={jumlahPeserta}
                onChange={(e) => setJumlahPeserta(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Dokumentasi Foto
              </label>
              <select
                value={fotoUrl}
                onChange={(e) => setFotoUrl(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
              >
                {PHOTO_PRESETS.map((p) => (
                  <option key={p.url} value={p.url}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Deskripsi Kegiatan *
              </label>
              <textarea
                required
                rows={3}
                value={deskripsi}
                onChange={(e) => setDeskripsi(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                placeholder="Tuliskan ringkasan tujuan dan susunan acara..."
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#163E72] rounded-lg cursor-pointer"
            >
              {editingActivity ? 'Simpan Perubahan' : 'Simpan Kegiatan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
