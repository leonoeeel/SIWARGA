import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  FileText,
  HandHeart,
  History,
  Pencil,
  Printer,
  ShieldAlert,
  User,
  Users,
} from 'lucide-react';
import { ResidentFormModal } from '../components/ResidentFormModal';
import { useSiwarga } from '../context/SiwargaContext';
import {
  canEditResidentData,
  canViewSensitiveBansos,
  formatDateTimeID,
  formatTanggalID,
  getInitials,
  maskBpjsNumber,
  maskNikOrKK,
} from '../utils/formatters';

type ProfileTab = 'pribadi' | 'kependudukan' | 'keluarga' | 'tambahan';

export const ProfilWargaPage: React.FC = () => {
  const {
    currentUser,
    residents,
    requests,
    auditLogs,
    selectedResidentId,
    openResidentProfile,
    goBackFromProfile,
    privacyMode,
    showToast,
  } = useSiwarga();

  const [activeTab, setActiveTab] = useState<ProfileTab>('pribadi');
  const [editModalOpen, setEditModalOpen] = useState(false);

  const resident = useMemo(
    () => residents.find((r) => r.id === selectedResidentId) || null,
    [residents, selectedResidentId]
  );

  const familyMembers = useMemo(() => {
    if (!resident) return [];
    return residents.filter((r) => r.noKK === resident.noKK);
  }, [residents, resident]);

  const headOfFamily = useMemo(() => {
    return (
      familyMembers.find((m) => m.hubunganKeluarga === 'Kepala Keluarga') ||
      familyMembers[0] ||
      null
    );
  }, [familyMembers]);

  const residentRequests = useMemo(() => {
    if (!resident) return [];
    return requests.filter((req) => req.residentId === resident.id);
  }, [requests, resident]);

  const residentLogs = useMemo(() => {
    if (!resident) return [];
    return auditLogs.filter((l) =>
      l.detail.toLowerCase().includes(resident.namaLengkap.toLowerCase())
    );
  }, [auditLogs, resident]);

  if (!currentUser) return null;

  if (!resident) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
        <p className="text-sm text-slate-600">
          Data profil penduduk tidak ditemukan atau telah dihapus.
        </p>
        <button
          type="button"
          onClick={goBackFromProfile}
          className="mt-4 px-4 py-2 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg cursor-pointer"
        >
          Kembali ke Daftar Penduduk
        </button>
      </div>
    );
  }

  const canEdit = canEditResidentData(currentUser, resident);
  const canSeeBansos = canViewSensitiveBansos(currentUser.role);

  const handlePrint = () => {
    showToast('Menyiapkan tampilan cetak profil warga...');
    setTimeout(() => window.print(), 150);
  };

  return (
    <div className="space-y-5">
      {/* Bar Atas: Kembali & Tombol Pengelolaan */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 no-print">
        <button
          type="button"
          onClick={goBackFromProfile}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B1F3A] hover:text-blue-700 self-start cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Daftar Penduduk</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {canEdit && (
            <button
              type="button"
              onClick={() => setEditModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0B1F3A] bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Edit Data</span>
            </button>
          )}
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0B1F3A] hover:bg-[#163E72] rounded-lg cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Cetak / Unduh Profil</span>
          </button>
        </div>
      </div>

      {/* Kartu Header Profil Warga */}
      <div className="bg-gradient-to-r from-[#0B1F3A] via-[#143766] to-[#1D4ED8] text-white rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center gap-5 shadow-sm">
        {resident.fotoUrl ? (
          <img
            src={resident.fotoUrl}
            alt={resident.namaLengkap}
            referrerPolicy="no-referrer"
            className="w-20 h-20 rounded-2xl object-cover border-2 border-white/30 shrink-0"
          />
        ) : (
          <div className="w-20 h-20 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center text-2xl font-bold shrink-0">
            {getInitials(resident.namaLengkap)}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <p className="text-xs text-blue-200 font-medium">
            Profil Penduduk Terverifikasi · {resident.hubunganKeluarga}
          </p>
          <h1 className="text-2xl font-bold tracking-tight mt-0.5">
            {resident.namaLengkap}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-blue-100">
            <span className="font-mono-data">
              NIK: {maskNikOrKK(resident.nik, currentUser.role, privacyMode)}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-data">
              No. KK: {maskNikOrKK(resident.noKK, currentUser.role, privacyMode)}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              RT {resident.rt} / RW {resident.rw}, Kel. {resident.kelurahan}
            </span>
          </div>
        </div>

        <div className="bg-white/10 rounded-xl px-4 py-3 text-right shrink-0">
          <p className="text-[11px] text-blue-200">Status Kependudukan</p>
          <p className="text-sm font-bold mt-0.5">
            {resident.statusKependudukan}
          </p>
        </div>
      </div>

      {/* Navigasi Tab Profil */}
      <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl overflow-x-auto no-print">
        {[
          { id: 'pribadi', label: '1. Identitas Pribadi', icon: User },
          {
            id: 'kependudukan',
            label: '2. Identitas Kependudukan',
            icon: Building2,
          },
          {
            id: 'keluarga',
            label: `3. Informasi Keluarga (${familyMembers.length})`,
            icon: Users,
          },
          { id: 'tambahan', label: '4. Informasi Tambahan', icon: HandHeart },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as ProfileTab)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#0B1F3A] text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Konten Tab */}
      {activeTab === 'pribadi' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-base font-bold text-[#0B1F3A] pb-3 border-b border-slate-100">
            Identitas Pribadi
          </h2>
          <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <div>
              <dt className="text-xs text-slate-500">Nama Lengkap</dt>
              <dd className="text-sm font-semibold text-slate-900 mt-1">
                {resident.namaLengkap}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">
                Nomor Induk Kependudukan (NIK)
              </dt>
              <dd className="text-sm font-semibold font-mono-data text-slate-900 mt-1">
                {maskNikOrKK(resident.nik, currentUser.role, privacyMode)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Jenis Kelamin</dt>
              <dd className="text-sm font-semibold text-slate-900 mt-1">
                {resident.jenisKelamin}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Tempat Lahir</dt>
              <dd className="text-sm font-semibold text-slate-900 mt-1">
                {resident.tempatLahir}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Tanggal Lahir</dt>
              <dd className="text-sm font-semibold text-slate-900 mt-1">
                {formatTanggalID(resident.tanggalLahir)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Agama</dt>
              <dd className="text-sm font-semibold text-slate-900 mt-1">
                {resident.agama}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Status Perkawinan</dt>
              <dd className="text-sm font-semibold text-slate-900 mt-1">
                {resident.statusPerkawinan}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Pekerjaan</dt>
              <dd className="text-sm font-semibold text-slate-900 mt-1">
                {resident.pekerjaan}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Kewarganegaraan</dt>
              <dd className="text-sm font-semibold text-slate-900 mt-1">
                {resident.kewarganegaraan}
              </dd>
            </div>
          </dl>
        </div>
      )}

      {activeTab === 'kependudukan' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-base font-bold text-[#0B1F3A] pb-3 border-b border-slate-100">
            Identitas Kependudukan
          </h2>
          <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <div>
              <dt className="text-xs text-slate-500">Nomor Kartu Keluarga</dt>
              <dd className="text-sm font-semibold font-mono-data text-slate-900 mt-1">
                {maskNikOrKK(resident.noKK, currentUser.role, privacyMode)}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs text-slate-500">Alamat Lengkap</dt>
              <dd className="text-sm font-semibold text-slate-900 mt-1">
                {resident.alamat}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">RT</dt>
              <dd className="text-sm font-semibold text-slate-900 mt-1">
                RT {resident.rt}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">RW</dt>
              <dd className="text-sm font-semibold text-slate-900 mt-1">
                RW {resident.rw}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Kelurahan</dt>
              <dd className="text-sm font-semibold text-slate-900 mt-1">
                {resident.kelurahan}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Kecamatan</dt>
              <dd className="text-sm font-semibold text-slate-900 mt-1">
                {resident.kecamatan}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Status Kependudukan</dt>
              <dd className="text-sm font-semibold text-slate-900 mt-1">
                {resident.statusKependudukan}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Terakhir Diperbarui</dt>
              <dd className="text-sm text-slate-700 mt-1 tabular-nums">
                {formatDateTimeID(resident.diperbaruiPada)}
              </dd>
            </div>
          </dl>
        </div>
      )}

      {activeTab === 'keluarga' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-bold text-[#0B1F3A]">
                Informasi Keluarga (Satu Kartu Keluarga)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Klik nama anggota keluarga untuk membuka profil lengkapnya
              </p>
            </div>
            <div className="text-xs text-slate-600">
              Kepala Keluarga:{' '}
              <strong className="text-[#0B1F3A]">
                {headOfFamily?.namaLengkap || '-'}
              </strong>{' '}
              · Jumlah Anggota:{' '}
              <strong className="text-[#0B1F3A] tabular-nums">
                {familyMembers.length} orang
              </strong>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 p-4 rounded-xl">
            <div>
              <span className="text-slate-500">Nomor KK:</span>{' '}
              <strong className="font-mono-data text-slate-900">
                {maskNikOrKK(resident.noKK, currentUser.role, privacyMode)}
              </strong>
            </div>
            <div>
              <span className="text-slate-500">Alamat KK:</span>{' '}
              <strong className="text-slate-900">
                {resident.alamat}, RT {resident.rt} / RW {resident.rw}
              </strong>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-2.5 px-3">Nama Anggota Keluarga</th>
                  <th className="py-2.5 px-3">Hubungan</th>
                  <th className="py-2.5 px-3">NIK</th>
                  <th className="py-2.5 px-3">Jenis Kelamin</th>
                  <th className="py-2.5 px-3">Tanggal Lahir</th>
                  <th className="py-2.5 px-3">Pekerjaan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {familyMembers.map((member) => (
                  <tr
                    key={member.id}
                    className={`hover:bg-blue-50/40 ${
                      member.id === resident.id ? 'bg-blue-50/30' : ''
                    }`}
                  >
                    <td className="py-3 px-3 font-semibold">
                      <button
                        type="button"
                        onClick={() => openResidentProfile(member.id)}
                        className="text-[#0B1F3A] hover:text-blue-700 hover:underline text-left cursor-pointer"
                      >
                        {member.namaLengkap}
                        {member.id === resident.id && (
                          <span className="ml-2 text-[11px] font-normal text-blue-700">
                            (Sedang dibuka)
                          </span>
                        )}
                      </button>
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-700">
                      {member.hubunganKeluarga}
                    </td>
                    <td className="py-3 px-3 text-xs font-mono-data text-slate-700">
                      {maskNikOrKK(member.nik, currentUser.role, privacyMode)}
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-700">
                      {member.jenisKelamin}
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-700">
                      {formatTanggalID(member.tanggalLahir)}
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-700">
                      {member.pekerjaan}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'tambahan' && (
        <div className="space-y-5">
          {/* Status BPJS & Bansos (Dengan Pembatasan Hak Akses) */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="text-base font-bold text-[#0B1F3A] pb-3 border-b border-slate-100">
              Kepesertaan BPJS & Bantuan Sosial
            </h2>

            {!canSeeBansos ? (
              <div className="mt-4 p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <div className="text-xs text-amber-900">
                  <p className="font-semibold">
                    Akses Informasi BPJS & Bantuan Sosial Dibatasi
                  </p>
                  <p className="mt-1 leading-relaxed">
                    Sesuai kebijakan privasi data warga, rincian nomor BPJS dan
                    riwayat penerima bantuan sosial hanya dapat diakses oleh
                    Admin Humas Kelurahan atau Petugas Kelurahan.
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl text-sm">
                  <div>
                    <p className="text-xs text-slate-500">
                      Status Kepesertaan BPJS
                    </p>
                    <p className="font-semibold text-[#0B1F3A] mt-0.5">
                      {resident.bpjsStatus}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Nomor Kartu BPJS</p>
                    <p className="font-semibold font-mono-data text-[#0B1F3A] mt-0.5">
                      {maskBpjsNumber(
                        resident.bpjsNomor,
                        currentUser.role,
                        privacyMode
                      )}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-slate-800 mb-2">
                    Riwayat Penerimaan Bantuan Sosial
                  </h3>
                  {resident.bansosList.length === 0 ? (
                    <p className="text-xs text-slate-500 py-3">
                      Warga ini tidak tercatat sebagai penerima program bantuan
                      sosial aktif.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl">
                      {resident.bansosList.map((b) => (
                        <div
                          key={b.id}
                          className="p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs"
                        >
                          <div>
                            <p className="font-semibold text-[#0B1F3A]">
                              {b.jenisBantuan}
                            </p>
                            <p className="text-slate-500 mt-0.5">
                              Periode: {b.periode} · {b.nominalAtauKeterangan}
                            </p>
                          </div>
                          <span className="font-semibold text-emerald-700">
                            {b.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Riwayat Pengajuan Administrasi */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <FileText className="w-4 h-4 text-[#163E72]" />
              <h2 className="text-base font-bold text-[#0B1F3A]">
                Riwayat Pengajuan Administrasi
              </h2>
            </div>
            {residentRequests.length === 0 ? (
              <p className="text-xs text-slate-500 mt-4">
                Belum ada riwayat permohonan dokumen administrasi atas nama
                warga ini.
              </p>
            ) : (
              <div className="mt-3 divide-y divide-slate-100">
                {residentRequests.map((req) => (
                  <div
                    key={req.id}
                    className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#0B1F3A]">
                        {req.jenisDokumen}
                      </p>
                      <p className="text-slate-600 mt-0.5">{req.keperluan}</p>
                      <p className="text-slate-400 mt-0.5">
                        Diajukan {formatTanggalID(req.tanggalPengajuan)} ·
                        Petugas: {req.petugasPenanganan}
                      </p>
                    </div>
                    <span className="font-semibold text-blue-800">
                      {req.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Riwayat Pembaruan Data */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <History className="w-4 h-4 text-[#163E72]" />
              <h2 className="text-base font-bold text-[#0B1F3A]">
                Riwayat Pembaruan Data
              </h2>
            </div>
            <div className="mt-3 space-y-2.5 text-xs">
              <p className="text-slate-600">
                Pembaruan terakhir tercatat pada{' '}
                <strong className="text-slate-900">
                  {formatDateTimeID(resident.diperbaruiPada)}
                </strong>
                .
              </p>
              {residentLogs.map((l) => (
                <div
                  key={l.id}
                  className="p-3 rounded-lg bg-slate-50 flex items-start justify-between gap-3"
                >
                  <div>
                    <p className="font-semibold text-slate-900">{l.aksi}</p>
                    <p className="text-slate-600 mt-0.5">{l.detail}</p>
                    <p className="text-slate-400 mt-0.5">Oleh {l.pengguna}</p>
                  </div>
                  <span className="text-slate-500 whitespace-nowrap tabular-nums">
                    {formatDateTimeID(l.waktu)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <ResidentFormModal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        editingResident={resident}
      />
    </div>
  );
};
