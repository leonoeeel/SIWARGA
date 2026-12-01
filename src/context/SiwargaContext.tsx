import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  SEED_ACTIVITIES,
  SEED_ANNOUNCEMENTS,
  SEED_AUDIT_LOGS,
  SEED_COMPLAINTS,
  SEED_NOTIFICATIONS,
  SEED_REQUESTS,
  SEED_RESIDENTS,
  SEED_USERS,
} from '../data/seedData';
import {
  ActivityItem,
  AnnouncementItem,
  AuditLogEntry,
  ComplaintCategory,
  ComplaintItem,
  ComplaintStatus,
  NotificationItem,
  PageId,
  RequestStatus,
  Resident,
  ServiceRequest,
  UserAccount,
} from '../types/siwarga';

const STORAGE_KEY = 'siwarga_kelurahan_state_v1';

interface PersistedState {
  users: UserAccount[];
  residents: Resident[];
  activities: ActivityItem[];
  requests: ServiceRequest[];
  complaints: ComplaintItem[];
  announcements: AnnouncementItem[];
  auditLogs: AuditLogEntry[];
  notifications: NotificationItem[];
  currentUserId: string | null;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (parsed && Array.isArray(parsed.residents) && parsed.residents.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore corrupted storage
  }
  return {
    users: SEED_USERS,
    residents: SEED_RESIDENTS,
    activities: SEED_ACTIVITIES,
    requests: SEED_REQUESTS,
    complaints: SEED_COMPLAINTS,
    announcements: SEED_ANNOUNCEMENTS,
    auditLogs: SEED_AUDIT_LOGS,
    notifications: SEED_NOTIFICATIONS,
    currentUserId: 'usr-1', // Default demo login as Admin Humas Kelurahan
  };
}

interface SiwargaContextValue {
  currentUser: UserAccount | null;
  users: UserAccount[];
  residents: Resident[];
  activities: ActivityItem[];
  requests: ServiceRequest[];
  complaints: ComplaintItem[];
  announcements: AnnouncementItem[];
  auditLogs: AuditLogEntry[];
  notifications: NotificationItem[];
  privacyMode: boolean;
  setPrivacyMode: (val: boolean) => void;
  activePage: PageId;
  previousPageId: PageId;
  navigateTo: (page: PageId) => void;
  goBack: () => void;
  selectedRw: string | null;
  setSelectedRw: (rw: string | null) => void;
  selectedRt: string | null;
  setSelectedRt: (rt: string | null) => void;
  selectedResidentId: string | null;
  openResidentProfile: (residentId: string) => void;
  goBackFromProfile: () => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;

  // Auth
  login: (email: string, password: string) => { ok: boolean; error?: string };
  loginAsDemoUser: (userId: string) => void;
  logout: () => void;

  // Residents CRUD (Single Database)
  addResident: (resident: Omit<Resident, 'id' | 'diperbaruiPada'>) => Resident;
  updateResident: (id: string, patch: Partial<Resident>) => void;
  deleteResident: (id: string) => void;

  // Activities CRUD
  addActivity: (act: Omit<ActivityItem, 'id'>) => void;
  updateActivity: (id: string, patch: Partial<ActivityItem>) => void;
  deleteActivity: (id: string) => void;

  // Service Requests
  addServiceRequest: (req: Omit<ServiceRequest, 'id'>) => void;
  updateRequestStatus: (id: string, status: RequestStatus, catatan?: string) => void;

  // Complaints
  addComplaint: (data: {
    namaPengirim: string;
    rw: string;
    rt: string;
    kategori: ComplaintCategory;
    isi: string;
    residentId?: string;
  }) => void;
  replyComplaint: (id: string, isi: string) => void;
  updateComplaintStatus: (id: string, status: ComplaintStatus) => void;

  // Announcements
  addAnnouncement: (ann: Omit<AnnouncementItem, 'id'>) => void;
  updateAnnouncement: (id: string, patch: Partial<AnnouncementItem>) => void;
  deleteAnnouncement: (id: string) => void;

  // Users / Accounts
  addUserAccount: (user: Omit<UserAccount, 'id' | 'terakhirLogin'>) => void;
  updateUserAccount: (id: string, patch: Partial<UserAccount>) => void;

  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  // Reset demo
  resetDemoData: () => void;
}

const SiwargaContext = createContext<SiwargaContextValue | null>(null);

export const SiwargaProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [pageHistory, setPageHistory] = useState<PageId[]>([]);
  const [previousPage, setPreviousPage] = useState<PageId>('penduduk-semua');
  const [selectedRw, setSelectedRw] = useState<string | null>(null);
  const [selectedRt, setSelectedRt] = useState<string | null>(null);
  const [selectedResidentId, setSelectedResidentId] = useState<string | null>(null);
  const [privacyMode, setPrivacyMode] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  const currentUser =
    state.users.find((u) => u.id === state.currentUserId) ?? null;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const pushAuditAndNotify = (
    prev: PersistedState,
    aksi: string,
    modul: string,
    detail: string,
    notifTitle: string,
    targetPage?: PageId
  ): Pick<PersistedState, 'auditLogs' | 'notifications'> => {
    const nowIso = new Date().toISOString();
    const actor = prev.users.find((u) => u.id === prev.currentUserId);
    const logEntry: AuditLogEntry = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      waktu: nowIso,
      pengguna: actor?.nama ?? 'Sistem',
      peran: actor?.role ?? 'Admin Humas Kelurahan',
      aksi,
      modul,
      detail,
    };
    const notifEntry: NotificationItem = {
      id: `not-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      judul: notifTitle,
      pesan: detail,
      waktu: nowIso,
      dibaca: false,
      targetPage,
    };
    return {
      auditLogs: [logEntry, ...prev.auditLogs].slice(0, 120),
      notifications: [notifEntry, ...prev.notifications].slice(0, 40),
    };
  };

  const navigateTo = (page: PageId) => {
    if (page === activePage) {
      if (page === 'penduduk-rw') setSelectedRw(null);
      if (page === 'penduduk-rt') setSelectedRt(null);
      return;
    }
    if (page !== 'profil-warga') {
      setPreviousPage(activePage === 'profil-warga' ? previousPage : activePage);
    }
    if (page === 'dashboard') {
      setPageHistory([]);
    } else {
      setPageHistory((prev) => [...prev, activePage]);
    }
    setActivePage(page);
  };

  const goBack = () => {
    if (pageHistory.length === 0) {
      setActivePage('dashboard');
      return;
    }
    const nextHistory = [...pageHistory];
    const prevPage = nextHistory.pop() || 'dashboard';
    setPageHistory(nextHistory);
    setActivePage(prevPage);
  };

  const openResidentProfile = (residentId: string) => {
    if (activePage !== 'profil-warga') {
      setPreviousPage(activePage);
      setPageHistory((prev) => [...prev, activePage]);
    }
    setSelectedResidentId(residentId);
    setActivePage('profil-warga');
  };

  const goBackFromProfile = () => {
    setPageHistory((prev) => prev.slice(0, -1));
    setActivePage(previousPage || 'penduduk-semua');
  };

  const login = (email: string, password: string) => {
    const found = state.users.find(
      (u) =>
        u.email.toLowerCase() === email.trim().toLowerCase() &&
        u.password === password
    );
    if (!found) {
      return { ok: false, error: 'Email atau kata sandi tidak sesuai.' };
    }
    if (!found.aktif) {
      return { ok: false, error: 'Akun ini sedang dinonaktifkan oleh Admin.' };
    }
    const nowIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      currentUserId: found.id,
      users: prev.users.map((u) =>
        u.id === found.id ? { ...u, terakhirLogin: nowIso } : u
      ),
      auditLogs: [
        {
          id: `log-${Date.now()}`,
          waktu: nowIso,
          pengguna: found.nama,
          peran: found.role,
          aksi: 'Masuk Aplikasi',
          modul: 'Autentikasi',
          detail: `${found.nama} masuk ke sistem sebagai ${found.role}`,
        },
        ...prev.auditLogs,
      ],
    }));
    setActivePage('dashboard');
    showToast(`Selamat datang, ${found.nama}`);
    return { ok: true };
  };

  const loginAsDemoUser = (userId: string) => {
    const found = state.users.find((u) => u.id === userId);
    if (!found) return;
    const nowIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      currentUserId: found.id,
      users: prev.users.map((u) =>
        u.id === found.id ? { ...u, terakhirLogin: nowIso } : u
      ),
      auditLogs: [
        {
          id: `log-${Date.now()}`,
          waktu: nowIso,
          pengguna: found.nama,
          peran: found.role,
          aksi: 'Beralih Akun / Masuk',
          modul: 'Autentikasi',
          detail: `Masuk sebagai ${found.nama} (${found.role})`,
        },
        ...prev.auditLogs,
      ],
    }));
    setActivePage('dashboard');
    showToast(`Masuk sebagai ${found.nama} (${found.role})`);
  };

  const logout = () => {
    setState((prev) => {
      const actor = prev.users.find((u) => u.id === prev.currentUserId);
      return {
        ...prev,
        currentUserId: null,
        auditLogs: actor
          ? [
              {
                id: `log-${Date.now()}`,
                waktu: new Date().toISOString(),
                pengguna: actor.nama,
                peran: actor.role,
                aksi: 'Keluar Aplikasi',
                modul: 'Autentikasi',
                detail: `${actor.nama} keluar dari sesi SIWARGA`,
              },
              ...prev.auditLogs,
            ]
          : prev.auditLogs,
      };
    });
  };

  const addResident = (
    residentData: Omit<Resident, 'id' | 'diperbaruiPada'>
  ): Resident => {
    const newResident: Resident = {
      ...residentData,
      id: `res-${Date.now()}`,
      diperbaruiPada: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      residents: [newResident, ...prev.residents],
      ...pushAuditAndNotify(
        prev,
        'Tambah Penduduk',
        'Database Penduduk',
        `Menambahkan warga baru: ${newResident.namaLengkap} (RT ${newResident.rt}/RW ${newResident.rw})`,
        'Data Penduduk Baru Ditambahkan',
        'penduduk-semua'
      ),
    }));
    showToast(`Data warga ${newResident.namaLengkap} berhasil disimpan.`);
    return newResident;
  };

  const updateResident = (id: string, patch: Partial<Resident>) => {
    setState((prev) => {
      const existing = prev.residents.find((r) => r.id === id);
      if (!existing) return prev;
      const updatedName = patch.namaLengkap || existing.namaLengkap;
      const updatedRw = patch.rw || existing.rw;
      const updatedRt = patch.rt || existing.rt;
      return {
        ...prev,
        residents: prev.residents.map((r) =>
          r.id === id
            ? { ...r, ...patch, diperbaruiPada: new Date().toISOString() }
            : r
        ),
        ...pushAuditAndNotify(
          prev,
          'Perbarui Data Penduduk',
          'Database Penduduk',
          `Memperbarui data ${updatedName} (RT ${updatedRt}/RW ${updatedRw})`,
          'Pembaruan Data Penduduk',
          'penduduk-semua'
        ),
      };
    });
    showToast('Perubahan data penduduk berhasil disinkronkan ke seluruh modul.');
  };

  const deleteResident = (id: string) => {
    setState((prev) => {
      const existing = prev.residents.find((r) => r.id === id);
      if (!existing) return prev;
      return {
        ...prev,
        residents: prev.residents.filter((r) => r.id !== id),
        ...pushAuditAndNotify(
          prev,
          'Hapus Data Penduduk',
          'Database Penduduk',
          `Menghapus data warga: ${existing.namaLengkap}`,
          'Penghapusan Data Penduduk',
          'penduduk-semua'
        ),
      };
    });
    showToast('Data penduduk telah dihapus.');
  };

  const addActivity = (act: Omit<ActivityItem, 'id'>) => {
    const item: ActivityItem = { ...act, id: `act-${Date.now()}` };
    setState((prev) => ({
      ...prev,
      activities: [item, ...prev.activities],
      ...pushAuditAndNotify(
        prev,
        'Tambah Kegiatan',
        `Kegiatan ${act.scope}`,
        `Menambahkan agenda "${act.nama}" tanggal ${act.tanggal}`,
        'Agenda Kegiatan Baru',
        act.scope === 'Kelurahan'
          ? 'kegiatan-kelurahan'
          : act.scope === 'RW'
          ? 'kegiatan-rw'
          : 'kegiatan-rt'
      ),
    }));
    showToast(`Kegiatan "${act.nama}" berhasil ditambahkan.`);
  };

  const updateActivity = (id: string, patch: Partial<ActivityItem>) => {
    setState((prev) => {
      const existing = prev.activities.find((a) => a.id === id);
      if (!existing) return prev;
      return {
        ...prev,
        activities: prev.activities.map((a) =>
          a.id === id ? { ...a, ...patch } : a
        ),
        ...pushAuditAndNotify(
          prev,
          'Ubah Kegiatan',
          `Kegiatan ${existing.scope}`,
          `Memperbarui kegiatan "${patch.nama || existing.nama}"`,
          'Perubahan Jadwal Kegiatan',
          'kegiatan-hari-ini'
        ),
      };
    });
    showToast('Data kegiatan berhasil diperbarui.');
  };

  const deleteActivity = (id: string) => {
    setState((prev) => {
      const existing = prev.activities.find((a) => a.id === id);
      if (!existing) return prev;
      return {
        ...prev,
        activities: prev.activities.filter((a) => a.id !== id),
        ...pushAuditAndNotify(
          prev,
          'Hapus Kegiatan',
          `Kegiatan ${existing.scope}`,
          `Menghapus kegiatan "${existing.nama}"`,
          'Kegiatan Dihapus'
        ),
      };
    });
    showToast('Kegiatan berhasil dihapus.');
  };

  const addServiceRequest = (req: Omit<ServiceRequest, 'id'>) => {
    const newReq: ServiceRequest = { ...req, id: `req-${Date.now()}` };
    setState((prev) => {
      const res = prev.residents.find((r) => r.id === req.residentId);
      return {
        ...prev,
        requests: [newReq, ...prev.requests],
        ...pushAuditAndNotify(
          prev,
          'Permohonan Baru',
          'Permohonan Warga',
          `${res?.namaLengkap || 'Warga'} mengajukan permohonan ${req.jenisDokumen}`,
          'Permohonan Administrasi Baru',
          'permohonan'
        ),
      };
    });
    showToast('Permohonan administrasi warga berhasil dicatat.');
  };

  const updateRequestStatus = (
    id: string,
    status: RequestStatus,
    catatan?: string
  ) => {
    setState((prev) => {
      const existing = prev.requests.find((r) => r.id === id);
      if (!existing) return prev;
      const res = prev.residents.find((r) => r.id === existing.residentId);
      return {
        ...prev,
        requests: prev.requests.map((r) =>
          r.id === id
            ? {
                ...r,
                status,
                catatan: catatan !== undefined ? catatan : r.catatan,
                petugasPenanganan:
                  prev.users.find((u) => u.id === prev.currentUserId)?.nama ||
                  r.petugasPenanganan,
              }
            : r
        ),
        ...pushAuditAndNotify(
          prev,
          'Update Status Permohonan',
          'Permohonan Warga',
          `Status permohonan ${existing.jenisDokumen} atas nama ${res?.namaLengkap || 'Warga'} diubah menjadi ${status}`,
          `Permohonan ${status}`,
          'permohonan'
        ),
      };
    });
    showToast(`Status permohonan diperbarui menjadi ${status}.`);
  };

  const addComplaint = (data: {
    namaPengirim: string;
    rw: string;
    rt: string;
    kategori: ComplaintCategory;
    isi: string;
    residentId?: string;
  }) => {
    const now = new Date();
    const formatted = `${now.toISOString().split('T')[0]} ${String(
      now.getHours()
    ).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} WIB`;
    const newItem: ComplaintItem = {
      id: `cmp-${Date.now()}`,
      residentId: data.residentId,
      namaPengirim: data.namaPengirim,
      rw: data.rw,
      rt: data.rt,
      tanggalWaktu: formatted,
      kategori: data.kategori,
      isi: data.isi,
      status: 'Menunggu',
      belumDibalas: true,
      replies: [],
    };
    setState((prev) => ({
      ...prev,
      complaints: [newItem, ...prev.complaints],
      ...pushAuditAndNotify(
        prev,
        'Pesan Warga Baru',
        'Pertanyaan & Pengaduan',
        `${data.namaPengirim} mengirim pesan kategori ${data.kategori}`,
        'Pertanyaan / Pengaduan Masuk',
        'pengaduan'
      ),
    }));
    showToast('Pesan warga berhasil ditambahkan.');
  };

  const replyComplaint = (id: string, isi: string) => {
    if (!isi.trim()) return;
    setState((prev) => {
      const existing = prev.complaints.find((c) => c.id === id);
      if (!existing) return prev;
      const actor = prev.users.find((u) => u.id === prev.currentUserId);
      const now = new Date();
      const formatted = `${now.toISOString().split('T')[0]} ${String(
        now.getHours()
      ).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} WIB`;
      return {
        ...prev,
        complaints: prev.complaints.map((c) =>
          c.id === id
            ? {
                ...c,
                belumDibalas: false,
                status: c.status === 'Menunggu' ? 'Ditindaklanjuti' : c.status,
                replies: [
                  ...c.replies,
                  {
                    id: `rep-${Date.now()}`,
                    pengirim: actor?.nama || 'Humas Kelurahan',
                    peran: actor?.role || 'Admin Humas Kelurahan',
                    tanggalWaktu: formatted,
                    isi: isi.trim(),
                  },
                ],
              }
            : c
        ),
        ...pushAuditAndNotify(
          prev,
          'Membalas Pesan Warga',
          'Pertanyaan & Pengaduan',
          `Membalas pesan dari ${existing.namaPengirim} (RT ${existing.rt}/RW ${existing.rw})`,
          'Balasan Humas Terkirim',
          'pengaduan'
        ),
      };
    });
    showToast('Balasan resmi berhasil dikirim.');
  };

  const updateComplaintStatus = (id: string, status: ComplaintStatus) => {
    setState((prev) => {
      const existing = prev.complaints.find((c) => c.id === id);
      if (!existing) return prev;
      return {
        ...prev,
        complaints: prev.complaints.map((c) =>
          c.id === id ? { ...c, status } : c
        ),
        ...pushAuditAndNotify(
          prev,
          'Ubah Status Pengaduan',
          'Pertanyaan & Pengaduan',
          `Status pesan dari ${existing.namaPengirim} diubah menjadi ${status}`,
          'Status Tindak Lanjut Diperbarui',
          'pengaduan'
        ),
      };
    });
    showToast(`Status tindak lanjut diperbarui menjadi ${status}.`);
  };

  const addAnnouncement = (ann: Omit<AnnouncementItem, 'id'>) => {
    const newItem: AnnouncementItem = { ...ann, id: `ann-${Date.now()}` };
    setState((prev) => ({
      ...prev,
      announcements: [newItem, ...prev.announcements],
      ...pushAuditAndNotify(
        prev,
        'Publikasi Pengumuman',
        'Informasi & Pengumuman',
        `Mempublikasikan pengumuman: "${ann.judul}"`,
        'Pengumuman Baru Dipublikasikan',
        'pengumuman'
      ),
    }));
    showToast('Pengumuman berhasil dipublikasikan.');
  };

  const updateAnnouncement = (id: string, patch: Partial<AnnouncementItem>) => {
    setState((prev) => {
      const existing = prev.announcements.find((a) => a.id === id);
      if (!existing) return prev;
      return {
        ...prev,
        announcements: prev.announcements.map((a) =>
          a.id === id ? { ...a, ...patch } : a
        ),
        ...pushAuditAndNotify(
          prev,
          'Edit Pengumuman',
          'Informasi & Pengumuman',
          `Memperbarui pengumuman: "${patch.judul || existing.judul}"`,
          'Pengumuman Diperbarui',
          'pengumuman'
        ),
      };
    });
    showToast('Pengumuman berhasil diperbarui.');
  };

  const deleteAnnouncement = (id: string) => {
    setState((prev) => {
      const existing = prev.announcements.find((a) => a.id === id);
      if (!existing) return prev;
      return {
        ...prev,
        announcements: prev.announcements.filter((a) => a.id !== id),
        ...pushAuditAndNotify(
          prev,
          'Hapus Pengumuman',
          'Informasi & Pengumuman',
          `Menghapus pengumuman: "${existing.judul}"`,
          'Pengumuman Dihapus',
          'pengumuman'
        ),
      };
    });
    showToast('Pengumuman berhasil dihapus.');
  };

  const addUserAccount = (user: Omit<UserAccount, 'id' | 'terakhirLogin'>) => {
    const newUser: UserAccount = {
      ...user,
      id: `usr-${Date.now()}`,
      terakhirLogin: '-',
    };
    setState((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
      ...pushAuditAndNotify(
        prev,
        'Tambah Akun Pengguna',
        'Pengaturan & Hak Akses',
        `Menambahkan akun ${newUser.nama} (${newUser.role})`,
        'Akun Pengguna Baru',
        'pengaturan'
      ),
    }));
    showToast(`Akun ${newUser.nama} berhasil ditambahkan.`);
  };

  const updateUserAccount = (id: string, patch: Partial<UserAccount>) => {
    setState((prev) => {
      const existing = prev.users.find((u) => u.id === id);
      if (!existing) return prev;
      return {
        ...prev,
        users: prev.users.map((u) => (u.id === id ? { ...u, ...patch } : u)),
        ...pushAuditAndNotify(
          prev,
          'Ubah Akun Pengguna',
          'Pengaturan & Hak Akses',
          `Memperbarui profil/akses akun ${patch.nama || existing.nama}`,
          'Perubahan Akun Pengguna',
          'pengaturan'
        ),
      };
    });
    showToast('Data akun pengguna berhasil diperbarui.');
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, dibaca: true } : n
      ),
    }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, dibaca: true })),
    }));
  };

  const resetDemoData = () => {
    const fresh: PersistedState = {
      users: SEED_USERS,
      residents: SEED_RESIDENTS,
      activities: SEED_ACTIVITIES,
      requests: SEED_REQUESTS,
      complaints: SEED_COMPLAINTS,
      announcements: SEED_ANNOUNCEMENTS,
      auditLogs: SEED_AUDIT_LOGS,
      notifications: SEED_NOTIFICATIONS,
      currentUserId: state.currentUserId || 'usr-1',
    };
    setState(fresh);
    showToast('Data simulasi berhasil diatur ulang ke kondisi awal.');
  };

  return (
    <SiwargaContext.Provider
      value={{
        currentUser,
        users: state.users,
        residents: state.residents,
        activities: state.activities,
        requests: state.requests,
        complaints: state.complaints,
        announcements: state.announcements,
        auditLogs: state.auditLogs,
        notifications: state.notifications,
        privacyMode,
        setPrivacyMode,
        activePage,
        previousPageId: pageHistory[pageHistory.length - 1] || 'dashboard',
        navigateTo,
        goBack,
        selectedRw,
        setSelectedRw,
        selectedRt,
        setSelectedRt,
        selectedResidentId,
        openResidentProfile,
        goBackFromProfile,
        toastMessage,
        showToast,
        login,
        loginAsDemoUser,
        logout,
        addResident,
        updateResident,
        deleteResident,
        addActivity,
        updateActivity,
        deleteActivity,
        addServiceRequest,
        updateRequestStatus,
        addComplaint,
        replyComplaint,
        updateComplaintStatus,
        addAnnouncement,
        updateAnnouncement,
        deleteAnnouncement,
        addUserAccount,
        updateUserAccount,
        markNotificationRead,
        markAllNotificationsRead,
        resetDemoData,
      }}
    >
      {children}
    </SiwargaContext.Provider>
  );
};

export function useSiwarga() {
  const ctx = useContext(SiwargaContext);
  if (!ctx) {
    throw new Error('useSiwarga must be used inside SiwargaProvider');
  }
  return ctx;
}
