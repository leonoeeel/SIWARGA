import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  CheckCheck,
  ChevronDown,
  Eye,
  EyeOff,
  LogOut,
  Menu,
  Settings,
  Shield,
  UserCheck,
} from 'lucide-react';
import { useSiwarga } from '../context/SiwargaContext';
import { formatDateTimeID, getInitials } from '../utils/formatters';

interface HeaderProps {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  sidebarOpen,
  onToggleSidebar,
}) => {
  const {
    currentUser,
    users,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    navigateTo,
    logout,
    loginAsDemoUser,
    privacyMode,
    setPrivacyMode,
  } = useSiwarga();

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (
        profileRef.current &&
        !profileRef.current.contains(e.target as Node)
      ) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  if (!currentUser) return null;

  const unreadCount = notifications.filter((n) => !n.dibaca).length;
  const isAdminOrPetugas =
    currentUser.role === 'Admin Humas Kelurahan' ||
    currentUser.role === 'Petugas Kelurahan';

  return (
    <header className="sticky top-0 z-30 h-18 bg-white border-b border-slate-200 px-4 lg:px-6 flex items-center justify-between gap-4 shadow-[0_1px_2px_rgba(11,31,58,0.04)]">
      {/* Kiri: Tombol Sidebar + SIWARGA + Sistem Informasi Warga Kelurahan */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label={sidebarOpen ? 'Tutup menu samping' : 'Buka menu samping'}
          className="h-10 w-10 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 hover:text-[#0B1F3A] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => navigateTo('dashboard')}
          className="text-left focus:outline-none group cursor-pointer"
        >
          <div className="flex items-baseline gap-2">
            <span className="text-xl lg:text-2xl font-bold tracking-tight text-[#0B1F3A] group-hover:text-[#163E72] transition-colors whitespace-nowrap">
              SIWARGA
            </span>
          </div>
          <p className="text-xs text-slate-500 font-medium leading-tight truncate">
            Sistem Informasi Warga Kelurahan
          </p>
        </button>
      </div>

      {/* Kanan: Kontrol Privasi + Notifikasi + Selamat datang, Nama Humas + Avatar + Menu Profil */}
      <div className="flex items-center gap-2 sm:gap-4 shrink-0">
        {isAdminOrPetugas && (
          <button
            type="button"
            onClick={() => setPrivacyMode(!privacyMode)}
            title={
              privacyMode
                ? 'Mode Privasi Aktif (NIK & KK disamarkan)'
                : 'Samarkan NIK & Nomor KK di layar'
            }
            className={`hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              privacyMode
                ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            {privacyMode ? (
              <EyeOff className="w-3.5 h-3.5" />
            ) : (
              <Eye className="w-3.5 h-3.5" />
            )}
            <span>{privacyMode ? 'Privasi Aktif' : 'Masking Data'}</span>
          </button>
        )}

        {/* Ikon Notifikasi */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setNotifOpen((o) => !o);
              setProfileOpen(false);
            }}
            aria-label="Notifikasi sistem"
            className="relative h-10 w-10 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-[#0B1F3A] flex items-center justify-center transition-colors cursor-pointer"
          >
            <Bell className="w-4.5 h-4.5" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-blue-600 text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden z-50">
              <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <div>
                  <h3 className="text-sm font-semibold text-[#0B1F3A]">
                    Notifikasi Perubahan Data
                  </h3>
                  <p className="text-xs text-slate-500">
                    {unreadCount} belum dibaca
                  </p>
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-900 cursor-pointer"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    Tandai dibaca
                  </button>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-500">
                    Belum ada notifikasi aktivitas.
                  </div>
                ) : (
                  notifications.slice(0, 10).map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        markNotificationRead(n.id);
                        if (n.targetPage) navigateTo(n.targetPage);
                        setNotifOpen(false);
                      }}
                      className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors cursor-pointer ${
                        n.dibaca ? 'bg-white' : 'bg-blue-50/40'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-semibold text-slate-900">
                          {n.judul}
                        </p>
                        {!n.dibaca && (
                          <span className="text-[10px] font-semibold text-blue-700 shrink-0">
                            Baru
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">
                        {n.pesan}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-1 tabular-nums">
                        {formatDateTimeID(n.waktu)}
                      </p>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Sambutan + Nama Akun + Foto Profil + Menu Profil */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((o) => !o);
              setNotifOpen(false);
            }}
            className="flex items-center gap-3 pl-2 pr-2.5 py-1.5 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-colors cursor-pointer"
          >
            <div className="hidden sm:block text-right">
              <p className="text-[11px] text-slate-500 leading-none">
                Selamat datang,
              </p>
              <p className="text-sm font-semibold text-[#0B1F3A] leading-tight mt-0.5 max-w-[180px] truncate">
                {currentUser.nama}
              </p>
              <p className="text-[11px] text-blue-700 font-medium leading-none mt-0.5">
                Nama Humas · {currentUser.role}
              </p>
            </div>

            {currentUser.avatarUrl ? (
              <img
                src={currentUser.avatarUrl}
                alt={`Foto profil ${currentUser.nama}`}
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#0B1F3A] to-[#2563EB] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                {getInitials(currentUser.nama)}
              </div>
            )}

            <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-76 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden z-50">
              <div className="p-4 bg-gradient-to-br from-[#0B1F3A] to-[#163E72] text-white">
                <p className="text-xs text-blue-200">Akun Aktif</p>
                <p className="text-sm font-semibold mt-0.5">
                  {currentUser.nama}
                </p>
                <p className="text-xs text-blue-100 mt-0.5">
                  {currentUser.jabatan}
                </p>
                <p className="text-[11px] text-blue-200 mt-2">
                  Peran: {currentUser.role}
                  {currentUser.assignedRw
                    ? ` · RW ${currentUser.assignedRw}`
                    : ''}
                  {currentUser.assignedRt
                    ? ` / RT ${currentUser.assignedRt}`
                    : ''}
                </p>
              </div>

              <div className="p-2 border-b border-slate-100">
                <p className="px-2 py-1 text-[11px] font-semibold text-slate-500">
                  Ganti Peran Demo Cepat
                </p>
                {users.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => {
                      loginAsDemoUser(u.id);
                      setProfileOpen(false);
                    }}
                    className={`w-full text-left px-2.5 py-2 rounded-lg text-xs flex items-center justify-between transition-colors cursor-pointer ${
                      u.id === currentUser.id
                        ? 'bg-blue-50 text-[#0B1F3A] font-semibold'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="truncate pr-2">
                      {u.role}
                      {u.assignedRw ? ` (RW ${u.assignedRw}` : ''}
                      {u.assignedRt ? `/RT ${u.assignedRt})` : u.assignedRw ? ')' : ''}
                    </span>
                    {u.id === currentUser.id && (
                      <UserCheck className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                    )}
                  </button>
                ))}
              </div>

              <div className="p-2 space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    navigateTo('pengaturan');
                    setProfileOpen(false);
                  }}
                  className="w-full text-left px-2.5 py-2 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                >
                  <Shield className="w-4 h-4 text-slate-500" />
                  Informasi Akun & Hak Akses
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigateTo('pengaturan');
                    setProfileOpen(false);
                  }}
                  className="w-full text-left px-2.5 py-2 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                >
                  <Settings className="w-4 h-4 text-slate-500" />
                  Pengaturan Sistem
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    logout();
                  }}
                  className="w-full text-left px-2.5 py-2 rounded-lg text-xs font-semibold text-red-700 hover:bg-red-50 flex items-center gap-2 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Keluar dari Aplikasi
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
