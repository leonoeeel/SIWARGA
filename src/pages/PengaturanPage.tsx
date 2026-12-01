import React, { useState } from 'react';
import {
  History,
  Info,
  Plus,
  RotateCcw,
  Shield,
  UserCheck,
  X,
} from 'lucide-react';
import { useSiwarga } from '../context/SiwargaContext';
import { UserRole } from '../types/siwarga';
import {
  RT_LIST,
  RW_LIST,
  canManageAccounts,
  formatDateTimeID,
} from '../utils/formatters';

export const PengaturanPage: React.FC = () => {
  const {
    currentUser,
    users,
    auditLogs,
    updateUserAccount,
    addUserAccount,
    loginAsDemoUser,
    resetDemoData,
  } = useSiwarga();

  const [editName, setEditName] = useState(currentUser?.nama || '');
  const [editJabatan, setEditJabatan] = useState(currentUser?.jabatan || '');
  const [addModalOpen, setAddModalOpen] = useState(false);

  const [newNama, setNewNama] = useState('');
  const [newJabatan, setNewJabatan] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('siwarga2026');
  const [newRole, setNewRole] = useState<UserRole>('Petugas Kelurahan');
  const [newRw, setNewRw] = useState('01');
  const [newRt, setNewRt] = useState('01');

  if (!currentUser) return null;
  const isAdmin = canManageAccounts(currentUser.role);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) return;
    updateUserAccount(currentUser.id, {
      nama: editName.trim(),
      jabatan: editJabatan.trim(),
    });
  };

  const handleCreateAccount = (e: React.FormEvent) => {
    e.preventDefault();
    addUserAccount({
      nama: newNama.trim(),
      jabatan: newJabatan.trim(),
      email: newEmail.trim(),
      password: newPassword,
      role: newRole,
      assignedRw:
        newRole === 'Operator RW' || newRole === 'Operator RT'
          ? newRw
          : undefined,
      assignedRt: newRole === 'Operator RT' ? newRt : undefined,
      aktif: true,
    });
    setNewNama('');
    setNewJabatan('');
    setNewEmail('');
    setAddModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0B1F3A]">
            Pengaturan Akun, Hak Akses & Log Aktivitas
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Kelola profil akun Humas aktif, peran pengguna, keamanan privasi,
            serta pencatatan aktivitas perubahan data
          </p>
        </div>

        <button
          type="button"
          onClick={resetDemoData}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg self-start sm:self-auto cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Data Simulasi</span>
        </button>
      </div>

      {/* Catatan Mode Demonstrasi & Privasi (Ketentuan T & U) */}
      <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-blue-800 shrink-0 mt-0.5" />
        <div className="text-xs text-slate-700 leading-relaxed">
          <p className="font-semibold text-[#0B1F3A]">
            Informasi Penyimpanan Lokal & Privasi Demonstrasi
          </p>
          <p className="mt-1">
            Aplikasi SIWARGA ini berjalan sebagai web statis untuk keperluan
            demonstrasi dan praktik kehumasan. Seluruh data penduduk merupakan
            data fiktif simulasi yang disimpan secara lokal di peramban Anda
            (localStorage) dan tidak tersinkronisasi antarperangkat maupun
            terhubung ke sistem kependudukan pemerintah sesungguhnya.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Profil Akun Aktif */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="text-base font-bold text-[#0B1F3A] pb-3 border-b border-slate-100">
            Profil Akun Sedang Login
          </h2>
          <form onSubmit={handleSaveProfile} className="mt-4 space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nama Humas / Pengguna
              </label>
              <input
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Jabatan
              </label>
              <input
                required
                value={editJabatan}
                onChange={(e) => setEditJabatan(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-3 rounded-lg">
              <div>
                <span className="text-slate-500">Peran Akses:</span>
                <p className="font-semibold text-[#0B1F3A] mt-0.5">
                  {currentUser.role}
                </p>
              </div>
              <div>
                <span className="text-slate-500">Email:</span>
                <p className="font-semibold text-slate-800 mt-0.5 truncate">
                  {currentUser.email}
                </p>
              </div>
            </div>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] hover:bg-[#163E72] rounded-lg cursor-pointer"
            >
              Perbarui Profil Saya
            </button>
          </form>
        </div>

        {/* Matriks Hak Akses 4 Kategori Pengguna */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Shield className="w-4 h-4 text-[#163E72]" />
            <h2 className="text-base font-bold text-[#0B1F3A]">
              Matriks Kewenangan & Privasi Data
            </h2>
          </div>

          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-3">Peran Pengguna</th>
                  <th className="py-2 px-3">NIK & No. KK</th>
                  <th className="py-2 px-3">Bansos & BPJS</th>
                  <th className="py-2 pl-3">Kewenangan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-2.5 pr-3 font-semibold text-[#0B1F3A]">
                    Admin Humas Kelurahan
                  </td>
                  <td className="py-2.5 px-3 text-emerald-700 font-medium">
                    Akses Penuh (Masking Opsional)
                  </td>
                  <td className="py-2.5 px-3 text-emerald-700 font-medium">
                    Penuh & Kelola
                  </td>
                  <td className="py-2.5 pl-3 text-slate-600">
                    Seluruh wilayah, kelola akun, cetak, hapus data
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 font-semibold text-[#0B1F3A]">
                    Petugas Kelurahan
                  </td>
                  <td className="py-2.5 px-3 text-emerald-700 font-medium">
                    Akses Penuh Pelayanan
                  </td>
                  <td className="py-2.5 px-3 text-emerald-700 font-medium">
                    Lihat & Verifikasi
                  </td>
                  <td className="py-2.5 pl-3 text-slate-600">
                    Layanan permohonan, penduduk, kegiatan, pengaduan
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 font-semibold text-[#0B1F3A]">
                    Operator RW
                  </td>
                  <td className="py-2.5 px-3 text-amber-700 font-medium">
                    Disamarkan Otomatis
                  </td>
                  <td className="py-2.5 px-3 text-amber-700 font-medium">
                    Rekap Wilayah Saja
                  </td>
                  <td className="py-2.5 pl-3 text-slate-600">
                    Edit warga RW terkait & monitoring kegiatan RW
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 font-semibold text-[#0B1F3A]">
                    Operator RT
                  </td>
                  <td className="py-2.5 px-3 text-amber-700 font-medium">
                    Disamarkan Otomatis
                  </td>
                  <td className="py-2.5 px-3 text-red-700 font-medium">
                    Dibatasi
                  </td>
                  <td className="py-2.5 pl-3 text-slate-600">
                    Edit warga RT terkait & monitoring kegiatan RT
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Manajemen Akun Pengguna */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-base font-bold text-[#0B1F3A]">
              Daftar Akun Pengguna Sistem
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {isAdmin
                ? 'Anda memiliki izin Admin untuk menambah akun, mengaktifkan/nonaktifkan, atau beralih akun demo'
                : 'Hanya Admin Humas Kelurahan yang dapat menambah atau mengubah hak akses akun lain'}
            </p>
          </div>
          {isAdmin && (
            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0B1F3A] hover:bg-[#163E72] rounded-lg self-start sm:self-auto cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Akun Pengguna</span>
            </button>
          )}
        </div>

        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-2.5 px-4">Nama & Jabatan</th>
                <th className="py-2.5 px-3">Email</th>
                <th className="py-2.5 px-3">Kategori Peran</th>
                <th className="py-2.5 px-3">Wilayah</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-4 text-right">Simulasi Login</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-[#0B1F3A]">{u.nama}</p>
                    <p className="text-slate-500">{u.jabatan}</p>
                  </td>
                  <td className="py-3 px-3 text-slate-700">{u.email}</td>
                  <td className="py-3 px-3 font-semibold text-blue-800">
                    {u.role}
                  </td>
                  <td className="py-3 px-3 text-slate-700">
                    {u.assignedRw
                      ? `RW ${u.assignedRw}${
                          u.assignedRt ? ` / RT ${u.assignedRt}` : ''
                        }`
                      : 'Seluruh Kelurahan'}
                  </td>
                  <td className="py-3 px-3">
                    {isAdmin && u.id !== currentUser.id ? (
                      <button
                        type="button"
                        onClick={() =>
                          updateUserAccount(u.id, { aktif: !u.aktif })
                        }
                        className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer ${
                          u.aktif
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {u.aktif ? 'Aktif' : 'Nonaktif'}
                      </button>
                    ) : (
                      <span
                        className={
                          u.aktif
                            ? 'text-emerald-700 font-semibold'
                            : 'text-red-700 font-semibold'
                        }
                      >
                        {u.aktif ? 'Aktif' : 'Nonaktif'}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right">
                    {u.id === currentUser.id ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                        <UserCheck className="w-3.5 h-3.5" />
                        Sedang Aktif
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => loginAsDemoUser(u.id)}
                        className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 text-[#0B1F3A] font-semibold cursor-pointer"
                      >
                        Masuk Sebagai Akun Ini
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pencatatan Aktivitas Pengguna (Audit Log) */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <History className="w-4 h-4 text-[#163E72]" />
          <h2 className="text-base font-bold text-[#0B1F3A]">
            Pencatatan Aktivitas Perubahan Data (Audit Log)
          </h2>
        </div>

        <div className="mt-3 overflow-x-auto max-h-80 overflow-y-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                <th className="py-2.5 px-3">Waktu</th>
                <th className="py-2.5 px-3">Pengguna</th>
                <th className="py-2.5 px-3">Peran</th>
                <th className="py-2.5 px-3">Aksi & Modul</th>
                <th className="py-2.5 px-3">Rincian Perubahan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {auditLogs.map((log) => (
                <tr key={log.id}>
                  <td className="py-2.5 px-3 whitespace-nowrap text-slate-500 tabular-nums">
                    {formatDateTimeID(log.waktu)}
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-[#0B1F3A] whitespace-nowrap">
                    {log.pengguna}
                  </td>
                  <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">
                    {log.peran}
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <span className="font-semibold text-blue-800">
                      {log.aksi}
                    </span>{' '}
                    <span className="text-slate-400">· {log.modul}</span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-700">{log.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah Akun */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0B1F3A]">
                Tambah Akun Pengguna Baru
              </h2>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateAccount} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Lengkap *
                </label>
                <input
                  required
                  value={newNama}
                  onChange={(e) => setNewNama(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Jabatan *
                </label>
                <input
                  required
                  value={newJabatan}
                  onChange={(e) => setNewJabatan(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email Dinas *
                  </label>
                  <input
                    type="email"
                    required
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Kata Sandi *
                  </label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Kategori Hak Akses
                </label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as UserRole)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                >
                  <option value="Admin Humas Kelurahan">
                    Admin Humas Kelurahan
                  </option>
                  <option value="Petugas Kelurahan">Petugas Kelurahan</option>
                  <option value="Operator RW">Operator RW</option>
                  <option value="Operator RT">Operator RT</option>
                </select>
              </div>
              {(newRole === 'Operator RW' || newRole === 'Operator RT') && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      RW Tugas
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
                  {newRole === 'Operator RT' && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        RT Tugas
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
                  )}
                </div>
              )}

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
                  className="px-5 py-2 text-sm font-semibold text-white bg-[#0B1F3A] rounded-lg cursor-pointer"
                >
                  Simpan Akun
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
