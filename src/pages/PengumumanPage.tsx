import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Megaphone,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useSiwarga } from '../context/SiwargaContext';
import {
  AnnouncementItem,
  AnnouncementTargetType,
} from '../types/siwarga';
import {
  RT_LIST,
  RW_LIST,
  TODAY_DATE,
  canDeleteRecords,
  formatTanggalID,
} from '../utils/formatters';

const IMAGE_PRESETS = [
  {
    label: 'Pelayanan Kelurahan Sukamaju',
    url: '/src/assets/images/pengumuman_pelayanan_1796114219514.jpg',
  },
  {
    label: 'Kegiatan Posyandu & Kesehatan',
    url: '/src/assets/images/kegiatan_posyandu_1796114218400.jpg',
  },
  {
    label: 'Kerja Bakti Lingkungan',
    url: '/src/assets/images/kegiatan_kerja_bakti_1796114217632.jpg',
  },
  {
    label: 'Rapat Koordinasi Kelurahan',
    url: '/src/assets/images/kegiatan_musrenbang_1796114218496.jpg',
  },
];

export const PengumumanPage: React.FC = () => {
  const {
    currentUser,
    announcements,
    addAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
  } = useSiwarga();

  const [search, setSearch] = useState('');
  const [filterTarget, setFilterTarget] = useState('Semua');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AnnouncementItem | null>(null);

  const [judul, setJudul] = useState('');
  const [isi, setIsi] = useState('');
  const [tanggalPublikasi, setTanggalPublikasi] = useState(TODAY_DATE);
  const [sasaranTipe, setSasaranTipe] =
    useState<AnnouncementTargetType>('Seluruh Kelurahan');
  const [sasaranRw, setSasaranRw] = useState('01');
  const [sasaranRt, setSasaranRt] = useState('01');
  const [gambarUrl, setGambarUrl] = useState(IMAGE_PRESETS[0].url);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return announcements
      .filter((a) => {
        if (filterTarget !== 'Semua' && a.sasaranTipe !== filterTarget)
          return false;
        if (
          q &&
          !a.judul.toLowerCase().includes(q) &&
          !a.isi.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => b.tanggalPublikasi.localeCompare(a.tanggalPublikasi));
  }, [announcements, search, filterTarget]);

  if (!currentUser) return null;
  const canDelete = canDeleteRecords(currentUser.role);

  const openCreateModal = () => {
    setEditingItem(null);
    setJudul('');
    setIsi('');
    setTanggalPublikasi(TODAY_DATE);
    setSasaranTipe('Seluruh Kelurahan');
    setSasaranRw('01');
    setSasaranRt('01');
    setGambarUrl(IMAGE_PRESETS[0].url);
    setModalOpen(true);
  };

  const openEditModal = (item: AnnouncementItem) => {
    setEditingItem(item);
    setJudul(item.judul);
    setIsi(item.isi);
    setTanggalPublikasi(item.tanggalPublikasi);
    setSasaranTipe(item.sasaranTipe);
    setSasaranRw(item.sasaranRw || '01');
    setSasaranRt(item.sasaranRt || '01');
    setGambarUrl(item.gambarUrl || IMAGE_PRESETS[0].url);
    setModalOpen(true);
  };

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setGambarUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Omit<AnnouncementItem, 'id'> = {
      judul: judul.trim(),
      isi: isi.trim(),
      tanggalPublikasi,
      sasaranTipe,
      sasaranRw:
        sasaranTipe === 'RW Tertentu' || sasaranTipe === 'RT Tertentu'
          ? sasaranRw
          : undefined,
      sasaranRt: sasaranTipe === 'RT Tertentu' ? sasaranRt : undefined,
      gambarUrl,
      penulis: currentUser.nama,
    };

    if (editingItem) {
      updateAnnouncement(editingItem.id, payload);
    } else {
      addAnnouncement(payload);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0B1F3A]">
            Informasi dan Pengumuman Publik
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Publikasi informasi resmi Humas Kelurahan untuk seluruh wilayah,
            RW tertentu, atau RT tertentu
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#0B1F3A] hover:bg-[#163E72] text-white text-sm font-semibold rounded-lg self-start sm:self-auto cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Buat Pengumuman Baru</span>
        </button>
      </div>

      {/* Filter & Pencarian */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari judul atau isi pengumuman..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg"
          />
        </div>
        <select
          value={filterTarget}
          onChange={(e) => setFilterTarget(e.target.value)}
          className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
        >
          <option value="Semua">Semua Sasaran</option>
          <option value="Seluruh Kelurahan">Seluruh Kelurahan</option>
          <option value="RW Tertentu">RW Tertentu</option>
          <option value="RT Tertentu">RT Tertentu</option>
        </select>
      </div>

      {/* Daftar Pengumuman */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
          Belum ada pengumuman yang sesuai filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
            >
              <div className="aspect-video bg-gradient-to-br from-[#0B1F3A] to-[#1D4ED8] overflow-hidden">
                {item.gambarUrl ? (
                  <img
                    src={item.gambarUrl}
                    alt={item.judul}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white">
                    <Megaphone className="w-8 h-8 opacity-75" />
                  </div>
                )}
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-blue-800 flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" />
                      {item.sasaranTipe}
                      {item.sasaranRw ? ` RW ${item.sasaranRw}` : ''}
                      {item.sasaranRt ? ` / RT ${item.sasaranRt}` : ''}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="flex items-center gap-1 tabular-nums">
                      <Calendar className="w-3.5 h-3.5" />
                      {formatTanggalID(item.tanggalPublikasi)}
                    </span>
                  </div>

                  <h2 className="text-base font-bold text-[#0B1F3A] mt-2 leading-snug">
                    {item.judul}
                  </h2>

                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    {item.isi}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-500 truncate">
                    Oleh {item.penulis}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => deleteAnnouncement(item.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Modal Tambah / Edit Pengumuman */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-xl">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0B1F3A]">
                {editingItem ? 'Edit Pengumuman' : 'Buat Pengumuman Publik'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="p-6 overflow-y-auto space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Judul Informasi / Pengumuman *
                </label>
                <input
                  required
                  value={judul}
                  onChange={(e) => setJudul(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  placeholder="Contoh: Jadwal Posyandu & Imunisasi Balita"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tanggal Publikasi *
                  </label>
                  <input
                    type="date"
                    required
                    value={tanggalPublikasi}
                    onChange={(e) => setTanggalPublikasi(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Sasaran Informasi *
                  </label>
                  <select
                    value={sasaranTipe}
                    onChange={(e) =>
                      setSasaranTipe(e.target.value as AnnouncementTargetType)
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="Seluruh Kelurahan">Seluruh Kelurahan</option>
                    <option value="RW Tertentu">RW Tertentu</option>
                    <option value="RT Tertentu">RT Tertentu</option>
                  </select>
                </div>

                {(sasaranTipe === 'RW Tertentu' ||
                  sasaranTipe === 'RT Tertentu') && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Pilih RW Sasaran
                    </label>
                    <select
                      value={sasaranRw}
                      onChange={(e) => setSasaranRw(e.target.value)}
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

                {sasaranTipe === 'RT Tertentu' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Pilih RT Sasaran
                    </label>
                    <select
                      value={sasaranRt}
                      onChange={(e) => setSasaranRt(e.target.value)}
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
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Pilih Ilustrasi / Foto Bawaan
                  </label>
                  <select
                    value={gambarUrl}
                    onChange={(e) => setGambarUrl(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                  >
                    {IMAGE_PRESETS.map((p) => (
                      <option key={p.url} value={p.url}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Atau Unggah Gambar Sendiri
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageFile}
                    className="w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-800 hover:file:bg-blue-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Isi Informasi / Pengumuman *
                </label>
                <textarea
                  required
                  rows={4}
                  value={isi}
                  onChange={(e) => setIsi(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  placeholder="Tuliskan isi informasi publik secara jelas dan formal..."
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#163E72] rounded-lg cursor-pointer"
                >
                  {editingItem ? 'Simpan Perubahan' : 'Publikasikan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
