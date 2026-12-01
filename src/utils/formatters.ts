import { Resident, UserAccount, UserRole } from '../types/siwarga';

export const TODAY_DATE = '2026-12-01';

export const RW_LIST: string[] = Array.from({ length: 35 }, (_, i) =>
  String(i + 1).padStart(2, '0')
);

export const RT_LIST: string[] = Array.from({ length: 50 }, (_, i) =>
  String(i + 1).padStart(2, '0')
);

export function maskNikOrKK(
  value: string,
  role: UserRole,
  privacyMode: boolean
): string {
  if (!value) return '-';
  const shouldMask =
    privacyMode || role === 'Operator RW' || role === 'Operator RT';
  if (!shouldMask) return value;
  if (value.length < 10) return '••••••';
  return `${value.slice(0, 6)}••••••${value.slice(-4)}`;
}

export function maskBpjsNumber(
  value: string | undefined,
  role: UserRole,
  privacyMode: boolean
): string {
  if (!value) return '-';
  const shouldMask =
    privacyMode || role === 'Operator RW' || role === 'Operator RT';
  if (!shouldMask) return value;
  return `${value.slice(0, 4)}•••••${value.slice(-3)}`;
}

export function canViewSensitiveBansos(role: UserRole): boolean {
  return role === 'Admin Humas Kelurahan' || role === 'Petugas Kelurahan';
}

export function canEditResidentData(
  user: UserAccount,
  resident?: Resident
): boolean {
  if (
    user.role === 'Admin Humas Kelurahan' ||
    user.role === 'Petugas Kelurahan'
  ) {
    return true;
  }
  if (user.role === 'Operator RW') {
    return !resident || resident.rw === user.assignedRw;
  }
  if (user.role === 'Operator RT') {
    return (
      !resident ||
      (resident.rw === user.assignedRw && resident.rt === user.assignedRt)
    );
  }
  return false;
}

export function canManageAccounts(role: UserRole): boolean {
  return role === 'Admin Humas Kelurahan';
}

export function canDeleteRecords(role: UserRole): boolean {
  return role === 'Admin Humas Kelurahan' || role === 'Petugas Kelurahan';
}

export function formatTanggalID(dateStr: string): string {
  if (!dateStr) return '-';
  const parts = dateStr.split('T')[0].split('-');
  if (parts.length !== 3) return dateStr;
  const [year, month, day] = parts;
  const bulan = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember',
  ];
  const mIdx = parseInt(month, 10) - 1;
  return `${parseInt(day, 10)} ${bulan[mIdx] || month} ${year}`;
}

export function formatDateTimeID(isoOrText: string): string {
  if (!isoOrText) return '-';
  if (!isoOrText.includes('T')) return isoOrText;
  const d = new Date(isoOrText);
  if (Number.isNaN(d.getTime())) return isoOrText;
  const day = d.getDate();
  const bulan = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'Mei',
    'Jun',
    'Jul',
    'Agu',
    'Sep',
    'Okt',
    'Nov',
    'Des',
  ][d.getMonth()];
  const yr = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${day} ${bulan} ${yr}, ${hh}:${mm} WIB`;
}

export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0] || ''}${words[1][0] || ''}`.toUpperCase();
}

export function exportHtmlTableToExcel(
  filename: string,
  title: string,
  headers: string[],
  rows: (string | number)[][]
) {
  const escapeHtml = (val: string | number) =>
    String(val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const html = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
      <head><meta charset="UTF-8"></head>
      <body>
        <h3>${escapeHtml(title)}</h3>
        <table border="1" cellspacing="0" cellpadding="4">
          <thead>
            <tr style="background:#0B1F3A;color:#ffffff;font-weight:bold;">
              ${headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${rows
              .map(
                (r) =>
                  `<tr>${r.map((c) => `<td>${escapeHtml(c)}</td>`).join('')}</tr>`
              )
              .join('')}
          </tbody>
        </table>
      </body>
    </html>
  `;

  const blob = new Blob([html], { type: 'application/vnd.ms-excel;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.xls') ? filename : `${filename}.xls`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
