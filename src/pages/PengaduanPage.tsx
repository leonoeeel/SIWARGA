import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  MessageSquarePlus,
  Send,
  X,
} from 'lucide-react';
import { useSiwarga } from '../context/SiwargaContext';
import {
  ComplaintCategory,
  ComplaintStatus,
} from '../types/siwarga';
import { RT_LIST, RW_LIST, getInitials } from '../utils/formatters';

const CATEGORIES: ComplaintCategory[] = [
  'Administrasi',
  'Lingkungan',
  'Fasilitas Umum',
  'Bantuan Sosial',
  'Kegiatan Masyarakat',
  'Kritik dan Saran',
  'Pertanyaan Umum',
];

const COMPLAINT_STATUSES: ComplaintStatus[] = [
  'Menunggu',
  'Ditindaklanjuti',
  'Selesai',
];

export const PengaduanPage: React.FC = () => {
  const {
    currentUser,
    complaints,
    openResidentProfile,
    replyComplaint,
    updateComplaintStatus,
    addComplaint,
  } = useSiwarga();

  const [filterCategory, setFilterCategory] = useState('Semua');
  const [filterStatus, setFilterStatus] = useState('Semua');
  const [onlyUnreplied, setOnlyUnreplied] = useState(false);

  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [newModalOpen, setNewModalOpen] = useState(false);

  const [newSender, setNewSender] = useState('');
  const [newRw, setNewRw] = useState('01');
  const [newRt, setNewRt] = useState('01');
  const [newCategory, setNewCategory] =
    useState<ComplaintCategory>('Pertanyaan Umum');
  const [newBody, setNewBody] = useState('');

  const filteredComplaints = useMemo(() => {
    return complaints.filter((c) => {
      if (filterCategory !== 'Semua' && c.kategori !== filterCategory)
        return false;
      if (filterStatus !== 'Semua' && c.status !== filterStatus) return false;
      if (onlyUnreplied && !c.belumDibalas) return false;
      return true;
    });
  }, [complaints, filterCategory, filterStatus, onlyUnreplied]);

  if (!currentUser) return null;

  const unrepliedCount = complaints.filter((c) => c.belumDibalas).length;

  const handleSendReply = (id: string, e: React.FormEvent) => {
    e.preventDefault();
    const text = replyDrafts[id] || '';
    if (!text.trim()) return;
    replyComplaint(id, text);
    setReplyDrafts((prev) => ({ ...prev, [id]: '' }));
  };

  const handleCreateSimulatedComplaint = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSender.trim() || !newBody.trim()) return;
    addComplaint({
      namaPengirim: newSender.trim(),
      rw: newRw,
      rt: newRt,
      kategori: newCategory,
      isi: newBody.trim(),
    });
    setNewSender('');
    setNewBody('');
    setNewModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0B1F3A]">
            Pertanyaan dan Pengaduan Warga
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Kanal komunikasi interaktif Humas Kelurahan · Balas pesan, kelola
            tindak lanjut, dan pantau pesan belum dibalas
          </p>
        </div>

        <button
          type="button"
          onClick={() => setNewModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#0B1F3A] hover:bg-[#163E72] text-white text-sm font-semibold rounded-lg self-start sm:self-auto cursor-pointer whitespace-nowrap"
        >
          <MessageSquarePlus className="w-4 h-4" />
          <span>Simulasi Pesan Warga Masuk</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            aria-label="Filter Kategori Pesan"
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
          >
            <option value="Semua">Semua Kategori</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            aria-label="Filter Status Tindak Lanjut"
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
          >
            <option value="Semua">Semua Status</option>
            {COMPLAINT_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setOnlyUnreplied((v) => !v)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
              onlyUnreplied
                ? 'bg-amber-600 text-white border-amber-600'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            Belum Dibalas ({unrepliedCount})
          </button>
        </div>

        <span className="text-xs text-slate-500 tabular-nums">
          Menampilkan {filteredComplaints.length} dari {complaints.length} utas
          pesan
        </span>
      </div>

      {/* Feed Komentar Gaya Media Sosial */}
      <div className="space-y-4 max-w-4xl">
        {filteredComplaints.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
            Tidak ada pertanyaan atau pengaduan yang sesuai dengan filter.
          </div>
        ) : (
          filteredComplaints.map((cmp) => (
            <article
              key={cmp.id}
              className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
            >
              {/* Header Pengirim */}
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#0B1F3A] to-[#2563EB] text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {getInitials(cmp.namaPengirim)}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      {cmp.residentId ? (
                        <button
                          type="button"
                          onClick={() => openResidentProfile(cmp.residentId!)}
                          className="text-sm font-bold text-[#0B1F3A] hover:text-blue-700 hover:underline cursor-pointer"
                        >
                          {cmp.namaPengirim}
                        </button>
                      ) : (
                        <span className="text-sm font-bold text-[#0B1F3A]">
                          {cmp.namaPengirim}
                        </span>
                      )}
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className="text-xs text-slate-600">
                        RT {cmp.rt} / RW {cmp.rw}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-0.5">
                      <span>{cmp.kategori}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{cmp.tanggalWaktu}</span>
                      {cmp.belumDibalas && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-amber-700">
                            Belum Dibalas
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Status Selector */}
                <div className="flex items-center gap-2 self-start">
                  <select
                    value={cmp.status}
                    onChange={(e) =>
                      updateComplaintStatus(
                        cmp.id,
                        e.target.value as ComplaintStatus
                      )
                    }
                    aria-label="Ubah status pengaduan"
                    className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold bg-white cursor-pointer ${
                      cmp.status === 'Selesai'
                        ? 'border-emerald-300 text-emerald-800'
                        : cmp.status === 'Ditindaklanjuti'
                        ? 'border-blue-300 text-blue-800'
                        : 'border-amber-300 text-amber-800'
                    }`}
                  >
                    {COMPLAINT_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Isi Pesan */}
              <p className="text-sm text-slate-800 leading-relaxed pl-0 sm:pl-13">
                {cmp.isi}
              </p>

              {/* Riwayat Percakapan / Balasan */}
              {cmp.replies.length > 0 && (
                <div className="sm:ml-13 pl-4 border-l border-slate-200 space-y-3">
                  {cmp.replies.map((rep) => (
                    <div
                      key={rep.id}
                      className="bg-slate-50 rounded-xl p-3.5 border border-slate-100"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-blue-700" />
                          <span className="font-bold text-[#0B1F3A]">
                            {rep.pengirim}
                          </span>
                          <span className="text-slate-500">({rep.peran})</span>
                        </div>
                        <span className="text-[11px] text-slate-400 tabular-nums">
                          {rep.tanggalWaktu}
                        </span>
                      </div>
                      <p className="text-sm text-slate-700 mt-1.5 leading-relaxed">
                        {rep.isi}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Form Balas Pesan */}
              <form
                onSubmit={(e) => handleSendReply(cmp.id, e)}
                className="sm:ml-13 flex items-center gap-2 pt-2"
              >
                <input
                  type="text"
                  value={replyDrafts[cmp.id] || ''}
                  onChange={(e) =>
                    setReplyDrafts((prev) => ({
                      ...prev,
                      [cmp.id]: e.target.value,
                    }))
                  }
                  placeholder={`Tulis balasan resmi sebagai ${currentUser.nama}...`}
                  className="flex-1 px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0B1F3A] hover:bg-[#163E72] text-white text-xs font-semibold rounded-lg cursor-pointer shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Balas</span>
                </button>
              </form>
            </article>
          ))
        )}
      </div>

      {/* Modal Simulasi Pesan Warga Masuk */}
      {newModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0B1F3A]">
                Tambah Simulasi Pertanyaan / Pengaduan Warga
              </h2>
              <button
                type="button"
                onClick={() => setNewModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={handleCreateSimulatedComplaint}
              className="p-6 space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Warga Pengirim *
                </label>
                <input
                  required
                  value={newSender}
                  onChange={(e) => setNewSender(e.target.value)}
                  placeholder="Contoh: Ibu Kartini"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    RW
                  </label>
                  <select
                    value={newRw}
                    onChange={(e) => setNewRw(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                  >
                    {RW_LIST.map((r) => (
                      <option key={r} value={r}>
                        RW {r}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    RT
                  </label>
                  <select
                    value={newRt}
                    onChange={(e) => setNewRt(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                  >
                    {RT_LIST.map((r) => (
                      <option key={r} value={r}>
                        RT {r}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Kategori
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) =>
                      setNewCategory(e.target.value as ComplaintCategory)
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Isi Pertanyaan / Pengaduan *
                </label>
                <textarea
                  required
                  rows={3}
                  value={newBody}
                  onChange={(e) => setNewBody(e.target.value)}
                  placeholder="Tuliskan pesan warga..."
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setNewModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#163E72] rounded-lg cursor-pointer"
                >
                  Kirim Pesan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
