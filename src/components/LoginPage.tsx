import React, { useState } from 'react';
import { ArrowRight, Building2, Lock, Mail, ShieldCheck } from 'lucide-react';
import { useSiwarga } from '../context/SiwargaContext';

export const LoginPage: React.FC = () => {
  const { users, login, loginAsDemoUser } = useSiwarga();
  const [email, setEmail] = useState('admin.humas@kelurahan-sukamaju.go.id');
  const [password, setPassword] = useState('humas2026');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = login(email, password);
    if (!res.ok) {
      setError(res.error || 'Gagal masuk.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F6FA] flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {/* Panel Kiri: Identitas SIWARGA */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#0B1F3A] via-[#133563] to-[#1D4ED8] text-white p-8 flex flex-col justify-between">
          <div>
            <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center mb-6">
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight">SIWARGA</h1>
            <p className="text-sm text-blue-100 mt-1 font-medium">
              Sistem Informasi Warga Kelurahan
            </p>
            <p className="text-sm text-blue-100/90 mt-6 leading-relaxed">
              Pusat monitoring terpadu Humas Kelurahan untuk pengelolaan data
              kependudukan, kegiatan masyarakat tingkat kelurahan hingga RT,
              pelayanan administrasi, bantuan sosial, dan komunikasi publik.
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-white/15 text-xs text-blue-100 space-y-1.5">
            <div className="flex items-center gap-2 font-medium text-white">
              <ShieldCheck className="w-4 h-4 text-sky-300" />
              <span>Akses Berbasis Peran & Privasi Data</span>
            </div>
            <p className="text-blue-200/90 leading-relaxed">
              Simulasi demonstrasi menggunakan data warga fiktif yang disimpan
              secara lokal pada peramban.
            </p>
          </div>
        </div>

        {/* Panel Kanan: Form Login & Pilihan Demo Peran */}
        <div className="lg:col-span-7 p-8 sm:p-10">
          <h2 className="text-xl font-bold text-[#0B1F3A]">
            Masuk ke Dashboard Humas
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Gunakan kredensial akun atau pilih salah satu peran demonstrasi di
            bawah ini.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Alamat Email Dinas
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  placeholder="nama@kelurahan-sukamaju.go.id"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Kata Sandi
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  placeholder="Masukkan kata sandi"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 bg-[#0B1F3A] hover:bg-[#163E72] text-white text-sm font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Masuk ke Sistem</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-200">
            <p className="text-xs font-semibold text-slate-700 mb-3">
              Akses Cepat Demonstrasi (4 Kategori Pengguna):
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {users.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => loginAsDemoUser(u.id)}
                  className="text-left p-3 rounded-xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50/50 transition-colors cursor-pointer"
                >
                  <p className="text-xs font-bold text-[#0B1F3A]">{u.role}</p>
                  <p className="text-xs text-slate-700 mt-0.5 truncate">
                    {u.nama}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {u.assignedRw
                      ? `Wilayah: RW ${u.assignedRw}${
                          u.assignedRt ? ` / RT ${u.assignedRt}` : ''
                        }`
                      : 'Akses Seluruh Wilayah'}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
