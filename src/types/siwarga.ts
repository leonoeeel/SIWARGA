export type UserRole =
  | 'Admin Humas Kelurahan'
  | 'Petugas Kelurahan'
  | 'Operator RW'
  | 'Operator RT';

export interface UserAccount {
  id: string;
  nama: string;
  jabatan: string;
  email: string;
  password: string;
  role: UserRole;
  assignedRw?: string; // e.g. '01'
  assignedRt?: string; // e.g. '01'
  avatarUrl?: string;
  aktif: boolean;
  terakhirLogin: string;
}

export type Gender = 'Laki-laki' | 'Perempuan';
export type MaritalStatus = 'Belum Kawin' | 'Kawin' | 'Cerai Hidup' | 'Cerai Mati';
export type ResidentStatus = 'Tetap' | 'Kontrak / Pendatang' | 'Pindah' | 'Meninggal';
export type FamilyRelation =
  | 'Kepala Keluarga'
  | 'Istri'
  | 'Anak'
  | 'Orang Tua'
  | 'Famili Lain';

export type BpjsStatus =
  | 'Aktif - PBI'
  | 'Aktif - Mandiri'
  | 'Aktif - PPU'
  | 'Tidak Terdaftar';

export interface BansosRecord {
  id: string;
  jenisBantuan: 'PKH' | 'BPNT / Sembako' | 'BLT Kelurahan' | 'Bantuan Pendidikan' | 'Bantuan Lansia';
  periode: string;
  status: 'Diterima' | 'Proses Penyaluran' | 'Tidak Menerima';
  nominalAtauKeterangan: string;
}

export interface Resident {
  id: string;
  nik: string; // 16 digits
  noKK: string; // 16 digits
  namaLengkap: string;
  jenisKelamin: Gender;
  tempatLahir: string;
  tanggalLahir: string; // YYYY-MM-DD
  agama: 'Islam' | 'Kristen' | 'Katolik' | 'Hindu' | 'Buddha' | 'Konghucu';
  statusPerkawinan: MaritalStatus;
  pekerjaan: string;
  kewarganegaraan: 'WNI' | 'WNA';
  alamat: string;
  rt: string; // '01'..'50'
  rw: string; // '01'..'35'
  kelurahan: string;
  kecamatan: string;
  statusKependudukan: ResidentStatus;
  hubunganKeluarga: FamilyRelation;
  fotoUrl?: string;
  bpjsStatus: BpjsStatus;
  bpjsNomor?: string;
  bansosList: BansosRecord[];
  diperbaruiPada: string; // ISO string
}

export type ActivityScope = 'Kelurahan' | 'RW' | 'RT';
export type ActivityStatus = 'Terjadwal' | 'Berlangsung' | 'Selesai' | 'Dibatalkan';

export interface ActivityItem {
  id: string;
  scope: ActivityScope;
  rw?: string; // '01'..'35'
  rt?: string; // '01'..'50'
  nama: string;
  tanggal: string; // YYYY-MM-DD
  waktu: string;
  lokasi: string;
  penyelenggara: string;
  penanggungJawab: string;
  panitia: string;
  jumlahPeserta: number;
  deskripsi: string;
  status: ActivityStatus;
  fotoUrl?: string;
}

export type DocumentType =
  | 'KTP'
  | 'Kartu Keluarga'
  | 'SKTM'
  | 'Surat Domisili'
  | 'Surat Pengantar'
  | 'Surat Keterangan Usaha'
  | 'Dokumen Lainnya';

export type RequestStatus = 'Menunggu' | 'Diproses' | 'Selesai' | 'Ditolak';

export interface ServiceRequest {
  id: string;
  residentId: string;
  jenisDokumen: DocumentType;
  keperluan: string;
  tanggalPengajuan: string; // YYYY-MM-DD
  petugasPenanganan: string;
  status: RequestStatus;
  catatan?: string;
}

export type ComplaintCategory =
  | 'Administrasi'
  | 'Lingkungan'
  | 'Fasilitas Umum'
  | 'Bantuan Sosial'
  | 'Kegiatan Masyarakat'
  | 'Kritik dan Saran'
  | 'Pertanyaan Umum';

export type ComplaintStatus = 'Menunggu' | 'Ditindaklanjuti' | 'Selesai';

export interface ComplaintReply {
  id: string;
  pengirim: string;
  peran: string;
  tanggalWaktu: string;
  isi: string;
}

export interface ComplaintItem {
  id: string;
  residentId?: string;
  namaPengirim: string;
  rw: string;
  rt: string;
  tanggalWaktu: string;
  kategori: ComplaintCategory;
  isi: string;
  status: ComplaintStatus;
  belumDibalas: boolean;
  replies: ComplaintReply[];
}

export type AnnouncementTargetType =
  | 'Seluruh Kelurahan'
  | 'RW Tertentu'
  | 'RT Tertentu';

export interface AnnouncementItem {
  id: string;
  judul: string;
  isi: string;
  gambarUrl?: string;
  tanggalPublikasi: string; // YYYY-MM-DD
  sasaranTipe: AnnouncementTargetType;
  sasaranRw?: string;
  sasaranRt?: string;
  penulis: string;
}

export interface AuditLogEntry {
  id: string;
  waktu: string;
  pengguna: string;
  peran: UserRole;
  aksi: string;
  modul: string;
  detail: string;
}

export interface NotificationItem {
  id: string;
  judul: string;
  pesan: string;
  waktu: string;
  dibaca: boolean;
  targetPage?: PageId;
}

export type PageId =
  | 'dashboard'
  | 'penduduk-semua'
  | 'penduduk-rw'
  | 'penduduk-rt'
  | 'profil-warga'
  | 'kegiatan-hari-ini'
  | 'kegiatan-kelurahan'
  | 'kegiatan-rw'
  | 'kegiatan-rt'
  | 'permohonan'
  | 'pengaduan'
  | 'bansos'
  | 'bpjs'
  | 'pengumuman'
  | 'laporan'
  | 'pengaturan';
