import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useSiwarga } from '../context/SiwargaContext';
import {
  BpjsStatus,
  FamilyRelation,
  Gender,
  MaritalStatus,
  Resident,
  ResidentStatus,
} from '../types/siwarga';
import { RT_LIST, RW_LIST } from '../utils/formatters';

interface ResidentFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingResident?: Resident | null;
  defaultRw?: string;
  defaultRt?: string;
}

export const ResidentFormModal: React.FC<ResidentFormModalProps> = ({
  isOpen,
  onClose,
  editingResident,
  defaultRw = '01',
  defaultRt = '01',
}) => {
  const { addResident, updateResident } = useSiwarga();

  const [namaLengkap, setNamaLengkap] = useState('');
  const [nik, setNik] = useState('');
  const [noKK, setNoKK] = useState('');
  const [jenisKelamin, setJenisKelamin] = useState<Gender>('Laki-laki');
  const [tempatLahir, setTempatLahir] = useState('Bandung');
  const [tanggalLahir, setTanggalLahir] = useState('1990-01-01');
  const [agama, setAgama] = useState<Resident['agama']>('Islam');
  const [statusPerkawinan, setStatusPerkawinan] =
    useState<MaritalStatus>('Kawin');
  const [pekerjaan, setPekerjaan] = useState('');
  const [kewarganegaraan, setKewarganegaraan] = useState<'WNI' | 'WNA'>('WNI');
  const [alamat, setAlamat] = useState('');
  const [rt, setRt] = useState(defaultRt);
  const [rw, setRw] = useState(defaultRw);
  const [statusKependudukan, setStatusKependudukan] =
    useState<ResidentStatus>('Tetap');
  const [hubunganKeluarga, setHubunganKeluarga] =
    useState<FamilyRelation>('Kepala Keluarga');
  const [bpjsStatus, setBpjsStatus] = useState<BpjsStatus>('Aktif - Mandiri');
  const [bpjsNomor, setBpjsNomor] = useState('');

  useEffect(() => {
    if (editingResident) {
      setNamaLengkap(editingResident.namaLengkap);
      setNik(editingResident.nik);
      setNoKK(editingResident.noKK);
      setJenisKelamin(editingResident.jenisKelamin);
      setTempatLahir(editingResident.tempatLahir);
      setTanggalLahir(editingResident.tanggalLahir);
      setAgama(editingResident.agama);
      setStatusPerkawinan(editingResident.statusPerkawinan);
      setPekerjaan(editingResident.pekerjaan);
      setKewarganegaraan(editingResident.kewarganegaraan);
      setAlamat(editingResident.alamat);
      setRt(editingResident.rt);
      setRw(editingResident.rw);
      setStatusKependudukan(editingResident.statusKependudukan);
      setHubunganKeluarga(editingResident.hubunganKeluarga);
      setBpjsStatus(editingResident.bpjsStatus);
      setBpjsNomor(editingResident.bpjsNomor || '');
    } else {
      setNamaLengkap('');
      setNik('327301');
      setNoKK('327301');
      setJenisKelamin('Laki-laki');
      setTempatLahir('Bandung');
      setTanggalLahir('1990-01-15');
      setAgama('Islam');
      setStatusPerkawinan('Kawin');
      setPekerjaan('Karyawan Swasta');
      setKewarganegaraan('WNI');
      setAlamat('');
      setRt(defaultRt);
      setRw(defaultRw);
      setStatusKependudukan('Tetap');
      setHubunganKeluarga('Kepala Keluarga');
      setBpjsStatus('Aktif - Mandiri');
      setBpjsNomor('');
    }
  }, [editingResident, defaultRt, defaultRw, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      namaLengkap: namaLengkap.trim(),
      nik: nik.trim(),
      noKK: noKK.trim(),
      jenisKelamin,
      tempatLahir: tempatLahir.trim(),
      tanggalLahir,
      agama,
      statusPerkawinan,
      pekerjaan: pekerjaan.trim(),
      kewarganegaraan,
      alamat: alamat.trim(),
      rt,
      rw,
      kelurahan: 'Sukamaju',
      kecamatan: 'Cibeunying',
      statusKependudukan,
      hubunganKeluarga,
      bpjsStatus,
      bpjsNomor: bpjsStatus === 'Tidak Terdaftar' ? undefined : bpjsNomor.trim(),
      bansosList: editingResident ? editingResident.bansosList : [],
    };

    if (editingResident) {
      updateResident(editingResident.id, payload);
    } else {
      addResident(payload);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-xl">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#0B1F3A]">
              {editingResident ? 'Edit Data Penduduk' : 'Tambah Data Penduduk Baru'}
            </h2>
            <p className="text-xs text-slate-500">
              Terhubung langsung ke database tunggal penduduk RW/RT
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

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nama Lengkap *
              </label>
              <input
                required
                value={namaLengkap}
                onChange={(e) => setNamaLengkap(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                placeholder="Contoh: Budi Santoso"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                NIK (16 Digit) *
              </label>
              <input
                required
                maxLength={16}
                value={nik}
                onChange={(e) => setNik(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono-data border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                placeholder="3273011405820001"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nomor Kartu Keluarga (KK) *
              </label>
              <input
                required
                maxLength={16}
                value={noKK}
                onChange={(e) => setNoKK(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono-data border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                placeholder="3273010101120001"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Jenis Kelamin *
              </label>
              <select
                value={jenisKelamin}
                onChange={(e) => setJenisKelamin(e.target.value as Gender)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
              >
                <option value="Laki-laki">Laki-laki</option>
                <option value="Perempuan">Perempuan</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Hubungan dalam Keluarga *
              </label>
              <select
                value={hubunganKeluarga}
                onChange={(e) =>
                  setHubunganKeluarga(e.target.value as FamilyRelation)
                }
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
              >
                <option value="Kepala Keluarga">Kepala Keluarga</option>
                <option value="Istri">Istri</option>
                <option value="Anak">Anak</option>
                <option value="Orang Tua">Orang Tua</option>
                <option value="Famili Lain">Famili Lain</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tempat Lahir *
              </label>
              <input
                required
                value={tempatLahir}
                onChange={(e) => setTempatLahir(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tanggal Lahir *
              </label>
              <input
                type="date"
                required
                value={tanggalLahir}
                onChange={(e) => setTanggalLahir(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Agama
              </label>
              <select
                value={agama}
                onChange={(e) => setAgama(e.target.value as Resident['agama'])}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
              >
                <option value="Islam">Islam</option>
                <option value="Kristen">Kristen</option>
                <option value="Katolik">Katolik</option>
                <option value="Hindu">Hindu</option>
                <option value="Buddha">Buddha</option>
                <option value="Konghucu">Konghucu</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Status Perkawinan
              </label>
              <select
                value={statusPerkawinan}
                onChange={(e) =>
                  setStatusPerkawinan(e.target.value as MaritalStatus)
                }
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
              >
                <option value="Belum Kawin">Belum Kawin</option>
                <option value="Kawin">Kawin</option>
                <option value="Cerai Hidup">Cerai Hidup</option>
                <option value="Cerai Mati">Cerai Mati</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Pekerjaan *
              </label>
              <input
                required
                value={pekerjaan}
                onChange={(e) => setPekerjaan(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Kewarganegaraan
              </label>
              <select
                value={kewarganegaraan}
                onChange={(e) =>
                  setKewarganegaraan(e.target.value as 'WNI' | 'WNA')
                }
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
              >
                <option value="WNI">WNI</option>
                <option value="WNA">WNA</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Alamat Lengkap *
              </label>
              <input
                required
                value={alamat}
                onChange={(e) => setAlamat(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                placeholder="Contoh: Jl. Melati Raya No. 14"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                RW (01 - 35) *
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

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                RT (01 - 50) *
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

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Status Kependudukan
              </label>
              <select
                value={statusKependudukan}
                onChange={(e) =>
                  setStatusKependudukan(e.target.value as ResidentStatus)
                }
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
              >
                <option value="Tetap">Tetap</option>
                <option value="Kontrak / Pendatang">Kontrak / Pendatang</option>
                <option value="Pindah">Pindah</option>
                <option value="Meninggal">Meninggal</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Status Kepesertaan BPJS
              </label>
              <select
                value={bpjsStatus}
                onChange={(e) => setBpjsStatus(e.target.value as BpjsStatus)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
              >
                <option value="Aktif - PBI">Aktif - PBI</option>
                <option value="Aktif - Mandiri">Aktif - Mandiri</option>
                <option value="Aktif - PPU">Aktif - PPU</option>
                <option value="Tidak Terdaftar">Tidak Terdaftar</option>
              </select>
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
              {editingResident ? 'Simpan Perubahan' : 'Simpan Data Warga'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
